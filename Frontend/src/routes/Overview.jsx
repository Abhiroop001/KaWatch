import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Heatmap from "@/components/panels/Heatmap";
import StatusPanel from "@/components/panels/StatusPanel";
import AlertsPanel from "@/components/panels/AlertsPanel";
import Predictions from "@/components/panels/Predictions";
import KaWatchLogo from "@/components/common/KaWatchLogo";
import { trendData } from "@/lib/mock";
import { useMine } from "@/lib/mineContext";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  ComposedChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import {
  Activity,
  BellRing,
  MapPin,
  Brain,
  ScanEye,
  Layers,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ShieldCheck,
  Drill,
} from "lucide-react";

const SLIDES = [
  {
    title: "Proactive Slope Safety Depends on Multimodal Fusion",
    desc: "KaWatch fuses 3D PLY surface meshes, Swin-T heightmap tokens, polar shear diagrams, and cyclic slope metrics at 95.97% verified checkpoint accuracy across unseen rock joints.",
    cta: "Launch Multimodal AI",
    route: "/prediction",
    stat: "95.97% Verified Acc • +15.32% vs CNN",
  },
  {
    title: "Surface-Grounded Grad-CAM with Zero Margin Bias",
    desc: "ResNet-18 Layer-4 gradient attribution isolates true physical rock joint micro-asperities and shearing crests, hitting 100.0% TIF Pointing Game localization across 124 test samples.",
    cta: "Inspect Grad-CAM XAI",
    route: "/cnn",
    stat: "100.0% Rock Surface Pointing Game",
  },
  {
    title: "Interactive Millimeter-Scale 3D LiDAR Terrain",
    desc: "Stream binary & ASCII rock joint point clouds across Libo and Narvik pit sectors in real time to measure relief depth, roughness skewness, and overhanging fault scarps.",
    cta: "Open 3D Point Cloud",
    route: "/image",
    stat: "310 Digitized Joints • 18 Physical Specimens",
  },
  {
    title: "Ultra-Lean 0.50 MFLOPs Edge Inference Engine",
    desc: "Built with 183,363 parameters and 4 concurrent regularizers (MixUp, CutMix, Random Erase, Modality Dropout) for resilient pit-edge hazard warnings even under sensor dropout.",
    cta: "Inspect System Diagnostics",
    route: "/system",
    stat: "503.6K FLOPs • RTX 3050 CUDA Accelerated",
  },
];

const TELEMETRY_WAVE = [
  { t: "00h", risk: 22, drift: 14, bar: 18 },
  { t: "03h", risk: 28, drift: 19, bar: 24 },
  { t: "06h", risk: 24, drift: 17, bar: 31 },
  { t: "09h", risk: 36, drift: 26, bar: 42 },
  { t: "12h", risk: 41, drift: 31, bar: 28 },
  { t: "15h", risk: 38, drift: 34, bar: 35 },
  { t: "18h", risk: 52, drift: 42, bar: 49 },
  { t: "21h", risk: 64, drift: 48, bar: 58 },
  { t: "24h", risk: 74, drift: 59, bar: 66 },
];

export default function Overview() {
  const { activeMine, health } = useMine();
  const navigate = useNavigate();
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = SLIDES[slideIdx];

  return (
    <div className="space-y-5 pb-10">
      {/* 1. Industrial Mining Hero Banner (Reference Image 1 aesthetic) */}
      <section className="relative rounded-xl overflow-hidden shadow-md border border-slate-800 bg-[#08172e]">
        <img
          src="/images/hero-banner.jpg"
          alt="KaWatch mine slope instrumentation engineer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#061224]/95 via-[#0a1d3a]/80 to-[#08172e]/65" />

        {/* Architectural dashed white top hairline */}
        <div className="relative px-4 pt-3">
          <div className="border-t border-dashed border-white/35 pt-4 pb-6 px-3 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              {/* Cobalt rectangular quick-jump bar mirroring Ref Image 1 */}
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { label: "Multimodal AI", to: "/prediction", Icon: Brain },
                  { label: "Grad-CAM XAI", to: "/cnn", Icon: ScanEye },
                  { label: "3D LiDAR", to: "/image", Icon: Layers },
                  { label: "Worker Safety", to: "/workers", Icon: ShieldCheck },
                ].map((nav) => (
                  <button
                    key={nav.to}
                    onClick={() => navigate(nav.to)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#16428b] hover:bg-[#1d4ed8] text-white text-xs font-semibold tracking-wide rounded-sm shadow-sm transition-colors border border-sky-400/25"
                  >
                    <nav.Icon className="h-3.5 w-3.5 text-sky-300" />
                    {nav.label}
                  </button>
                ))}
              </div>

              <div className="pt-1 flex items-center gap-4 sm:gap-5">
                <KaWatchLogo
                  variant="full"
                  className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl ring-1 ring-sky-400/35 shadow-2xl shrink-0 bg-[#0b111a]"
                />
                <div>
                  <h2 className="text-2xl sm:text-4xl font-extrabold tracking-[0.2em] text-white uppercase drop-shadow">
                    KAWATCH SENTINEL
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-sm sm:text-base font-medium tracking-[0.22em] text-slate-100 lowercase">
                    <span>predictive</span>
                    <span className="text-[10px] text-amber-400">▲</span>
                    <span>safe</span>
                    <span className="text-[10px] text-amber-400">▲</span>
                    <span>real-time</span>
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                Active Sector: <b className="text-white">{activeMine.name}</b> ({activeMine.region}) —{" "}
                {activeMine.specimens}. Fusing 3D rock joint point clouds, heightmap scans, polar shear plots, and slope telemetry.
              </p>
            </div>

            {/* Live Benchmark Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 shrink-0">
              {[
                { label: "Transformer Acc", val: "95.97%", tone: "text-emerald-300" },
                { label: "Pointing Game", val: "100.0%", tone: "text-sky-300" },
                { label: "Micro ROC-AUC", val: "0.9946", tone: "text-amber-300" },
                { label: "Compute Load", val: "0.50 MFLOPs", tone: "text-white" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-[#08172e]/85 backdrop-blur border border-sky-400/25 rounded-lg px-3.5 py-2.5 min-w-[138px]"
                >
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                    {stat.label}
                  </div>
                  <div className={`text-lg font-extrabold font-mono mt-0.5 ${stat.tone}`}>
                    {stat.val}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Signature Diagonal Split Telemetry Carousel (Reference Image 2 aesthetic) */}
      <section className="relative rounded-xl overflow-hidden shadow-md border border-slate-800 bg-[#061529] min-h-[260px]">
        {/* Exposed Luminous Recharts Telemetry Graphics on Right */}
        <div className="absolute inset-y-0 right-0 w-full md:w-[62%] opacity-90 pointer-events-none">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={TELEMETRY_WAVE} margin={{ top: 20, right: 24, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(56, 189, 248, 0.14)" />
              <XAxis dataKey="t" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} hide />
              <Bar dataKey="bar" fill="rgba(186, 230, 253, 0.28)" radius={[3, 3, 0, 0]} barSize={16} />
              <Line
                type="monotone"
                dataKey="risk"
                stroke="#38bdf8"
                strokeWidth={3}
                dot={{ r: 3.5, fill: "#e0f2fe", stroke: "#38bdf8", strokeWidth: 2 }}
              />
              <Line
                type="monotone"
                dataKey="drift"
                stroke="#facc15"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "#fef08a" }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Diagonal Translucent Cobalt Overlay Panel */}
        <div className="relative z-10 w-full md:w-[74%] bg-gradient-to-br from-[#1b5a9e]/95 via-[#13427a]/95 to-[#0b274d]/92 clip-diagonal-panel px-8 sm:px-12 py-8 min-h-[260px] flex flex-col justify-between text-white">
          <div className="max-w-lg space-y-3">
            <Badge className="bg-white/15 hover:bg-white/20 text-sky-100 border border-white/20 text-[10px] font-mono uppercase tracking-wider">
              {currentSlide.stat}
            </Badge>
            <h3 className="font-serif text-2xl sm:text-[26px] font-bold leading-snug text-white">
              {currentSlide.title}
            </h3>
            <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed max-w-md">
              {currentSlide.desc}
            </p>
            <div className="pt-1">
              <button
                onClick={() => navigate(currentSlide.route)}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-white hover:text-amber-300 transition-colors"
              >
                <span>{currentSlide.cta}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Carousel Prev / Next Arrows */}
        <button
          onClick={() => setSlideIdx((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
          aria-label="Previous slide"
          className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 p-1.5 rounded-full bg-black/25 hover:bg-black/50 text-white transition"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={() => setSlideIdx((prev) => (prev + 1) % SLIDES.length)}
          aria-label="Next slide"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 p-1.5 rounded-full bg-black/25 hover:bg-black/50 text-white transition"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Pagination Dots */}
        <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setSlideIdx(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-2.5 w-2.5 rounded-full transition-all border border-white ${
                idx === slideIdx ? "bg-white scale-110" : "bg-transparent hover:bg-white/40"
              }`}
            />
          ))}
        </div>
      </section>

      {/* 3. Field Operations & Emergency Command Strip */}
      <div className="grid grid-cols-12 gap-4">
        <Card className="col-span-12 lg:col-span-4 border shadow-sm overflow-hidden relative min-h-[190px]">
          <img
            src="/images/pit-drill-ops.jpg"
            alt="Surface rock bench geotechnical drilling operations"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08172e]/95 via-[#08172e]/45 to-transparent" />
          <div className="relative z-10 h-full p-4 flex flex-col justify-between text-white">
            <div className="flex items-center justify-between">
              <Badge className="bg-[#1d4ed8] text-white border-none text-[10px]">
                <Drill className="h-3 w-3 mr-1" /> Bench Field Ops
              </Badge>
              <span className="text-[10px] font-mono bg-black/45 px-2 py-0.5 rounded text-emerald-300">
                {health.online ? `API: ${health.device.toUpperCase()}` : "LOCAL"}
              </span>
            </div>
            <div>
              <h4 className="font-bold text-base leading-tight">
                Fractured Bench &amp; Blast-Hole Monitoring
              </h4>
              <p className="text-[11px] text-slate-200 mt-1">
                Synchronized Libo &amp; Narvik joint survey specimens connected to live AI inference.
              </p>
              <Button
                size="sm"
                onClick={() => navigate("/prediction")}
                className="mt-2.5 h-7 text-xs bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold"
              >
                Inspect Specimen Scans
              </Button>
            </div>
          </div>
        </Card>

        <div className="col-span-12 lg:col-span-5">
          <AlertsPanel />
        </div>
        <div className="col-span-12 lg:col-span-3">
          <StatusPanel />
        </div>
      </div>

      {/* 4. Middle Row: Live Slope Angle Trend & AI Predictions */}
      <div className="grid grid-cols-12 gap-4">
        <Card className="col-span-12 lg:col-span-8 border shadow-sm">
          <CardHeader className="pb-2 border-b bg-slate-50/70 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Activity className="h-4 w-4 text-blue-700" /> Real-time Slope Face Angle Drift (24h Trend)
            </CardTitle>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded">
              Mean Dip: {activeMine.meanAngle} ({activeMine.riskLevel})
            </span>
          </CardHeader>
          <CardContent className="h-72 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 10, right: 24, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="t" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} unit="°" />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="val"
                  name="Slope Face Drift"
                  stroke="#1d4ed8"
                  strokeWidth={2.8}
                  dot={{ r: 4, fill: "#1d4ed8" }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="col-span-12 lg:col-span-4">
          <Predictions className="h-full" />
        </div>
      </div>

      {/* 5. Bottom Row: Spatial GIS Risk Map & Recent Geotechnical Events */}
      <div className="grid grid-cols-12 gap-4">
        <Card className="col-span-12 lg:col-span-8 border shadow-sm overflow-hidden">
          <CardHeader className="pb-2 border-b bg-slate-50/70 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-blue-700" /> Spatial Mine Risk Heatmap ({activeMine.name})
            </CardTitle>
            <span className="text-xs text-slate-500 font-medium">Live Multi-Sensor GIS Interpolation</span>
          </CardHeader>
          <CardContent className="p-3">
            <Heatmap points={activeMine.points} center={activeMine.center} />
          </CardContent>
        </Card>

        <Card className="col-span-12 lg:col-span-4 border shadow-sm">
          <CardHeader className="pb-2 border-b bg-slate-50/70 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <BellRing className="h-4 w-4 text-amber-500" /> Recent Geotechnical Events
            </CardTitle>
            <span className="text-[11px] text-slate-400 font-mono">Past 12h</span>
          </CardHeader>
          <CardContent className="pt-3 space-y-2.5 text-xs">
            {[
              { msg: "Highwall asperity shear anomaly (Libo-13-4-1)", time: "10 mins ago", level: "bg-red-500" },
              { msg: "Rainfall threshold warning (18.4 mm/h)", time: "32 mins ago", level: "bg-amber-500" },
              { msg: "Pore pressure node SNS-1004 elevation spike", time: "1 hour ago", level: "bg-amber-500" },
              { msg: "3D PLY LiDAR joint scan synchronized", time: "2 hours ago", level: "bg-blue-600" },
              { msg: "Multimodal Transformer weights verified (<1e-6)", time: "4 hours ago", level: "bg-emerald-500" },
            ].map((m, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-2.5 rounded-lg border bg-white hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-2 flex-1 min-w-0 mr-2">
                  <span className={`h-2 w-2 rounded-full shrink-0 ${m.level}`} />
                  <span className="text-slate-700 truncate font-medium">{m.msg}</span>
                </div>
                <div className="text-[10px] text-slate-400 font-mono shrink-0">{m.time}</div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
