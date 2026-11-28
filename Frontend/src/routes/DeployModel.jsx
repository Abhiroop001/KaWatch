import { useState, useEffect, useRef } from "react";
import { fetchMultimodalSamples, predictCNNImage, resolveAssetUrl } from "@/lib/api";
import { decodeTiffToDataUrl } from "@/lib/tiffHelper";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ScanEye,
  Upload,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Image as ImageIcon,
  Sparkles,
  FileImage,
} from "lucide-react";

export default function DeployModel() {
  const [samples, setSamples] = useState([]);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [tiffInfo, setTiffInfo] = useState(null);
  const [decodingTiff, setDecodingTiff] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchMultimodalSamples().then((list) => setSamples(list.slice(0, 4)));
  }, []);

  const handleFileChange = async (selectedFile) => {
    if (!selectedFile) return;
    setFile(selectedFile);
    setResult(null);
    setError(null);
    setTiffInfo(null);

    const isTiff = /\.(tif|tiff)$/i.test(selectedFile.name) || selectedFile.type === "image/tiff";
    if (isTiff) {
      setDecodingTiff(true);
      try {
        const decoded = await decodeTiffToDataUrl(selectedFile);
        if (decoded.success && decoded.dataUrl) {
          setPreviewUrl(decoded.dataUrl);
          setTiffInfo({ width: decoded.width, height: decoded.height });
        } else {
          setError("Failed to decode .tif raster.");
          setPreviewUrl(null);
        }
      } catch (err) {
        setError("TIFF decode error: " + err.message);
      } finally {
        setDecodingTiff(false);
      }
    } else {
      setPreviewUrl(URL.createObjectURL(selectedFile));
    }
  };

  const loadSample = async (sample) => {
    setLoading(true);
    setError(null);
    setTiffInfo(null);
    try {
      const fullUrl = resolveAssetUrl(sample.tif_url);
      setPreviewUrl(fullUrl);
      const resp = await fetch(fullUrl);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const blob = await resp.blob();
      const realFile = new File([blob], sample.tif_file, { type: blob.type || "image/png" });
      setFile(realFile);
      const res = await predictCNNImage(realFile);
      setResult(res);
    } catch (err) {
      setError(`Could not run vision inference: ${err.message}. Verify Backend server on port 8000.`);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadAndPredict = async () => {
    if (!file) {
      setError("Select or upload a rock scan image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await predictCNNImage(file);
      setResult(res);
    } catch (err) {
      setError("Vision inference failed: " + (err?.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const predLabel = (result?.prediction || "").toLowerCase();
  const isUnstable = predLabel.includes("unstable") && !predLabel.includes("moderate");
  const isModerate = predLabel.includes("moderate");

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      <div className="bg-[#08172e] text-white rounded-xl p-6 border border-slate-800 shadow-md flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sky-300 font-semibold text-xs uppercase tracking-wider mb-1">
            <ScanEye className="h-4 w-4" /> ResNet-18 Layer-4 Vision + Surface-Grounded Grad-CAM
          </div>
          <h1 className="text-2xl font-extrabold">Rock Surface Vision &amp; Explainable AI (XAI)</h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Upload GeoTIFF (.tif/.tiff), PNG, or JPG slope scans to inspect failure risk &amp; rock-asperity Grad-CAM localization.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {samples.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => loadSample(s)}
              className="px-3 py-1.5 rounded-md text-xs font-semibold bg-[#16428b] hover:bg-[#1d4ed8] text-white border border-sky-400/25 transition"
            >
              <Sparkles className="h-3 w-3 inline mr-1 text-amber-300" />
              {s.id}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <Card className="col-span-12 lg:col-span-5 border shadow-sm">
          <CardHeader className="pb-3 border-b bg-slate-50/70">
            <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <FileImage className="h-4 w-4 text-blue-700" /> Upload Heightmap / Slope Scan
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-5 space-y-4">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl p-6 text-center cursor-pointer bg-slate-50/60 hover:bg-white transition"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".tif,.tiff,.png,.jpg,.jpeg,image/*"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files[0])}
              />
              {decodingTiff ? (
                <div className="py-10 space-y-2">
                  <RefreshCw className="h-8 w-8 text-blue-600 animate-spin mx-auto" />
                  <div className="text-xs font-semibold text-slate-700">Decoding GeoTIFF in-browser...</div>
                </div>
              ) : previewUrl ? (
                <div className="space-y-2">
                  <img src={previewUrl} alt="Slope input preview" className="max-h-60 mx-auto rounded-lg border bg-white" />
                  <div className="text-xs font-semibold text-slate-700 truncate">{file?.name}</div>
                  {tiffInfo && (
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      {tiffInfo.width}×{tiffInfo.height} px
                    </Badge>
                  )}
                </div>
              ) : (
                <div className="py-6 space-y-2">
                  <Upload className="h-8 w-8 mx-auto text-blue-600" />
                  <div className="text-sm font-semibold text-slate-700">Click or drop rock joint image</div>
                  <div className="text-xs text-slate-400">Supports .TIF, .TIFF, .PNG, .JPG</div>
                </div>
              )}
            </div>

            <Button
              onClick={handleUploadAndPredict}
              disabled={!file || loading || decodingTiff}
              className="w-full bg-[#1d4ed8] hover:bg-blue-700 text-white font-bold"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> Running ResNet-18 + Grad-CAM...
                </>
              ) : (
                <>
                  <ScanEye className="h-4 w-4 mr-2" /> Classify Slope &amp; Generate Grad-CAM
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <div className="col-span-12 lg:col-span-7 space-y-4">
          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold">
              {error}
            </div>
          )}

          {result ? (
            <Card className="border shadow-md overflow-hidden">
              <div
                className={`p-5 border-b ${
                  isUnstable
                    ? "bg-red-50 border-red-200 text-red-900"
                    : isModerate
                    ? "bg-amber-50 border-amber-200 text-amber-900"
                    : "bg-emerald-50 border-emerald-200 text-emerald-900"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider opacity-80">
                    {result.model_engine || "ResNet-18 Surface Vision"}
                  </span>
                  <Badge variant="outline" className="bg-white font-bold">
                    {isUnstable ? "High Hazard" : isModerate ? "Elevated Warning" : "Safe Condition"}
                  </Badge>
                </div>
                <div className="flex items-center gap-3 mt-3">
                  <div className="p-2.5 rounded-xl bg-white shadow-sm">
                    {isUnstable || isModerate ? (
                      <AlertTriangle className="h-6 w-6 text-red-600" />
                    ) : (
                      <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                    )}
                  </div>
                  <h3 className="text-2xl font-extrabold capitalize">{result.prediction}</h3>
                </div>
              </div>

              <CardContent className="p-5 space-y-5">
                {/* Probabilities */}
                <div className="space-y-2.5">
                  {result.probabilities?.length >= 3 ? (
                    [
                      { label: "Unstable (Class 0)", p: result.probabilities[0], cls: "bg-red-500" },
                      { label: "Moderate (Class 1)", p: result.probabilities[1], cls: "bg-amber-500" },
                      { label: "Stable (Class 2)", p: result.probabilities[2], cls: "bg-emerald-500" },
                    ].map((row) => (
                      <div key={row.label} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span>{row.label}</span>
                          <span className="font-mono">{(row.p * 100).toFixed(1)}%</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className={`h-2 ${row.cls}`} style={{ width: `${row.p * 100}%` }} />
                        </div>
                      </div>
                    ))
                  ) : null}
                </div>

                {/* Live Surface-Grounded Grad-CAM Comparison */}
                {result.gradcam && (
                  <div className="pt-3 border-t space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                      <span>Surface-Grounded Grad-CAM Overlay (Zero Margin Bias)</span>
                      <span className="font-mono text-[11px] text-emerald-700">
                        Peak ({result.gradcam.tif_peak[0]}, {result.gradcam.tif_peak[1]}) • On Rock:{" "}
                        {result.gradcam.on_rock_surface ? "TRUE ✓" : "FALSE"}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-2 border rounded-lg bg-white text-center">
                        <img src={previewUrl} alt="Raw rock face" className="w-full h-44 object-contain" />
                        <div className="text-[11px] font-semibold text-slate-600 mt-1">Original Input Scan</div>
                      </div>
                      <div className="p-2 border border-blue-200 rounded-lg bg-white text-center shadow-sm">
                        <img
                          src={result.gradcam.tif_overlay_b64 || resolveAssetUrl(result.gradcam.tif_overlay_url)}
                          alt="Grad-CAM Overlay"
                          className="w-full h-44 object-contain"
                        />
                        <div className="text-[11px] font-bold text-blue-800 mt-1">Rock Surface Grad-CAM</div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card className="border border-dashed p-10 text-center text-slate-400 min-h-[380px] flex flex-col items-center justify-center">
              <ImageIcon className="h-12 w-12 text-slate-300 mb-3" />
              <div className="text-sm font-semibold text-slate-600">Select a specimen button or upload a rock scan</div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
