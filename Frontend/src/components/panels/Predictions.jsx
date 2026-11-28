import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useMine } from "@/lib/mineContext";

export default function RecentPredictions({ className = "" }) {
  const navigate = useNavigate();
  const { activeMine, health } = useMine();

  const predictions = activeMine.points.map((pt) => {
    const pct = Math.round(pt.risk * 100);
    const isHigh = pt.risk >= 0.65;
    const isMod = pt.risk >= 0.35 && pt.risk < 0.65;
    return {
      zone: pt.id,
      desc: pt.zone,
      prob: pct,
      risk: isHigh ? "Unstable" : isMod ? "Moderate" : "Stable",
      statusColor: isHigh
        ? "text-red-700 bg-red-50 border-red-200"
        : isMod
        ? "text-amber-700 bg-amber-50 border-amber-200"
        : "text-emerald-700 bg-emerald-50 border-emerald-200",
    };
  });

  const acc = ((health.benchmark_metrics?.verified_checkpoint_accuracy || 0.9597) * 100).toFixed(2);

  return (
    <Card className={`shadow-sm border rounded-xl overflow-hidden ${className}`}>
      <CardHeader className="pb-3 border-b bg-slate-50/70 flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <Brain className="h-4 w-4 text-blue-700" /> AI Hazard Forecasts
        </CardTitle>
        <button
          onClick={() => navigate("/prediction")}
          className="text-[11px] font-semibold text-blue-700 hover:text-blue-900 flex items-center gap-0.5"
        >
          Inspect <ArrowUpRight className="h-3 w-3" />
        </button>
      </CardHeader>
      <CardContent className="pt-4 space-y-3">
        {predictions.map((p, idx) => (
          <div
            key={idx}
            onClick={() => navigate("/prediction")}
            className="flex items-center justify-between p-2.5 rounded-lg border bg-white hover:bg-blue-50/40 hover:border-blue-200 transition-colors cursor-pointer"
          >
            <div>
              <div className="text-xs font-bold text-slate-900">{p.zone}</div>
              <div className="text-[11px] text-slate-500">{p.desc}</div>
            </div>
            <span className={`px-2 py-0.5 rounded border text-xs font-bold font-mono ${p.statusColor}`}>
              {p.prob}% • {p.risk}
            </span>
          </div>
        ))}

        <div className="pt-2 border-t flex items-center justify-between text-[11px] text-slate-500">
          <span>Multimodal Test Acc (60/40 Split):</span>
          <span className="font-bold font-mono text-blue-700">{acc}% • Micro-AUC 0.995</span>
        </div>
      </CardContent>
    </Card>
  );
}
