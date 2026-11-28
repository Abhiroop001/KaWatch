import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (typeof window !== "undefined" && window.__API_BASE_URL__) ||
  "http://127.0.0.1:8000";

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export function resolveAssetUrl(path) {
  if (!path) return "";
  if (path.startsWith("http") || path.startsWith("data:") || path.startsWith("blob:")) {
    return path;
  }
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export async function checkHealth() {
  try {
    const res = await client.get("/api/health");
    return { online: true, ...res.data };
  } catch {
    try {
      const fallback = await client.get("/health");
      return { online: true, ...fallback.data };
    } catch {
      return {
        online: false,
        transformer_loaded: false,
        cnn_gradcam_loaded: false,
        classical_loaded: false,
        device: "offline",
        error: "Backend offline",
      };
    }
  }
}

export async function fetchMultimodalSamples() {
  try {
    const res = await client.get("/api/multimodal/samples");
    return res.data?.samples || [];
  } catch {
    return [];
  }
}

export async function fetchSampleCatalog() {
  try {
    const res = await client.get("/api/samples");
    return res.data;
  } catch {
    return { ply_samples: [], image_samples: [], multimodal_samples: [] };
  }
}

export async function predictMultimodal({
  sampleId = null,
  features = {},
  plyFile = null,
  tifFile = null,
  polarFile = null,
}) {
  const formData = new FormData();
  if (sampleId) formData.append("sample_id", sampleId);
  formData.append("height", String(parseFloat(features.Height) || 12.5));
  formData.append("roughness", String(parseFloat(features.Roughness) || 0.48));
  formData.append("slope_angle", String(parseFloat(features.Slope_Angle) || 178.5));
  formData.append("overhang_ratio", String(parseFloat(features.Overhang_Ratio) || 1.0));
  formData.append("joint_density", String(parseFloat(features.Joint_Density) || 0.23));
  formData.append("pap_orientation", String(parseFloat(features.PAP_mean_orientation) || 251.0));
  formData.append("pap_spread", String(parseFloat(features.PAP_spread) || 6.5));

  if (plyFile) formData.append("ply_file", plyFile);
  if (tifFile) formData.append("tif_file", tifFile);
  if (polarFile) formData.append("polar_file", polarFile);

  const res = await client.post("/api/predict/multimodal", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

function simulateGeotechnicalPrediction(features) {
  const angle = parseFloat(features.Slope_Angle) || 45;
  const overhang = parseFloat(features.Overhang_Ratio) || 0.1;
  const jointDensity = parseFloat(features.Joint_Density) || 2.0;
  const roughness = parseFloat(features.Roughness) || 5.0;
  const height = parseFloat(features.Height) || 15.0;

  let instabilityScore =
    (Math.min(angle, 90) / 90.0) * 0.42 +
    Math.min(overhang, 1.0) * 0.25 +
    Math.min(jointDensity / 10.0, 1.0) * 0.2 +
    Math.min(height / 50.0, 1.0) * 0.18 -
    Math.min(roughness / 20.0, 1.0) * 0.15;

  instabilityScore = Math.max(0.05, Math.min(0.95, instabilityScore));

  let p0, p1, p2, predIdx, predLabel;
  if (instabilityScore < 0.35) {
    predIdx = 0;
    predLabel = "Stable";
    p0 = Math.max(0.65, 1 - instabilityScore * 1.2);
    p1 = (1 - p0) * 0.7;
    p2 = 1 - p0 - p1;
  } else if (instabilityScore < 0.65) {
    predIdx = 1;
    predLabel = "Moderate";
    p1 = 0.65;
    p0 = (1 - p1) * 0.55;
    p2 = 1 - p0 - p1;
  } else {
    predIdx = 2;
    predLabel = "Unstable";
    p2 = 0.78;
    p1 = (1 - p2) * 0.65;
    p0 = 1 - p2 - p1;
  }

  return {
    prediction: predIdx,
    prediction_label: predLabel,
    probabilities: [Number(p0.toFixed(4)), Number(p1.toFixed(4)), Number(p2.toFixed(4))],
    model_engine: "Offline Empirical Hoek-Brown Fallback",
    is_simulation: true,
  };
}

export async function predictSlopeStability(features) {
  const numericFeatures = Object.fromEntries(
    Object.entries(features).map(([k, v]) => [k, parseFloat(v) || 0])
  );

  try {
    const res = await client.post("/predict", numericFeatures);
    if (res.data && res.data.prediction !== undefined) {
      const pred = res.data.prediction;
      const labelMap = { 0: "Stable", 1: "Moderate", 2: "Unstable" };
      return {
        prediction: typeof pred === "number" ? pred : parseInt(pred, 10) || 0,
        prediction_label: res.data.prediction_label || labelMap[pred] || String(pred),
        probabilities: res.data.probabilities || [0.33, 0.33, 0.34],
        model_engine: res.data.model_engine || "Trained Random Forest",
        is_simulation: false,
      };
    }
  } catch (err) {
    console.warn("Backend /predict unavailable, using geotechnical fallback:", err.message);
  }

  return simulateGeotechnicalPrediction(numericFeatures);
}

export async function predictCNNImage(file) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await client.post("/upload_and_predict/", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return {
    ...res.data,
    is_simulation: Boolean(res.data?.is_simulation),
  };
}

export async function uploadPlyFile(file) {
  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await client.post("/upload/", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return {
      success: true,
      url: resolveAssetUrl(res.data.file_url),
    };
  } catch (err) {
    return {
      success: false,
      error: err.message,
    };
  }
}
