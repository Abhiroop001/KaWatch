import { NavLink } from "react-router-dom";
import {
  Map,
  Activity,
  TriangleAlert,
  FileChartColumnIncreasing,
  Cpu,
  Users,
  Brain,
  Layers,
  ScanEye,
} from "lucide-react";
import { useMine } from "@/lib/mineContext";
import KaWatchLogo from "@/components/common/KaWatchLogo";

const navItem = (to, Icon, label, tag = null) => (
  <NavLink
    key={to}
    to={to}
    className={({ isActive }) =>
      `flex items-center justify-between gap-2 px-3.5 py-2.5 mx-3 my-1 text-xs font-semibold tracking-wide transition-all rounded-sm ${
        isActive
          ? "bg-[#1d4ed8] text-white shadow-md shadow-blue-950/50 border-l-4 border-amber-400"
          : "text-slate-300 hover:bg-[#163d82]/60 hover:text-white border-l-4 border-transparent"
      }`
    }
  >
    <span className="flex items-center gap-2.5 min-w-0">
      <Icon className="h-4 w-4 shrink-0 text-sky-300" />
      <span className="truncate">{label}</span>
    </span>
    {tag && (
      <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-blue-950/80 text-sky-200 border border-sky-400/20">
        {tag}
      </span>
    )}
  </NavLink>
);

export default function Sidebar() {
  const { health } = useMine();
  const isGpu = health.online && health.device === "cuda";

  return (
    <aside className="h-full bg-[#08172e] text-white border-r border-slate-800 flex flex-col justify-between select-none">
      <div className="overflow-y-auto">
        {/* Top architectural dashed hairline accent */}
        <div className="pt-2 px-3">
          <div className="border-t border-dashed border-sky-300/25 pt-3 pb-3 px-2 flex items-center gap-3">
            <KaWatchLogo
              variant="mark"
              className="h-12 w-12 shrink-0 rounded-xl ring-1 ring-sky-400/35 shadow-lg bg-[#0b111a]"
            />
            <div>
              <div className="font-extrabold tracking-wider text-base text-white leading-tight">
                KAWATCH
              </div>
              <div className="text-[10px] font-mono text-sky-300 tracking-wider uppercase">
                Slope Safety OS
              </div>
            </div>
          </div>
        </div>

        <div className="mx-4 border-t border-slate-700/70" />

        {/* Navigation Sections */}
        <nav className="mt-3 pb-4">
          <div className="px-5 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Command &amp; Telemetry
          </div>
          {navItem("/overview", Map, "Overview Dashboard")}
          {navItem("/monitoring", Activity, "Real-time Telemetry")}
          {navItem("/risk", FileChartColumnIncreasing, "Risk Matrix")}
          {navItem("/workers", Users, "Worker Safety Tracker")}

          <div className="px-5 pt-4 pb-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Multimodal AI Engine
          </div>
          {navItem("/prediction", Brain, "Multimodal Transformer", "96%")}
          {navItem("/cnn", ScanEye, "Grad-CAM Vision XAI", "100%")}
          {navItem("/image", Layers, "3D LiDAR Point Cloud", "PLY")}

          <div className="px-5 pt-4 pb-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Operations
          </div>
          {navItem("/alerts", TriangleAlert, "Alert Center")}
          {navItem("/system", Cpu, "System Health")}
        </nav>
      </div>

      {/* Connected Hardware & Checkpoint Status */}
      <div className="p-4 border-t border-slate-800 bg-[#051022]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                health.online ? "bg-emerald-400 animate-pulse" : "bg-amber-400"
              }`}
            />
            <span className="text-xs font-semibold text-slate-200">
              {health.online ? "AI Engine Online" : "Offline Demo Mode"}
            </span>
          </div>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#163d82] text-sky-200">
            {isGpu ? "CUDA" : health.online ? "CPU" : "SIM"}
          </span>
        </div>
        <div className="mt-1.5 text-[10px] font-mono text-slate-400 truncate">
          {health.transformer_loaded
            ? "Swin-T + Transformer • 0.50 MFLOPs"
            : "Start Backend/run.py for GPU inference"}
        </div>
      </div>
    </aside>
  );
}
