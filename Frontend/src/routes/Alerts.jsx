import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useMine } from "@/lib/mineContext";
import {
  TriangleAlert,
  BellRing,
  CheckCircle2,
  Sliders,
  Smartphone,
  Mail,
  Volume2,
  ShieldCheck,
} from "lucide-react";

export default function Alerts() {
  const { activeMine, weather } = useMine();
  const [saved, setSaved] = useState(false);
  const [channels, setChannels] = useState({
    sms: true,
    email: true,
    siren: true,
    push: false,
  });

  const [thresholds, setThresholds] = useState({
    displacement: "12.5",
    rainfall: "25.0",
    vibration: "4.8",
    porePressure: "180.0",
  });

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3500);
  };

  const alertHistory = [
    { type: "Critical", zone: `${activeMine.shortName} — ${activeMine.points?.[0]?.zone || "Highwall Crest"}`, detail: "Highwall displacement 16.2 mm/day exceeded critical threshold", time: "12 mins ago", color: "bg-red-100 text-red-700 border-red-200" },
    { type: "Warning", zone: `${activeMine.shortName} — ${activeMine.points?.[1]?.zone || "Haul Ramp"}`, detail: `Rainfall intensity (${weather?.current ? `${weather.current.precipitationMm.toFixed(1)} mm` : activeMine.rainfall}/hr) flagged by meteorological station`, time: "45 mins ago", color: "bg-amber-100 text-amber-700 border-amber-200" },
    { type: "Warning", zone: `${activeMine.shortName} — ${activeMine.points?.[2]?.zone || "Catch Berm"}`, detail: "Piezometer pore water pressure exceeded 185 kPa", time: "1 hour ago", color: "bg-amber-100 text-amber-700 border-amber-200" },
    { type: "Advisory", zone: `${activeMine.operator}`, detail: `Slope dip baseline calibrated around ${activeMine.meanAngle}`, time: "3 hours ago", color: "bg-blue-100 text-blue-700 border-blue-200" },
    { type: "System", zone: `Sensor Grid (${activeMine.activeSensors})`, detail: "Automated baseline calibration cycle complete across active pit nodes", time: "6 hours ago", color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  ];

  return (
    <div className="space-y-6 pb-12 max-w-6xl mx-auto">
      {/* Header Banner */}
      <div className="bg-white rounded-xl p-6 border shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-800 font-semibold text-sm mb-1">
            <BellRing className="h-4 w-4" /> Multi-Channel Dispatch & Trigger Rules
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            Emergency Alert & Safety Threshold Configuration
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Configure automated alarm thresholds, physical siren interlocks, and SMS/Radio broadcast rules.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Alert Configuration */}
        <Card className="col-span-12 lg:col-span-6 border shadow-sm">
          <CardHeader className="pb-3 border-b bg-gray-50/50">
            <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
              <Sliders className="h-4 w-4 text-blue-600" /> Dispatch Channels & Thresholds
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-5">
            <form onSubmit={handleSave} className="space-y-5">
              {/* Notification Channels */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Notification Broadcast Channels
                </h4>
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between p-2.5 rounded-lg border bg-gray-50/50">
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                      <Smartphone className="h-4 w-4 text-blue-600" />
                      <span>SMS & Mine Radio Broadcast</span>
                    </div>
                    <Switch
                      checked={channels.sms}
                      onCheckedChange={(v) => setChannels({ ...channels, sms: v })}
                    />
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-lg border bg-gray-50/50">
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                      <Mail className="h-4 w-4 text-blue-600" />
                      <span>Email Incident Reports (HQ & DGMS)</span>
                    </div>
                    <Switch
                      checked={channels.email}
                      onCheckedChange={(v) => setChannels({ ...channels, email: v })}
                    />
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-lg border bg-gray-50/50">
                    <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                      <Volume2 className="h-4 w-4 text-red-600" />
                      <span>On-Site Acoustic Siren Interlock</span>
                    </div>
                    <Switch
                      checked={channels.siren}
                      onCheckedChange={(v) => setChannels({ ...channels, siren: v })}
                    />
                  </div>
                </div>
              </div>

              {/* Thresholds */}
              <div className="space-y-3 pt-2 border-t">
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Automatic Trigger Setpoints
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-700">
                      Displacement (mm/day)
                    </label>
                    <Input
                      value={thresholds.displacement}
                      onChange={(e) => setThresholds({ ...thresholds, displacement: e.target.value })}
                      className="text-xs font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-700">
                      Rainfall Rate (mm/hr)
                    </label>
                    <Input
                      value={thresholds.rainfall}
                      onChange={(e) => setThresholds({ ...thresholds, rainfall: e.target.value })}
                      className="text-xs font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-700">
                      Peak Particle Velocity (mm/s)
                    </label>
                    <Input
                      value={thresholds.vibration}
                      onChange={(e) => setThresholds({ ...thresholds, vibration: e.target.value })}
                      className="text-xs font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-gray-700">
                      Pore Pressure (kPa)
                    </label>
                    <Input
                      value={thresholds.porePressure}
                      onChange={(e) => setThresholds({ ...thresholds, porePressure: e.target.value })}
                      className="text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-medium">
                  Save Alert Configuration
                </Button>
                {saved && (
                  <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4" /> Configuration saved & synced!
                  </span>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Alert History */}
        <Card className="col-span-12 lg:col-span-6 border shadow-sm">
          <CardHeader className="pb-3 border-b bg-gray-50/50 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
              <TriangleAlert className="h-4 w-4 text-amber-500" /> Real-time Alert Audit Log
            </CardTitle>
            <span className="text-xs text-gray-400 font-mono">Live Stream</span>
          </CardHeader>
          <CardContent className="pt-4 space-y-3">
            {alertHistory.map((item, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl border bg-white hover:bg-gray-50/80 transition-colors space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${item.color}`}>
                    {item.type}
                  </span>
                  <span className="text-[11px] text-gray-400">{item.time}</span>
                </div>
                <div className="font-semibold text-xs text-gray-800">{item.zone}</div>
                <p className="text-xs text-gray-600 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
