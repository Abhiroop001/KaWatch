import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { trendData } from "@/lib/mock";
import Predictions from "@/components/panels/Predictions";
import { useMine } from "@/lib/mineContext";

export default function RiskAssessment() {
  const { activeMine } = useMine();
  return (
    <div className="grid grid-cols-12 gap-4 pb-8">
      <Card className="col-span-12 lg:col-span-8 border shadow-sm">
        <CardHeader className="border-b bg-slate-50/70">
          <CardTitle className="text-sm font-bold text-slate-800">
            Risk Probability Trajectory ({activeMine.name} — 24h Window)
          </CardTitle>
        </CardHeader>
        <CardContent className="h-96 pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 24, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="riskFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="t" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} unit="%" />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="val"
                name="Instability Index (%)"
                stroke="#1d4ed8"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#riskFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="col-span-12 lg:col-span-4">
        <Predictions className="h-full" />
      </div>

      <Card className="col-span-12 border shadow-sm">
        <CardHeader className="border-b bg-slate-50/70">
          <CardTitle className="text-sm font-bold text-slate-800">Geotechnical Mitigation Recommendations</CardTitle>
        </CardHeader>
        <CardContent className="pt-4 space-y-2 text-xs sm:text-sm text-slate-700">
          <div>• Maintain 5-minute radar scan cadence on high-relief overhang crest (<b>{activeMine.points[0]?.id}</b>)</div>
          <div>• Capture updated drone photogrammetry &amp; .PLY scan whenever rainfall exceeds 20 mm/hr</div>
          <div>• Inspect slope drainage benches near shear contact zones flagged by Surface-Grounded Grad-CAM</div>
        </CardContent>
      </Card>
    </div>
  );
}
