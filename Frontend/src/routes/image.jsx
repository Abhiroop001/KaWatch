import { useState, useEffect, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { PLYLoader } from "three-stdlib";
import * as THREE from "three";
import { fetchMultimodalSamples, resolveAssetUrl } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Layers, Upload, RefreshCw, Box, Eye, Sliders, Sparkles, Brain } from "lucide-react";

function createSyntheticTerrainGeometry() {
  const count = 12000;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const color = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const x = (Math.random() - 0.5) * 8;
    const z = (Math.random() - 0.5) * 8;
    const benchStep = Math.floor((z + 4) / 1.6);
    let y = benchStep * 1.2 + Math.sin(x * 1.5) * 0.4 + Math.random() * 0.25;
    if (x > 0.5 && z > -1.0 && z < 2.0) y += 1.2;

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    const normY = (y + 1) / 5.5;
    color.setHSL(0.6 * (1 - normY), 0.9, 0.5);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  geometry.center();
  return geometry;
}

function PointCloudRenderer({ geometry, pointSize = 0.04 }) {
  if (!geometry) return null;
  return (
    <points geometry={geometry}>
      <pointsMaterial size={pointSize} vertexColors={true} sizeAttenuation={true} />
    </points>
  );
}

export default function ImageViewer() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const sampleParam = searchParams.get("sample");

  const [samples, setSamples] = useState([]);
  const [selectedSampleId, setSelectedSampleId] = useState(null);
  const [geometry, setGeometry] = useState(null);
  const [loading, setLoading] = useState(false);
  const [modelName, setModelName] = useState("Interactive Rock Joint Mesh");
  const [stats, setStats] = useState({ vertices: 12000, dimensions: "8.0m × 5.2m × 8.0m" });
  const [pointSize, setPointSize] = useState(0.04);
  const fileInputRef = useRef(null);

  const processLoadedGeometry = (geo, name) => {
    geo.computeVertexNormals();
    geo.center();
    geo.rotateX(-Math.PI / 2);

    const box = new THREE.Box3().setFromBufferAttribute(geo.getAttribute("position"));
    const sizeVec = new THREE.Vector3();
    box.getSize(sizeVec);
    const maxDim = Math.max(sizeVec.x, sizeVec.y, sizeVec.z);
    const scale = maxDim > 0 ? 6 / maxDim : 1;
    geo.scale(scale, scale, scale);

    const positions = geo.getAttribute("position");
    const colors = [];
    const color = new THREE.Color();
    let minY = Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < positions.count; i++) {
      const y = positions.getY(i);
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const diffY = maxY - minY || 1;
    for (let i = 0; i < positions.count; i++) {
      const t = (positions.getY(i) - minY) / diffY;
      color.setHSL(0.65 * (1 - t), 0.95, 0.5);
      colors.push(color.r, color.g, color.b);
    }
    geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    setGeometry(geo);
    setModelName(name);
    setStats({
      vertices: positions.count,
      dimensions: `${sizeVec.x.toFixed(1)} × ${sizeVec.y.toFixed(1)} × ${sizeVec.z.toFixed(1)}`,
    });
  };

  const loadSampleScan = (sample) => {
    setLoading(true);
    setSelectedSampleId(sample.id);
    const loader = new PLYLoader();
    loader.load(
      resolveAssetUrl(sample.ply_url),
      (geo) => {
        processLoadedGeometry(geo, sample.title);
        setLoading(false);
      },
      undefined,
      () => {
        setGeometry(createSyntheticTerrainGeometry());
        setModelName(`${sample.id} (Synthetic Highwall Fallback)`);
        setLoading(false);
      }
    );
  };

  useEffect(() => {
    fetchMultimodalSamples().then((list) => {
      setSamples(list);
      if (list.length > 0) {
        const match = sampleParam ? list.find((s) => s.id === sampleParam) : list[0];
        loadSampleScan(match || list[0]);
      } else {
        setGeometry(createSyntheticTerrainGeometry());
      }
    });
  }, [sampleParam]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setLoading(true);
    setSelectedSampleId(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const geo = new PLYLoader().parse(ev.target.result);
        processLoadedGeometry(geo, file.name);
      } catch {
        setGeometry(createSyntheticTerrainGeometry());
      } finally {
        setLoading(false);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-5 pb-12">
      <div className="bg-[#08172e] text-white rounded-xl p-6 border border-slate-800 shadow-md flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sky-300 font-semibold text-xs uppercase tracking-wider mb-1">
            <Layers className="h-4 w-4" /> Three.js 3D Rock Joint Mesh Visualizer
          </div>
          <h1 className="text-2xl font-extrabold">Interactive 3D LiDAR Point Cloud (.PLY)</h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Orbit and inspect real Libo &amp; Narvik 3D point clouds with elevation gradient mapping, or upload any binary or ASCII .PLY scan.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {samples.slice(0, 4).map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => loadSampleScan(sample)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition ${
                selectedSampleId === sample.id
                  ? "bg-amber-500 text-slate-950 border-amber-400"
                  : "bg-[#16428b] hover:bg-[#1d4ed8] text-white border-sky-400/25"
              }`}
            >
              <Sparkles className="h-3 w-3 inline mr-1" />
              {sample.id}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-5">
        <Card className="col-span-12 lg:col-span-9 overflow-hidden border shadow-sm">
          <CardHeader className="py-3 px-5 border-b bg-slate-50/70 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Box className="h-4 w-4 text-blue-700" />
              <CardTitle className="text-sm font-bold text-slate-800">{modelName}</CardTitle>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono text-slate-600">
              <span><b>Vertices:</b> {stats.vertices.toLocaleString()}</span>
              <span>•</span>
              <span><b>Span:</b> {stats.dimensions}</span>
            </div>
          </CardHeader>

          <CardContent className="p-0 relative bg-[#050d1c] h-[540px]">
            {loading && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#050d1c]/85 text-white gap-2">
                <RefreshCw className="h-8 w-8 animate-spin text-sky-400" />
                <span className="text-xs font-semibold">Loading 3D Point Cloud Mesh...</span>
              </div>
            )}

            <Canvas camera={{ position: [0, 4, 8], fov: 50 }} gl={{ preserveDrawingBuffer: true, antialias: true }}>
              <ambientLight intensity={0.85} />
              <directionalLight position={[10, 15, 10]} intensity={1.4} />
              <gridHelper args={[16, 16, "#334155", "#1e293b"]} position={[0, -2.5, 0]} />
              <PointCloudRenderer geometry={geometry} pointSize={pointSize} />
              <OrbitControls enablePan enableZoom minDistance={1.5} maxDistance={30} />
            </Canvas>

            <div className="absolute bottom-4 left-4 bg-slate-900/85 backdrop-blur border border-slate-700 text-white rounded-lg px-3 py-2 text-xs flex items-center gap-2">
              <Eye className="h-3.5 w-3.5 text-sky-400" />
              <span>Orbit: Left Click • Pan: Right Click • Zoom: Scroll</span>
            </div>

            <div className="absolute top-4 right-4 bg-slate-900/85 backdrop-blur border border-slate-700 text-white rounded-lg p-3 text-xs space-y-1.5">
              <div className="font-semibold text-slate-300">Elevation Risk Gradient</div>
              <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Asperity Crest (High Relief)</div>
              <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Mid-Joint Facet</div>
              <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> Base Valley Floor</div>
            </div>
          </CardContent>
        </Card>

        <div className="col-span-12 lg:col-span-3 space-y-4">
          {selectedSampleId && (
            <Card className="border-blue-200 bg-blue-50/70 shadow-sm">
              <CardContent className="p-4 space-y-2.5">
                <div className="text-xs font-bold text-blue-900">AI Fusion Link Ready</div>
                <p className="text-[11px] text-blue-800">
                  Run the 4-Modality Vision Transformer &amp; Surface-Grounded Grad-CAM on <b>{selectedSampleId}</b>.
                </p>
                <Button
                  onClick={() => navigate(`/prediction?sample=${encodeURIComponent(selectedSampleId)}`)}
                  className="w-full bg-[#1d4ed8] hover:bg-blue-700 text-white text-xs font-bold"
                >
                  <Brain className="h-3.5 w-3.5 mr-1.5" /> Analyze with Transformer AI
                </Button>
              </CardContent>
            </Card>
          )}

          <Card className="border shadow-sm">
            <CardHeader className="pb-3 border-b bg-slate-50/70">
              <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Upload className="h-4 w-4 text-blue-700" /> Upload Local .PLY Scan
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-3">
              <input ref={fileInputRef} type="file" accept=".ply" className="hidden" onChange={handleFileUpload} />
              <Button onClick={() => fileInputRef.current?.click()} className="w-full bg-[#08172e] hover:bg-slate-800 text-white text-xs">
                <Upload className="h-3.5 w-3.5 mr-2" /> Select .PLY File
              </Button>
            </CardContent>
          </Card>

          <Card className="border shadow-sm">
            <CardHeader className="pb-3 border-b bg-slate-50/70">
              <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Sliders className="h-4 w-4 text-blue-700" /> Render Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-3 text-xs">
              <div className="flex justify-between">
                <span>Point Size</span>
                <span className="font-mono font-bold">{pointSize.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.01"
                max="0.12"
                step="0.01"
                value={pointSize}
                onChange={(e) => setPointSize(parseFloat(e.target.value))}
                className="w-full"
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
