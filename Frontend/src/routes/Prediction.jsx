import { useState, useEffect, useRef } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  fetchMultimodalSamples,
  predictMultimodal,
  predictSlopeStability,
  resolveAssetUrl,
} from "@/lib/api";
import { decodeTiffToDataUrl } from "@/lib/tiffHelper";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Brain,
  ShieldCheck,
  AlertTriangle,
  AlertOctagon,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Upload,
  Box,
  Compass,
  ScanEye,
  Cpu,
  Layers,
} from "lucide-react";

const CLASSIC_PRESETS = [
  {
    name: "Zone C - High Risk Overhang",
    color: "border-red-200 bg-red-50 text-red-700",
    data: {
      Height: "38.5",
      Roughness: "2.4",
      Slope_Angle: "76.0",
      Overhang_Ratio: "0.68",
      Block_Size: "4.8",
      Joint_Density: "7.2",
      PAP_mean_orientation: "42.5",
      PAP_spread: "14.2",
      Grasselli_mean_orientation: "48.0",
      Grasselli_spread: "16.5",
    },
  },
  {
    name: "Bench 4B - Moderate Risk",
    color: "border-amber-200 bg-amber-50 text-amber-700",
    data: {
      Height: "22.0",
      Roughness: "7.8",
      Slope_Angle: "54.0",
      Overhang_Ratio: "0.22",
      Block_Size: "1.9",
      Joint_Density: "3.4",
      PAP_mean_orientation: "28.0",
      PAP_spread: "8.5",
      Grasselli_mean_orientation: "31.2",
      Grasselli_spread: "9.8",
    },
  },
  {
    name: "East Ridge - Solid Basalt",
    color: "border-emerald-200 bg-emerald-50 text-emerald-700",
    data: {
      Height: "12.5",
      Roughness: "15.2",
      Slope_Angle: "34.0",
      Overhang_Ratio: "0.04",
      Block_Size: "0.7",
      Joint_Density: "1.2",
      PAP_mean_orientation: "14.0",
      PAP_spread: "4.1",
      Grasselli_mean_orientation: "16.5",
      Grasselli_spread: "5.0",
    },
  },
];

const MM_FIELDS = [
  { key: "Height", label: "Height", unit: "m" },
  { key: "Roughness", label: "Roughness (Rs)", unit: "ratio" },
  { key: "Slope_Angle", label: "Slope Angle", unit: "°" },
  { key: "Overhang_Ratio", label: "Overhang Ratio", unit: "ratio" },
  { key: "Joint_Density", label: "Joint Density", unit: "j/m³" },
  { key: "PAP_mean_orientation", label: "PAP Orientation", unit: "°" },
  { key: "PAP_spread", label: "PAP Spread", unit: "°" },
];

export default function Prediction() {
  const [searchParams] = useSearchParams();
  const initialSampleParam = searchParams.get("sample");

  // Multimodal Vision Transformer state
  const [samples, setSamples] = useState([]);
  const [selectedSampleId, setSelectedSampleId] = useState(null);
  const [mmFeatures, setMmFeatures] = useState({
    Height: "22.4",
    Roughness: "0.49",
    Slope_Angle: "178.1",
    Overhang_Ratio: "1.0",
    Joint_Density: "0.24",
    PAP_mean_orientation: "251.0",
    PAP_spread: "6.5",
  });
  const [tifFile, setTifFile] = useState(null);
  const [polarFile, setPolarFile] = useState(null);
  const [plyFile, setPlyFile] = useState(null);
  const [tifPreview, setTifPreview] = useState(null);
  const [polarPreview, setPolarPreview] = useState(null);
  const [mmResult, setMmResult] = useState(null);
  const [mmLoading, setMmLoading] = useState(false);
  const [mmError, setMmError] = useState(null);

  const tifRef = useRef(null);
  const polRef = useRef(null);
  const plyRef = useRef(null);

  // Classic Random Forest state
  const [rfForm, setRfForm] = useState(CLASSIC_PRESETS[0].data);
  const [rfResult, setRfResult] = useState(null);
  const [rfLoading, setRfLoading] = useState(false);

  const runMultimodalForSample = async (sample) => {
    if (!sample) return;
    setSelectedSampleId(sample.id);
    setMmFeatures({ ...sample.features });
    setTifFile(null);
    setPolarFile(null);
    setPlyFile(null);
    setTifPreview(resolveAssetUrl(sample.tif_url));
    setPolarPreview(resolveAssetUrl(sample.polar_url));
    setMmError(null);
    setMmLoading(true);
    try {
      const res = await predictMultimodal({
        sampleId: sample.id,
        features: sample.features,
      });
      setMmResult(res);
    } catch (err) {
      setMmError(err?.response?.data?.error || err.message || "Multimodal Backend unreachable");
    } finally {
      setMmLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetchMultimodalSamples().then((list) => {
      if (!active || !list.length) return;
      setSamples(list);
      const match = initialSampleParam ? list.find((s) => s.id === initialSampleParam) : null;
      runMultimodalForSample(match || list[0]);
    });
    return () => {
      active = false;
    };
  }, [initialSampleParam]);

  const handleUploadPreview = async (file, kind) => {
    if (!file) return;
    if (kind === "ply") {
      setPlyFile(file);
      return;
    }
    const isTif = /\.(tif|tiff)$/i.test(file.name);
    let url = null;
    if (isTif) {
      const decoded = await decodeTiffToDataUrl(file);
      if (decoded.success) url = decoded.dataUrl;
    } else {
      url = URL.createObjectURL(file);
    }
    if (kind === "tif") {
      setTifFile(file);
      if (url) setTifPreview(url);
    } else {
      setPolarFile(file);
      if (url) setPolarPreview(url);
    }
  };

  const handleRunMultimodal = async (e) => {
    e.preventDefault();
    setMmLoading(true);
    setMmError(null);
    try {
      const res = await predictMultimodal({
        sampleId: selectedSampleId,
        features: mmFeatures,
        plyFile,
        tifFile,
        polarFile,
      });
      setMmResult(res);
    } catch (err) {
      setMmError(
        err?.response?.data?.error ||
          "Start Backend server (python Backend/run.py) to run live PyTorch GPU inference."
      );
    } finally {
      setMmLoading(false);
    }
  };

  const handleRunRandomForest = async (e) => {
    e.preventDefault();
    setRfLoading(true);
    try {
      const res = await predictSlopeStability(rfForm);
      setRfResult(res);
    } finally {
      setRfLoading(false);
    }
  };

  const badgeStyleForLabel = (label) => {
    const l = (label || "").toLowerCase();
    if (l.includes("unstable") || l === "0") {
      return {
        banner: "bg-red-50 border-red-200 text-red-900",
        pill: "bg-red-600 text-white",
        Icon: AlertOctagon,
      };
    }
    if (l.includes("moderate") || l === "1") {
      return {
        banner: "bg-amber-50 border-amber-200 text-amber-900",
        pill: "bg-amber-500 text-white",
        Icon: AlertTriangle,
      };
    }
    return {
      banner: "bg-emerald-50 border-emerald-200 text-emerald-900",
      pill: "bg-emerald-600 text-white",
      Icon: ShieldCheck,
    };
  };

  const mmStyle = mmResult ? badgeStyleForLabel(mmResult.prediction_label) : null;
  const MmIcon = mmStyle?.Icon;

  return (
    <div className="max-w-7xl mx-auto space-y-5 pb-12">
      {/* Header Banner */}
      <div className="bg-[#08172e] text-white rounded-xl p-6 border border-slate-800 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sky-300 font-semibold text-xs uppercase tracking-wider mb-1">
            <Brain className="h-4 w-4" /> KaWatch 4-Modality Deep Fusion Suite
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Multimodal Vision Transformer &amp; Surface-Grounded Grad-CAM
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-3xl">
            Fuses 3D LiDAR point clouds (.PLY), Swin-T heightmap embeddings (.TIF), directional Polar shear plots, and cyclical geotechnical parameters (95.97% checkpoint accuracy • 100% TIF surface localization).
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Badge className="bg-[#16428b] text-sky-100 border border-sky-400/30 font-mono text-xs px-3 py-1">
            <Cpu className="h-3.5 w-3.5 mr-1.5" /> 183.4K Params • 0.50 MFLOPs
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="multimodal" className="space-y-4">
        <TabsList className="bg-white border shadow-sm p-1">
          <TabsTrigger value="multimodal" className="text-xs font-bold data-[state=active]:bg-[#1d4ed8] data-[state=active]:text-white">
            4-Modality Vision Transformer (Primary)
          </TabsTrigger>
          <TabsTrigger value="classical" className="text-xs font-bold data-[state=active]:bg-[#1d4ed8] data-[state=active]:text-white">
            Classical 10-Feature Random Forest
          </TabsTrigger>
        </TabsList>

        {/* === TAB 1: MULTIMODAL VISION TRANSFORMER === */}
        <TabsContent value="multimodal" className="space-y-5">
          {/* Curated Field Specimen Selector */}
          <Card className="border shadow-sm">
            <CardHeader className="py-3 px-5 border-b bg-slate-50/70 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-700" /> Field Specimens (Libo &amp; Narvik Synchronized 4-Modality Database)
              </CardTitle>
              <span className="text-[11px] text-slate-500 font-mono">Click any rock face to run live GPU inference + Grad-CAM</span>
            </CardHeader>
            <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {samples.map((s) => {
                const active = selectedSampleId === s.id;
                const badgeCls =
                  s.ground_truth_label === "Unstable"
                    ? "bg-red-100 text-red-700"
                    : s.ground_truth_label === "Moderate"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-emerald-100 text-emerald-700";
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => runMultimodalForSample(s)}
                    className={`text-left p-3 rounded-lg border transition-all flex items-center justify-between gap-2 ${
                      active
                        ? "border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20"
                        : "bg-white hover:bg-slate-50 border-slate-200"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-slate-900 truncate">{s.id}</div>
                      <div className="text-[11px] text-slate-500 truncate">{s.title.replace(`${s.id} `, "")}</div>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${badgeCls}`}>
                      {s.ground_truth_label}
                    </span>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          <div className="grid grid-cols-12 gap-5">
            {/* Left Form: 4 Inputs */}
            <Card className="col-span-12 lg:col-span-5 border shadow-sm">
              <CardHeader className="pb-3 border-b bg-slate-50/70">
                <CardTitle className="text-sm font-bold text-slate-800">
                  4-Modality Input Stream Configuration
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <form onSubmit={handleRunMultimodal} className="space-y-4">
                  {/* File Overrides */}
                  <div className="grid grid-cols-3 gap-2">
                    <div
                      onClick={() => tifRef.current?.click()}
                      className="p-2.5 rounded-lg border border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 cursor-pointer text-center"
                    >
                      <input
                        ref={tifRef}
                        type="file"
                        accept=".tif,.tiff,.png,.jpg,.jpeg"
                        className="hidden"
                        onChange={(e) => handleUploadPreview(e.target.files[0], "tif")}
                      />
                      <Upload className="h-4 w-4 mx-auto text-blue-600 mb-1" />
                      <div className="text-[11px] font-bold text-slate-800">TIF Surface</div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {tifFile ? tifFile.name : selectedSampleId ? "Sample Loaded" : "Upload .tif"}
                      </div>
                    </div>

                    <div
                      onClick={() => polRef.current?.click()}
                      className="p-2.5 rounded-lg border border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 cursor-pointer text-center"
                    >
                      <input
                        ref={polRef}
                        type="file"
                        accept=".tif,.tiff,.png,.jpg,.jpeg"
                        className="hidden"
                        onChange={(e) => handleUploadPreview(e.target.files[0], "polar")}
                      />
                      <Compass className="h-4 w-4 mx-auto text-blue-600 mb-1" />
                      <div className="text-[11px] font-bold text-slate-800">Polar Plot</div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {polarFile ? polarFile.name : selectedSampleId ? "Sample Loaded" : "Optional"}
                      </div>
                    </div>

                    <div
                      onClick={() => plyRef.current?.click()}
                      className="p-2.5 rounded-lg border border-dashed border-slate-300 hover:border-blue-500 bg-slate-50 cursor-pointer text-center"
                    >
                      <input
                        ref={plyRef}
                        type="file"
                        accept=".ply"
                        className="hidden"
                        onChange={(e) => handleUploadPreview(e.target.files[0], "ply")}
                      />
                      <Box className="h-4 w-4 mx-auto text-blue-600 mb-1" />
                      <div className="text-[11px] font-bold text-slate-800">3D .PLY</div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {plyFile ? plyFile.name : selectedSampleId ? "Sample Loaded" : "Optional"}
                      </div>
                    </div>
                  </div>

                  {/* Physical Features */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    {MM_FIELDS.map((f) => (
                      <div key={f.key} className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <label htmlFor={`mm-${f.key}`} className="font-semibold text-slate-700">{f.label}</label>
                          <span className="font-mono text-slate-400">{f.unit}</span>
                        </div>
                        <input
                          id={`mm-${f.key}`}
                          name={f.key}
                          type="number"
                          step="any"
                          value={mmFeatures[f.key] ?? ""}
                          onChange={(e) => setMmFeatures({ ...mmFeatures, [f.key]: e.target.value })}
                          className="w-full px-2.5 py-1.5 text-xs font-mono border rounded-md bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                    ))}
                    <div className="flex flex-col justify-end pb-1">
                      <div className="p-2 rounded bg-blue-50 border border-blue-200 text-[10px] font-mono text-blue-800">
                        PAP sin/cos: {Math.sin((parseFloat(mmFeatures.PAP_mean_orientation || 0) * Math.PI) / 180).toFixed(2)} /{" "}
                        {Math.cos((parseFloat(mmFeatures.PAP_mean_orientation || 0) * Math.PI) / 180).toFixed(2)}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button
                      type="submit"
                      disabled={mmLoading}
                      className="flex-1 bg-[#1d4ed8] hover:bg-blue-700 text-white font-bold text-xs h-10 shadow-sm"
                    >
                      {mmLoading ? (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          Running Swin-T + Transformer...
                        </>
                      ) : (
                        <>
                          <Brain className="h-4 w-4 mr-2" />
                          Run 4-Modality Transformer Prediction
                        </>
                      )}
                    </Button>
                    {selectedSampleId && (
                      <Link
                        to={`/image?sample=${encodeURIComponent(selectedSampleId)}`}
                        className="inline-flex items-center justify-center px-3 rounded-md border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700"
                        title="Open specimen mesh in 3D LiDAR Viewer"
                      >
                        <Layers className="h-4 w-4" />
                      </Link>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Right Results + Live Surface-Grounded Grad-CAM */}
            <div className="col-span-12 lg:col-span-7 space-y-4">
              {mmError && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-medium">
                  {mmError}
                </div>
              )}

              {mmResult ? (
                <Card className="border shadow-md overflow-hidden">
                  <div className={`p-5 border-b ${mmStyle.banner}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-white shadow-sm">
                          <MmIcon className="h-6 w-6" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-xl font-extrabold uppercase tracking-wide">
                              {mmResult.prediction_label}
                            </h3>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${mmStyle.pill}`}>
                              Class {mmResult.prediction_index}
                            </span>
                            {mmResult.ground_truth && (
                              <Badge variant="outline" className="bg-white/90 text-[10px] font-mono">
                                GT: {mmResult.ground_truth.label}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs opacity-85 mt-0.5">{mmResult.recommended_action}</p>
                        </div>
                      </div>
                      <div className="text-right font-mono text-[11px] bg-white/80 px-2.5 py-1.5 rounded border">
                        <div>{mmResult.inference_ms} ms</div>
                        <div className="text-[10px] text-slate-500 uppercase">{mmResult.device}</div>
                      </div>
                    </div>
                  </div>

                  <CardContent className="p-5 space-y-5">
                    {/* Probabilities + 3D PLY Telemetry */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      <div className="md:col-span-7 space-y-2.5">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Softmax Confidence Distribution
                        </div>
                        {[
                          { label: "Unstable (Class 0)", val: mmResult.probabilities[0] ?? 0, bar: "bg-red-500" },
                          { label: "Moderate (Class 1)", val: mmResult.probabilities[1] ?? 0, bar: "bg-amber-500" },
                          { label: "Stable (Class 2)", val: mmResult.probabilities[2] ?? 0, bar: "bg-emerald-500" },
                        ].map((row) => (
                          <div key={row.label} className="space-y-1">
                            <div className="flex justify-between text-xs font-semibold text-slate-700">
                              <span>{row.label}</span>
                              <span className="font-mono">{(row.val * 100).toFixed(2)}%</span>
                            </div>
                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div className={`h-2 rounded-full ${row.bar}`} style={{ width: `${row.val * 100}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="md:col-span-5 bg-slate-900 text-slate-100 rounded-lg p-3.5 space-y-2">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                          <Box className="h-3.5 w-3.5" /> 3D .PLY Point Cloud Stats
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                          <div>
                            <div className="text-[10px] text-slate-400">z_relief</div>
                            <div className="font-bold text-white">{mmResult.ply_metrics.z_relief}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-slate-400">z_std</div>
                            <div className="font-bold text-white">{mmResult.ply_metrics.z_std}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-slate-400">z_skew</div>
                            <div className="font-bold text-white">{mmResult.ply_metrics.z_skew}</div>
                          </div>
                          <div>
                            <div className="text-[10px] text-slate-400">Vertices</div>
                            <div className="font-bold text-sky-300">
                              {mmResult.ply_metrics.vertex_count.toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Surface-Grounded Grad-CAM XAI Triplet */}
                    {mmResult.gradcam && (
                      <div className="pt-3 border-t space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                            <ScanEye className="h-4 w-4 text-blue-700" /> Surface-Grounded Multimodal Grad-CAM Explanation
                          </div>
                          <div className="flex items-center gap-2 text-[10px] font-mono">
                            <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                              On Rock Surface: {mmResult.gradcam.on_rock_surface ? "TRUE ✓" : "FALSE"}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 border">
                              Peak (y, x): ({mmResult.gradcam.tif_peak[0]}, {mmResult.gradcam.tif_peak[1]})
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="rounded-lg border bg-white p-2 text-center">
                            <img
                              src={tifPreview || resolveAssetUrl(mmResult.raw_urls?.tif_url)}
                              alt="Raw TIF rock scan"
                              className="w-full h-40 object-contain rounded bg-white"
                            />
                            <div className="text-[11px] font-bold text-slate-700 mt-1.5">
                              Raw TIF Heightmap
                            </div>
                          </div>

                          <div className="rounded-lg border border-blue-200 bg-white p-2 text-center shadow-sm">
                            <img
                              src={mmResult.gradcam.tif_overlay_b64 || resolveAssetUrl(mmResult.gradcam.tif_overlay_url)}
                              alt="Surface-grounded TIF Grad-CAM"
                              className="w-full h-40 object-contain rounded bg-white"
                            />
                            <div className="text-[11px] font-bold text-blue-800 mt-1.5">
                              Rock Surface Grad-CAM (★ Peak)
                            </div>
                          </div>

                          <div className="rounded-lg border bg-white p-2 text-center">
                            <img
                              src={
                                polarFile && polarPreview
                                  ? polarPreview
                                  : mmResult.gradcam.polar_overlay_b64 || resolveAssetUrl(mmResult.gradcam.polar_overlay_url)
                              }
                              alt="Polar shear stereonet Grad-CAM"
                              className="w-full h-40 object-contain rounded bg-white"
                            />
                            <div className="text-[11px] font-bold text-slate-700 mt-1.5">
                              Polar Shear Lobe Grad-CAM
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <Card className="border border-dashed p-10 text-center text-slate-400 min-h-[380px] flex flex-col items-center justify-center">
                  <Brain className="h-12 w-12 text-slate-300 mb-3" />
                  <div className="text-sm font-semibold text-slate-600">Select a Rock Joint Specimen Above</div>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        {/* === TAB 2: CLASSICAL 10-FEATURE RANDOM FOREST === */}
        <TabsContent value="classical">
          <div className="grid grid-cols-12 gap-5">
            <Card className="col-span-12 lg:col-span-7 border shadow-sm">
              <CardHeader className="pb-3 border-b bg-slate-50/70 flex flex-row flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-sm font-bold text-slate-800">
                  10 Structural Discontinuity Parameters (my_model.pkl)
                </CardTitle>
                <div className="flex flex-wrap gap-1.5">
                  {CLASSIC_PRESETS.map((p, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setRfForm({ ...p.data })}
                      className={`px-2.5 py-1 rounded text-[11px] font-semibold border ${p.color}`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <form onSubmit={handleRunRandomForest} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    {Object.keys(rfForm).map((k) => (
                      <div key={k} className="space-y-1">
                        <label className="text-xs font-semibold text-slate-700">{k.replaceAll("_", " ")}</label>
                        <input
                          type="number"
                          step="any"
                          value={rfForm[k]}
                          onChange={(e) => setRfForm({ ...rfForm, [k]: e.target.value })}
                          className="w-full px-3 py-1.5 text-xs font-mono border rounded-md bg-white"
                        />
                      </div>
                    ))}
                  </div>
                  <Button type="submit" disabled={rfLoading} className="w-full bg-[#1d4ed8] text-white font-bold">
                    {rfLoading ? "Running Random Forest..." : "Run Classical ML Prediction (/predict)"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="col-span-12 lg:col-span-5 border shadow-sm">
              <CardHeader className="pb-3 border-b bg-slate-50/70">
                <CardTitle className="text-sm font-bold text-slate-800">Random Forest Output</CardTitle>
              </CardHeader>
              <CardContent className="pt-5">
                {rfResult ? (
                  <div className="space-y-4">
                    <div className="p-4 rounded-lg border bg-slate-50">
                      <div className="text-xs font-mono text-slate-500">{rfResult.model_engine}</div>
                      <div className="text-2xl font-extrabold text-slate-900 mt-1">{rfResult.prediction_label}</div>
                    </div>
                    {[
                      { label: "Stable (0)", p: rfResult.probabilities[0] ?? 0, c: "bg-emerald-500" },
                      { label: "Moderate (1)", p: rfResult.probabilities[1] ?? 0, c: "bg-amber-500" },
                      { label: "Unstable (2)", p: rfResult.probabilities[2] ?? 0, c: "bg-red-500" },
                    ].map((row) => (
                      <div key={row.label} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span>{row.label}</span>
                          <span className="font-mono">{(row.p * 100).toFixed(1)}%</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className={`h-2 ${row.c}`} style={{ width: `${row.p * 100}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-slate-400 text-xs py-16">
                    Click &quot;Run Classical ML Prediction&quot; to query `my_model.pkl`.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
