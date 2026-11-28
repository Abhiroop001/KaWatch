import base64
import io
import json
import math
import os
import shutil
import sys
import threading
import time
import uuid
from typing import Optional

import joblib
import numpy as np
import pandas as pd
import torch
import torch.nn as nn
import torch.nn.functional as F
import torchvision.models as models
import torchvision.transforms as T
from fastapi import FastAPI, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from PIL import Image, ImageDraw
from pydantic import BaseModel

if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:
        pass

os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"
try:
    import google.protobuf.runtime_version
    google.protobuf.runtime_version.ValidateProtobufRuntimeVersion = lambda *args, **kwargs: None
except Exception:
    pass

# Optional legacy TensorFlow import
tf = None
try:
    import tensorflow as tf  # type: ignore
except Exception as e:
    print(f"[INFO] Optional TensorFlow not active ({type(e).__name__}); PyTorch Vision + Grad-CAM engine active.")

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "models")
SAMPLES_DIR = os.path.join(BASE_DIR, "samples")
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")
OUTPUT_DIR = os.path.join(BASE_DIR, "outputs")

os.makedirs(MODELS_DIR, exist_ok=True)
os.makedirs(SAMPLES_DIR, exist_ok=True)
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)

BUNDLE_PATH = os.path.join(MODELS_DIR, "multimodal_inference_bundle.pt")
CNN_FP16_PATH = os.path.join(MODELS_DIR, "cnn_gradcam_fp16.pt")
FALLBACK_FULL_CP = os.path.join(BASE_DIR, "..", "..", "..", "SIH", "Rock joint surface database", "rockfall_multimodal_full_checkpoint.pt")
LEGACY_DENSENET_PATH = os.path.join(BASE_DIR, "best_densenet121.h5")
CLASSICAL_MODEL_PATH = os.path.join(BASE_DIR, "my_model.pkl")

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
TORCH_LOCK = threading.Lock()


# === PyTorch Architectures (Exact match to Sih.ipynb) ===
class HighCapacityMultimodalTransformer(nn.Module):
    def __init__(self, visual_dim=768, ply_dim=3, excel_dim=8, embed_dim=64, num_heads=4, ff_dim=128, num_classes=3, dropout=0.1):
        super().__init__()
        self.proj_ply = nn.Sequential(nn.Linear(ply_dim, embed_dim), nn.LayerNorm(embed_dim))
        self.proj_tif = nn.Sequential(nn.Linear(visual_dim, embed_dim), nn.LayerNorm(embed_dim))
        self.proj_pol = nn.Sequential(nn.Linear(visual_dim, embed_dim), nn.LayerNorm(embed_dim))
        self.proj_exc = nn.Sequential(nn.Linear(excel_dim, embed_dim), nn.LayerNorm(embed_dim))

        encoder_layer = nn.TransformerEncoderLayer(
            d_model=embed_dim,
            nhead=num_heads,
            dim_feedforward=ff_dim,
            dropout=dropout,
            activation="gelu",
            batch_first=True,
        )
        self.transformer_encoder = nn.TransformerEncoder(encoder_layer, num_layers=2)
        self.classifier = nn.Sequential(
            nn.Linear(embed_dim * 4, 64),
            nn.GELU(),
            nn.Dropout(dropout),
            nn.Linear(64, num_classes),
        )

    def forward(self, ply, tif, pol, exc):
        t_ply = self.proj_ply(ply).unsqueeze(1)
        t_tif = self.proj_tif(tif).unsqueeze(1)
        t_pol = self.proj_pol(pol).unsqueeze(1)
        t_exc = self.proj_exc(exc).unsqueeze(1)
        tokens = torch.cat([t_ply, t_tif, t_pol, t_exc], dim=1)
        tokens = self.transformer_encoder(tokens)
        return self.classifier(tokens.view(tokens.size(0), -1))


class CNNMultimodalBaseline(nn.Module):
    def __init__(self, cnn_feat_dim=512, ply_dim=3, excel_dim=8, num_classes=3):
        super().__init__()
        self.resnet_tif = models.resnet18(weights=None)
        self.resnet_tif.fc = nn.Identity()
        self.resnet_pol = models.resnet18(weights=None)
        self.resnet_pol.fc = nn.Identity()

        total_in = (cnn_feat_dim * 2) + ply_dim + excel_dim
        self.mlp = nn.Sequential(
            nn.Linear(total_in, 128),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(128, 32),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(32, num_classes),
        )

    def forward(self, tif_img, pol_img, ply, exc):
        f_t = self.resnet_tif(tif_img)
        f_p = self.resnet_pol(pol_img)
        f_all = torch.cat([f_t, f_p, ply, exc], dim=1)
        return self.mlp(f_all)


# === App Initialization ===
app = FastAPI(title="KaWatch Multimodal Rockfall AI API", version="2.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/files", StaticFiles(directory=UPLOAD_DIR), name="files")
app.mount("/outputs", StaticFiles(directory=OUTPUT_DIR), name="outputs")
app.mount("/samples", StaticFiles(directory=SAMPLES_DIR), name="samples")


# === Model Loading ===
print(f"[INFO] Initializing KaWatch AI Engine on device: {DEVICE}")

trans_model: Optional[HighCapacityMultimodalTransformer] = None
cnn_gradcam_model: Optional[CNNMultimodalBaseline] = None
swin_backbone: Optional[nn.Module] = None
scaler_ply = None
scaler_exc = None
excel_cols = ["Height", "Roughness", "Slope_Angle", "Overhang_Ratio", "Joint_Density", "PAP_sin", "PAP_cos", "PAP_spread"]
benchmark_metrics = {
    "test_accuracy": 0.9435,
    "verified_checkpoint_accuracy": 0.9597,
    "macro_f1": 0.9453,
    "cnn_test_accuracy": 0.7903,
    "pointing_game_accuracy_tif": 100.0,
    "pointing_game_accuracy_polar": 98.39,
    "pointing_game_accuracy_composite": 99.19,
}

IMG_TRANSFORM = T.Compose([
    T.Resize((128, 128)),
    T.ToTensor(),
    T.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])

MULTIMODAL_LABELS = {
    0: ("Unstable", "CRITICAL WARNING: High rockfall risk. Evacuate toe sector immediately & initiate radar lock."),
    1: ("Moderate", "ELEVATED CAUTION: Pre-failure discontinuity stress detected. Increase monitoring & schedule scaling."),
    2: ("Stable", "SAFE EQUILIBRIUM: Interlocking rock joint geometry verified. Continue routine shift monitoring."),
}

CLASSICAL_LABEL_MAP = {0: "Stable", 1: "Moderate", 2: "Unstable"}


def load_pytorch_suite():
    global trans_model, cnn_gradcam_model, swin_backbone, scaler_ply, scaler_exc, excel_cols, benchmark_metrics

    bundle_path = BUNDLE_PATH if os.path.exists(BUNDLE_PATH) else (FALLBACK_FULL_CP if os.path.exists(FALLBACK_FULL_CP) else None)
    if bundle_path is None:
        print(f"[WARN] Multimodal checkpoint not found at {BUNDLE_PATH}")
        return

    try:
        cp = torch.load(bundle_path, map_location=DEVICE, weights_only=False)
        cfg = cp.get("architecture_config", {})
        m = HighCapacityMultimodalTransformer(**cfg).to(DEVICE)
        m.load_state_dict(cp["model_state_dict"])
        m.eval()
        trans_model = m
        scaler_ply = cp.get("scaler_ply")
        scaler_exc = cp.get("scaler_exc")
        excel_cols = cp.get("excel_cols", excel_cols)
        if isinstance(cp.get("benchmark_metrics"), dict):
            benchmark_metrics.update(cp["benchmark_metrics"])
        print("[OK] HighCapacityMultimodalTransformer loaded!")

        # Load Swin-T feature backbone
        sw = models.swin_t(weights=models.Swin_T_Weights.DEFAULT)
        sw.head = nn.Identity()
        swin_backbone = sw.to(DEVICE).eval()
        print("[OK] Swin-T 768-d visual encoder loaded!")

        # Load ResNet-18 Surface-Grounded Grad-CAM backbone
        cnn_sd = None
        if os.path.exists(CNN_FP16_PATH):
            raw_sd = torch.load(CNN_FP16_PATH, map_location=DEVICE, weights_only=False)
            cnn_sd = {k: (v.float() if v.is_floating_point() else v) for k, v in raw_sd.items()}
        elif "model_cnn_state_dict" in cp:
            cnn_sd = cp["model_cnn_state_dict"]

        if cnn_sd is not None:
            cm = CNNMultimodalBaseline().to(DEVICE)
            cm.load_state_dict(cnn_sd)
            cm.eval()
            cnn_gradcam_model = cm
            print("[OK] ResNet-18 Surface-Grounded Grad-CAM engine loaded!")
    except Exception as e:
        print(f"[WARN] PyTorch multimodal load error: {e}")


load_pytorch_suite()

densenet_model = None
if tf is not None and os.path.exists(LEGACY_DENSENET_PATH):
    try:
        densenet_model = tf.keras.models.load_model(LEGACY_DENSENET_PATH, compile=False)
        print("[OK] Legacy DenseNet-121 CNN model loaded!")
    except Exception as e:
        print(f"[WARN] Legacy DenseNet-121 skipped: {e}")

try:
    classical_model = joblib.load(CLASSICAL_MODEL_PATH) if os.path.exists(CLASSICAL_MODEL_PATH) else None
    if classical_model is not None:
        print("[OK] Classical Random Forest model loaded!")
except Exception as e:
    print(f"[WARN] Classical model error: {e}")
    classical_model = None


# === Utility Helpers ===
def extract_ply_3d_metrics(ply_path: str):
    """Extract z_relief, z_std, z_skew, vertex_count from binary or ASCII .ply scans."""
    fmt = "binary_little_endian"
    vertex_count = 0
    props = []
    in_vertex = False
    header_end = 0

    with open(ply_path, "rb") as f:
        while True:
            line = f.readline()
            if not line:
                break
            s = line.decode("ascii", errors="ignore").strip()
            if s.startswith("format "):
                fmt = s.split()[1]
            elif s.startswith("element "):
                parts = s.split()
                in_vertex = (len(parts) >= 3 and parts[1] == "vertex")
                if in_vertex:
                    vertex_count = int(parts[2])
            elif in_vertex and s.startswith("property "):
                parts = s.split()
                if len(parts) >= 3 and parts[1] != "list":
                    props.append((parts[2], parts[1]))
            elif s == "end_header":
                header_end = f.tell()
                break

        type_map = {
            "float": "f4", "float32": "f4",
            "double": "f8", "float64": "f8",
            "uchar": "u1", "uint8": "u1",
            "char": "i1", "int8": "i1",
            "ushort": "u2", "uint16": "u2",
            "short": "i2", "int16": "i2",
            "int": "i4", "int32": "i4",
            "uint": "u4", "uint32": "u4",
        }
        endian = ">" if "big" in fmt else "<"

        if "ascii" in fmt:
            z_idx = next((idx for idx, (name, _) in enumerate(props) if name == "z"), 2)
            zs = []
            for _ in range(vertex_count):
                row = f.readline().decode("ascii", errors="ignore").split()
                if len(row) > z_idx:
                    zs.append(float(row[z_idx]))
            z = np.array(zs, dtype=np.float32)
        else:
            f.seek(header_end)
            dtype_spec = [(name, endian + type_map.get(ptype, "f4")) for name, ptype in props]
            if not dtype_spec:
                dtype_spec = [("x", "<f4"), ("y", "<f4"), ("z", "<f4"), ("r", "u1"), ("g", "u1"), ("b", "u1")]
            data = np.fromfile(f, dtype=dtype_spec, count=vertex_count if vertex_count > 0 else -1)
            z = data["z"].astype(np.float32) if "z" in data.dtype.names else data[data.dtype.names[2]].astype(np.float32)

    if len(z) == 0:
        return [0.0, 0.0, 0.0], 0
    z_relief = float(z.max() - z.min())
    z_std = float(z.std())
    z_skew = float(np.mean(((z - z.mean()) / (z_std + 1e-6)) ** 3))
    return [z_relief, z_std, z_skew], int(len(z))


def _jet_lut(val: np.ndarray) -> np.ndarray:
    """Vectorized Jet colormap mapping [0, 1] -> uint8 RGB."""
    v = np.clip(val, 0.0, 1.0)
    r = np.clip(1.5 - np.abs(4.0 * v - 3.0), 0.0, 1.0)
    g = np.clip(1.5 - np.abs(4.0 * v - 2.0), 0.0, 1.0)
    b = np.clip(1.5 - np.abs(4.0 * v - 1.0), 0.0, 1.0)
    return (np.stack([r, g, b], axis=-1) * 255.0).astype(np.uint8)


def _draw_star(draw: ImageDraw.ImageDraw, cx: float, cy: float, r_outer: float = 13, r_inner: float = 5.5):
    pts = []
    for k in range(10):
        ang = -math.pi / 2 + k * math.pi / 5
        r = r_outer if k % 2 == 0 else r_inner
        pts.append((cx + r * math.cos(ang), cy + r * math.sin(ang)))
    draw.polygon(pts, fill=(250, 204, 21), outline=(15, 23, 42))


def _render_overlay_png(base_rgb_hi: np.ndarray, cam_norm: np.ndarray, mask: np.ndarray, peak_yx: tuple, border_rgb=(16, 185, 129)) -> Image.Image:
    """Render clean white-background-preserving high-res Grad-CAM overlay (384x384)."""
    mh, mw = mask.shape
    target_sz = (base_rgb_hi.shape[1], base_rgb_hi.shape[0])

    base_hi = base_rgb_hi.astype(np.float32)
    cam_hi = np.array(
        Image.fromarray((np.clip(cam_norm, 0.0, 1.0) * 255.0).astype(np.uint8)).resize(target_sz, Image.BILINEAR),
        dtype=np.float32,
    ) / 255.0
    mask_hi = np.array(
        Image.fromarray((mask.astype(np.uint8) * 255)).resize(target_sz, Image.NEAREST)
    ) > 127

    jet_rgb = _jet_lut(cam_hi).astype(np.float32)
    active = mask_hi & (cam_hi >= 0.06)

    out = base_hi.copy()
    alpha = 0.56
    out[active] = (1.0 - alpha) * out[active] + alpha * jet_rgb[active]

    pad = np.pad(mask_hi.astype(np.uint8), 1, mode="constant")
    edge = mask_hi & ((pad[:-2, 1:-1] == 0) | (pad[2:, 1:-1] == 0) | (pad[1:-1, :-2] == 0) | (pad[1:-1, 2:] == 0))
    out[edge] = np.array(border_rgb, dtype=np.float32)

    img_out = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
    draw = ImageDraw.Draw(img_out)
    py, px = peak_yx
    _draw_star(draw, px * (target_sz[0] / mw), py * (target_sz[1] / mh), r_outer=14, r_inner=6)
    return img_out


def _pil_to_data_url(img: Image.Image) -> str:
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


def _largest_component(mask: np.ndarray, min_size: int = 120) -> np.ndarray:
    """Keep connected components >= min_size using fast numpy BFS so tick labels are excluded."""
    h, w = mask.shape
    visited = np.zeros_like(mask, dtype=bool)
    kept = np.zeros_like(mask, dtype=bool)
    ys, xs = np.where(mask)
    for y0, x0 in zip(ys.tolist(), xs.tolist()):
        if visited[y0, x0]:
            continue
        stack = [(y0, x0)]
        comp = []
        visited[y0, x0] = True
        while stack:
            cy, cx = stack.pop()
            comp.append((cy, cx))
            for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not visited[ny, nx]:
                    visited[ny, nx] = True
                    stack.append((ny, nx))
        if len(comp) >= min_size:
            for cy, cx in comp:
                kept[cy, cx] = True
    return kept if kept.any() else mask


def _build_rock_mask(raw_tif_np: np.ndarray) -> np.ndarray:
    not_white = (raw_tif_np[:, :, 0] < 240) | (raw_tif_np[:, :, 1] < 240) | (raw_tif_np[:, :, 2] < 240)
    rock_mask = not_white.copy()
    rock_mask[:, :24] = False
    rock_mask[:18, :] = False
    rock_mask[112:, :] = False
    rock_mask[:, 118:] = False
    if rock_mask.sum() < 40:
        rock_mask = not_white if not_white.sum() >= 40 else np.ones(raw_tif_np.shape[:2], dtype=bool)
    return _largest_component(rock_mask, min_size=120)


def _build_polar_mask(shape_hw) -> np.ndarray:
    h, w = shape_hw
    cy, cx = h // 2, w // 2
    yy, xx = np.ogrid[:h, :w]
    return ((yy - cy) ** 2 + (xx - cx) ** 2) <= ((min(h, w) * 0.43) ** 2)


def compute_surface_grounded_gradcam(tif_pil: Image.Image, pol_pil: Image.Image, t_ply: torch.Tensor, t_exc: torch.Tensor, target_class: Optional[int] = None):
    """Compute rock-surface-grounded TIF & Polar Grad-CAM overlays using ResNet-18 Layer4."""
    if cnn_gradcam_model is None:
        return None

    raw_tif_384 = np.array(tif_pil.convert("RGB").resize((384, 384), Image.LANCZOS))
    raw_pol_384 = np.array(pol_pil.convert("RGB").resize((384, 384), Image.LANCZOS))
    raw_tif_np = np.array(tif_pil.convert("RGB").resize((128, 128), Image.BILINEAR))
    raw_pol_np = np.array(pol_pil.convert("RGB").resize((128, 128), Image.BILINEAR))
    rock_mask = _build_rock_mask(raw_tif_np)
    polar_mask = _build_polar_mask(raw_pol_np.shape[:2])

    tif_t = IMG_TRANSFORM(tif_pil.convert("RGB")).unsqueeze(0).to(DEVICE)
    pol_t = IMG_TRANSFORM(pol_pil.convert("RGB")).unsqueeze(0).to(DEVICE)

    feats = {}
    def hook_t(m, i, o): feats["t"] = o
    def hook_p(m, i, o): feats["p"] = o

    ht = cnn_gradcam_model.resnet_tif.layer4.register_forward_hook(hook_t)
    hp = cnn_gradcam_model.resnet_pol.layer4.register_forward_hook(hook_p)
    try:
        cnn_gradcam_model.eval()
        logits = cnn_gradcam_model(tif_t, pol_t, t_ply, t_exc)
        cnn_probs = torch.softmax(logits, dim=1).detach().cpu().numpy()[0].tolist()
        cls_idx = target_class if target_class is not None else int(logits.argmax(dim=1).item())

        ft = feats["t"]
        fp = feats["p"]
        ft.retain_grad()
        fp.retain_grad()
        cnn_gradcam_model.zero_grad()
        logits[0, cls_idx].backward()

        # TIF surface Grad-CAM
        wt = torch.mean(ft.grad, dim=(2, 3), keepdim=True)
        cam_t = F.relu(torch.sum(wt * ft, dim=1, keepdim=True))
        cam_t = F.interpolate(cam_t, size=(128, 128), mode="bilinear", align_corners=False).squeeze().detach().cpu().numpy()
        cam_t_rock = cam_t * rock_mask
        if cam_t_rock[rock_mask].max() > cam_t_rock[rock_mask].min():
            mn, mx = cam_t_rock[rock_mask].min(), cam_t_rock[rock_mask].max()
            cam_t_norm = (cam_t_rock - mn) / (mx - mn + 1e-8)
            cam_t_norm[~rock_mask] = 0.0
        else:
            cam_t_norm = np.zeros_like(cam_t)
        py_t, px_t = np.unravel_index(np.argmax(cam_t_norm), cam_t_norm.shape)

        # Polar disk Grad-CAM
        wp = torch.mean(fp.grad, dim=(2, 3), keepdim=True)
        cam_p = F.relu(torch.sum(wp * fp, dim=1, keepdim=True))
        cam_p = F.interpolate(cam_p, size=(128, 128), mode="bilinear", align_corners=False).squeeze().detach().cpu().numpy()
        cam_p_disk = cam_p * polar_mask
        if cam_p_disk[polar_mask].max() > cam_p_disk[polar_mask].min():
            mn, mx = cam_p_disk[polar_mask].min(), cam_p_disk[polar_mask].max()
            cam_p_norm = (cam_p_disk - mn) / (mx - mn + 1e-8)
            cam_p_norm[~polar_mask] = 0.0
        else:
            cam_p_norm = np.zeros_like(cam_p)
        py_p, px_p = np.unravel_index(np.argmax(cam_p_norm), cam_p_norm.shape)

        tif_img_out = _render_overlay_png(raw_tif_384, cam_t_norm, rock_mask, (int(py_t), int(px_t)), border_rgb=(16, 185, 129))
        pol_img_out = _render_overlay_png(raw_pol_384, cam_p_norm, polar_mask, (int(py_p), int(px_p)), border_rgb=(59, 130, 246))

        uid = uuid.uuid4().hex[:8]
        tif_name = f"gradcam_tif_{uid}.png"
        pol_name = f"gradcam_pol_{uid}.png"
        tif_img_out.save(os.path.join(OUTPUT_DIR, tif_name))
        pol_img_out.save(os.path.join(OUTPUT_DIR, pol_name))

        return {
            "tif_overlay_url": f"/outputs/{tif_name}",
            "polar_overlay_url": f"/outputs/{pol_name}",
            "tif_overlay_b64": _pil_to_data_url(tif_img_out),
            "polar_overlay_b64": _pil_to_data_url(pol_img_out),
            "tif_peak": [int(py_t), int(px_t)],
            "polar_peak": [int(py_p), int(px_p)],
            "on_rock_surface": bool(rock_mask[py_t, px_t]),
            "in_polar_disk": bool(polar_mask[py_p, px_p]),
            "surface_coverage_pct": round(float(rock_mask.mean() * 100.0), 2),
            "cnn_probs": [round(float(x), 4) for x in cnn_probs],
        }
    finally:
        ht.remove()
        hp.remove()


def _load_sample_catalog():
    cat_path = os.path.join(SAMPLES_DIR, "catalog.json")
    if os.path.exists(cat_path):
        with open(cat_path, encoding="utf-8") as f:
            return json.load(f)
    return []


# === API Endpoints ===
@app.get("/health")
@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "device": str(DEVICE),
        "gpu_name": torch.cuda.get_device_name(0) if torch.cuda.is_available() else "CPU",
        "transformer_loaded": trans_model is not None and swin_backbone is not None,
        "cnn_gradcam_loaded": cnn_gradcam_model is not None,
        "densenet_loaded": densenet_model is not None,
        "classical_loaded": classical_model is not None,
        "cnn_loaded": (cnn_gradcam_model is not None) or (densenet_model is not None),
        "benchmark_metrics": benchmark_metrics,
        "architecture": {
            "name": "HighCapacityMultimodalTransformer",
            "visual_encoder": "Swin-T (768-d) + ResNet-18 Surface-Grounded Grad-CAM",
            "params": 183363,
            "flops": 503552,
        },
    }


@app.get("/api/multimodal/samples")
def get_multimodal_samples():
    return {"samples": _load_sample_catalog()}


@app.get("/api/samples")
def get_samples():
    ply_files, png_files = [], []
    for folder, url_prefix in [(SAMPLES_DIR, "/samples"), (UPLOAD_DIR, "/files"), (OUTPUT_DIR, "/outputs")]:
        if os.path.exists(folder):
            for f in sorted(os.listdir(folder)):
                fl = f.lower()
                if fl.endswith(".ply"):
                    ply_files.append({"name": f, "url": f"{url_prefix}/{f}"})
                elif fl.endswith((".png", ".jpg", ".jpeg", ".tif", ".tiff")):
                    png_files.append({"name": f, "url": f"{url_prefix}/{f}"})
    return {
        "ply_samples": ply_files[:20],
        "image_samples": png_files[:20],
        "multimodal_samples": _load_sample_catalog(),
    }


@app.post("/api/predict/multimodal")
@app.post("/api/predict/multimodal/")
async def predict_multimodal(
    sample_id: Optional[str] = Form(None),
    height: float = Form(12.5),
    roughness: float = Form(0.48),
    slope_angle: float = Form(178.5),
    overhang_ratio: float = Form(1.0),
    joint_density: float = Form(0.23),
    pap_orientation: float = Form(251.0),
    pap_spread: float = Form(6.5),
    ply_file: Optional[UploadFile] = File(None),
    tif_file: Optional[UploadFile] = File(None),
    polar_file: Optional[UploadFile] = File(None),
):
    if trans_model is None or swin_backbone is None:
        return JSONResponse({"error": "Multimodal Vision Transformer checkpoint is not loaded."}, status_code=503)

    t0 = time.perf_counter()
    catalog = {s["id"]: s for s in _load_sample_catalog()}
    sample_meta = catalog.get(sample_id) if sample_id else None

    # Resolve each of the 4 modalities (uploaded file -> curated sample -> neutral fallback)
    modalities_used = {"ply": "neutral", "tif": "neutral", "polar": "neutral", "excel": "user_input"}

    ply_metrics = [0.0, 0.0, 0.0]
    vertex_count = 0
    if ply_file is not None and ply_file.filename:
        dst_ply = os.path.join(UPLOAD_DIR, f"{uuid.uuid4().hex[:8]}_{ply_file.filename}")
        with open(dst_ply, "wb") as buf:
            shutil.copyfileobj(ply_file.file, buf)
        ply_metrics, vertex_count = extract_ply_3d_metrics(dst_ply)
        modalities_used["ply"] = f"uploaded:{ply_file.filename}"
    elif sample_meta and os.path.exists(os.path.join(SAMPLES_DIR, sample_meta["ply_file"])):
        ply_path = os.path.join(SAMPLES_DIR, sample_meta["ply_file"])
        ply_metrics, vertex_count = extract_ply_3d_metrics(ply_path)
        modalities_used["ply"] = f"sample:{sample_meta['ply_file']}"

    if tif_file is not None and tif_file.filename:
        dst_tif = os.path.join(UPLOAD_DIR, f"{uuid.uuid4().hex[:8]}_{tif_file.filename}")
        with open(dst_tif, "wb") as buf:
            shutil.copyfileobj(tif_file.file, buf)
        tif_pil = Image.open(dst_tif).convert("RGB")
        tif_raw_url = f"/files/{os.path.basename(dst_tif)}"
        modalities_used["tif"] = f"uploaded:{tif_file.filename}"
    elif sample_meta and os.path.exists(os.path.join(SAMPLES_DIR, sample_meta["tif_file"])):
        tif_pil = Image.open(os.path.join(SAMPLES_DIR, sample_meta["tif_file"])).convert("RGB")
        tif_raw_url = sample_meta["tif_url"]
        modalities_used["tif"] = f"sample:{sample_meta['tif_file']}"
    else:
        return JSONResponse({"error": "Provide either a valid sample_id or upload a TIF/PNG heightmap scan."}, status_code=400)

    if polar_file is not None and polar_file.filename:
        dst_pol = os.path.join(UPLOAD_DIR, f"{uuid.uuid4().hex[:8]}_{polar_file.filename}")
        with open(dst_pol, "wb") as buf:
            shutil.copyfileobj(polar_file.file, buf)
        pol_pil = Image.open(dst_pol).convert("RGB")
        pol_raw_url = f"/files/{os.path.basename(dst_pol)}"
        modalities_used["polar"] = f"uploaded:{polar_file.filename}"
    elif sample_meta and os.path.exists(os.path.join(SAMPLES_DIR, sample_meta["polar_file"])):
        pol_pil = Image.open(os.path.join(SAMPLES_DIR, sample_meta["polar_file"])).convert("RGB")
        pol_raw_url = sample_meta["polar_url"]
        modalities_used["polar"] = f"sample:{sample_meta['polar_file']}"
    else:
        pol_pil = tif_pil
        pol_raw_url = tif_raw_url
        modalities_used["polar"] = "tif_proxy_fallback"

    with TORCH_LOCK:
        # 1. Scale PLY & Excel inputs with training scalers
        if modalities_used["ply"] != "neutral" and scaler_ply is not None:
            ply_scaled = scaler_ply.transform(np.array([ply_metrics], dtype=np.float32))
            t_ply = torch.tensor(ply_scaled, dtype=torch.float32, device=DEVICE)
        else:
            t_ply = torch.zeros((1, 3), dtype=torch.float32, device=DEVICE)

        pap_sin = math.sin(math.radians(pap_orientation))
        pap_cos = math.cos(math.radians(pap_orientation))
        exc_raw = np.array([[height, roughness, slope_angle, overhang_ratio, joint_density, pap_sin, pap_cos, pap_spread]], dtype=np.float32)
        exc_scaled = scaler_exc.transform(exc_raw) if scaler_exc is not None else exc_raw
        t_exc = torch.tensor(exc_scaled, dtype=torch.float32, device=DEVICE)

        # 2. Extract 768-d Swin-T visual tokens + run Transformer fusion
        t_tensor = IMG_TRANSFORM(tif_pil).unsqueeze(0).to(DEVICE)
        p_tensor = IMG_TRANSFORM(pol_pil).unsqueeze(0).to(DEVICE)
        with torch.no_grad():
            f_t = swin_backbone(t_tensor)
            f_p = swin_backbone(p_tensor)
            logits = trans_model(t_ply, f_t, f_p, t_exc)
            probs = torch.softmax(logits, dim=1).detach().cpu().numpy()[0].tolist()

        pred_idx = int(np.argmax(probs))
        pred_label, action = MULTIMODAL_LABELS[pred_idx]

        # 3. Compute Surface-Grounded Grad-CAM explanation targeting Transformer decision
        gradcam_res = compute_surface_grounded_gradcam(tif_pil, pol_pil, t_ply, t_exc, target_class=pred_idx)

    elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)
    return {
        "prediction_index": pred_idx,
        "prediction_label": pred_label,
        "recommended_action": action,
        "probabilities": [round(float(p), 4) for p in probs],
        "probabilities_map": {
            "Unstable": round(float(probs[0]), 4),
            "Moderate": round(float(probs[1]), 4),
            "Stable": round(float(probs[2]), 4),
        },
        "ply_metrics": {
            "z_relief": round(ply_metrics[0], 4),
            "z_std": round(ply_metrics[1], 4),
            "z_skew": round(ply_metrics[2], 4),
            "vertex_count": vertex_count,
        },
        "modalities_used": modalities_used,
        "raw_urls": {
            "tif_url": tif_raw_url,
            "polar_url": pol_raw_url,
            "ply_url": sample_meta["ply_url"] if sample_meta else None,
        },
        "gradcam": gradcam_res,
        "ground_truth": {
            "label": sample_meta["ground_truth_label"],
            "class_index": sample_meta["ground_truth_class"],
            "in_test_set": sample_meta["in_test_set"],
        } if sample_meta else None,
        "inference_ms": elapsed_ms,
        "device": str(DEVICE),
        "model_engine": "HighCapacityMultimodalTransformer (Swin-T + 4-Modality Attention)",
        "is_simulation": False,
    }


@app.post("/upload_and_predict")
@app.post("/upload_and_predict/")
async def upload_and_predict(file: UploadFile = File(...)):
    """Vision slope classifier with Surface-Grounded Grad-CAM overlay (PyTorch primary, DenseNet fallback)."""
    save_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4().hex[:8]}_{file.filename}")
    try:
        with open(save_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        img_pil = Image.open(save_path).convert("RGB")
        # Prefer trained PyTorch ResNet-18 + Surface-Grounded Grad-CAM engine
        if cnn_gradcam_model is not None:
            with TORCH_LOCK:
                t_zero_ply = torch.zeros((1, 3), dtype=torch.float32, device=DEVICE)
                t_zero_exc = torch.zeros((1, 8), dtype=torch.float32, device=DEVICE)
                gradcam = compute_surface_grounded_gradcam(img_pil, img_pil, t_zero_ply, t_zero_exc)

            probs3 = gradcam["cnn_probs"]  # [Unstable, Moderate, Stable]
            pred3 = int(np.argmax(probs3))
            label = ["unstable", "moderate", "stable"][pred3]
            return JSONResponse({
                "prediction": label,
                "prediction_index": pred3,
                "probabilities": probs3,
                "probabilities_map": {
                    "Unstable": probs3[0],
                    "Moderate": probs3[1],
                    "Stable": probs3[2],
                },
                "gradcam": gradcam,
                "png_url": f"/files/{os.path.basename(save_path)}",
                "model_engine": "ResNet-18 Rock Surface Vision + Surface-Grounded Grad-CAM",
                "is_simulation": False,
            })

        # Fallback to legacy TensorFlow DenseNet-121 if loaded
        if densenet_model is not None:
            arr = np.asarray(img_pil.resize((224, 224), Image.BICUBIC)).astype("float32") / 255.0
            preds = densenet_model.predict(np.expand_dims(arr, axis=0))
            prob = float(preds[0][0]) if preds.shape[-1] == 1 else float(preds[0][1])
            probs = [round(1.0 - prob, 4), round(prob, 4)]
            pred_idx = int(prob >= 0.5)
            return JSONResponse({
                "prediction": ["stable", "unstable"][pred_idx],
                "prediction_index": pred_idx,
                "probabilities": probs,
                "png_url": f"/files/{os.path.basename(save_path)}",
                "model_engine": "DenseNet-121 CNN",
                "is_simulation": False,
            })

        return JSONResponse({"error": "No vision model loaded"}, status_code=503)
    except Exception as e:
        return JSONResponse({"error": f"Upload/prediction failed: {str(e)}"}, status_code=500)


class Features(BaseModel):
    Height: float
    Roughness: float
    Slope_Angle: float
    Overhang_Ratio: float
    Block_Size: float
    Joint_Density: float
    PAP_mean_orientation: float
    PAP_spread: float
    Grasselli_mean_orientation: float
    Grasselli_spread: float


@app.post("/predict")
@app.post("/predict/")
def predict(features: Features):
    if classical_model is None:
        return JSONResponse({"error": "Classical ML model not loaded"}, status_code=503)

    data = pd.DataFrame(
        [[
            features.Height, features.Roughness, features.Slope_Angle,
            features.Overhang_Ratio, features.Block_Size, features.Joint_Density,
            features.PAP_mean_orientation, features.PAP_spread,
            features.Grasselli_mean_orientation, features.Grasselli_spread,
        ]],
        columns=[
            "Height", "Roughness", "Slope_Angle", "Overhang_Ratio", "Block_Size",
            "Joint_Density", "PAP_mean_orientation", "PAP_spread",
            "Grasselli_mean_orientation", "Grasselli_spread",
        ],
    )
    try:
        raw_pred = classical_model.predict(data)[0]
        try:
            raw_probs = classical_model.predict_proba(data)[0].tolist()
        except Exception:
            raw_probs = [1.0 if i == raw_pred else 0.0 for i in range(3)]
        while len(raw_probs) < 3:
            raw_probs.append(0.0)
        pred_int = int(raw_pred) if isinstance(raw_pred, (int, np.integer, float, np.floating)) else 0
        pred_label = CLASSICAL_LABEL_MAP.get(pred_int, str(raw_pred))
        return {
            "prediction": pred_int,
            "prediction_label": pred_label,
            "probabilities": [round(float(p), 4) for p in raw_probs[:3]],
            "model_engine": "Scikit-Learn Random Forest (10 Geotechnical Features)",
        }
    except Exception as e:
        return JSONResponse({"error": f"Prediction failed: {str(e)}"}, status_code=500)


@app.post("/upload")
@app.post("/upload/")
async def upload_file(file: UploadFile = File(...)):
    try:
        file_path = os.path.join(UPLOAD_DIR, file.filename)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        return {"file_url": f"/files/{file.filename}"}
    except Exception as e:
        return JSONResponse({"error": f"Upload failed: {str(e)}"}, status_code=500)


@app.get("/files/{filename}")
async def get_file(filename: str):
    file_path = os.path.join(UPLOAD_DIR, filename)
    if not os.path.exists(file_path):
        return JSONResponse({"error": "File not found"}, status_code=404)
    return FileResponse(file_path)
