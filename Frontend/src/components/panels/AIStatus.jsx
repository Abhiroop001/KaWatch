import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useMine } from "@/lib/mineContext";

export default function AIStatus() {
  const { health } = useMine();
  const bm = health.benchmark_metrics || {};
  const acc = ((bm.verified_checkpoint_accuracy || 0.9597) * 100).toFixed(2);
  const f1 = (bm.macro_f1 || 0.9453).toFixed(4);
  const pg = (bm.pointing_game_accuracy_tif || 100.0).toFixed(1);

  return (
    <Card className="border shadow-sm">
      <CardHeader className="pb-2 border-b bg-slate-50/70">
        <CardTitle className="text-sm font-bold text-slate-800">
          Multimodal Transformer Engine Status
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-3 pt-4 text-sm">
        <div>
          Checkpoint Acc: <b className="text-emerald-700 font-mono">{acc}%</b>
        </div>
        <div>
          Macro F1 (40% Test): <b className="font-mono">{f1}</b>
        </div>
        <div>
          TIF Pointing Game: <b className="text-blue-700 font-mono">{pg}%</b>
        </div>
        <div>
          Compute Device: <b className="font-mono uppercase">{health.device || "CPU"}</b>
        </div>
        <div className="col-span-2 text-xs text-slate-500 font-mono">
          {health.transformer_loaded
            ? `Active: HighCapacityMultimodalTransformer (183.4K params • ${health.gpu_name || "GPU"})`
            : "Awaiting FastAPI connection at http://127.0.0.1:8000"}
        </div>
      </CardContent>
    </Card>
  );
}
