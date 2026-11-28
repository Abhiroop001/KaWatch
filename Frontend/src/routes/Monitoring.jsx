import SensorGrid from "@/components/panels/SensorGrid";
import AIStatus from "@/components/panels/AIStatus";
import Environment from "@/components/panels/Environment";
import WeatherForecastPanel from "@/components/panels/WeatherForecastPanel";
import { sensorRows } from "@/lib/mock";
import { useMine } from "@/lib/mineContext";
import { Activity } from "lucide-react";

export default function Monitoring() {
  const { activeMine } = useMine();
  return (
    <div className="space-y-4 pb-8">
      <div className="bg-[#08172e] text-white rounded-xl p-5 border border-slate-800 shadow-sm flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sky-300 text-xs font-bold uppercase tracking-wider mb-1">
            <Activity className="h-4 w-4" /> Real-time Telemetry Mesh
          </div>
          <h1 className="text-xl font-extrabold">{activeMine.name} — Live Sensor Stream</h1>
        </div>
        <span className="text-xs font-mono bg-[#16428b] px-3 py-1 rounded border border-sky-400/25">
          Nodes: {activeMine.activeSensors}
        </span>
      </div>

      <WeatherForecastPanel />

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 lg:col-span-6"><AIStatus /></div>
        <div className="col-span-12 lg:col-span-6"><Environment /></div>
        <div className="col-span-12"><SensorGrid rows={sensorRows} /></div>
      </div>
    </div>
  );
}
