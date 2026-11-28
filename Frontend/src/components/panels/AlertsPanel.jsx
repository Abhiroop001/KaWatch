import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Siren } from "lucide-react";

const AlertCard = ({ severity = "high", count = 0, label = "" }) => {
  const map = {
    critical: "border-red-200 text-red-700 bg-red-50",
    high: "border-orange-200 text-orange-700 bg-orange-50",
    medium: "border-amber-200 text-amber-700 bg-amber-50",
  };
  const dotMap = {
    critical: "bg-red-600",
    high: "bg-orange-500",
    medium: "bg-amber-400",
  };

  return (
    <div className={`flex items-center justify-between p-3.5 rounded-xl border ${map[severity]}`}>
      <div className="flex items-center gap-2.5">
        <span className={`h-3 w-3 rounded-full ${dotMap[severity]} animate-pulse`} />
        <div>
          <span className="capitalize font-bold text-xs">{severity} Triggers</span>
          <div className="text-[11px] opacity-80">{label}</div>
        </div>
      </div>
      <b className="text-lg font-bold font-mono">{count}</b>
    </div>
  );
};

export default function AlertsPanel() {
  const [activeNotification, setActiveNotification] = useState(null);

  const triggerAction = (actionName, desc) => {
    setActiveNotification({ name: actionName, desc });
    setTimeout(() => setActiveNotification(null), 4000);
  };

  return (
    <Card className="border shadow-sm overflow-hidden relative h-full bg-white flex flex-col justify-between">
      {activeNotification && (
        <div className="bg-emerald-600 text-white px-4 py-2 text-xs flex items-center justify-between animate-in slide-in-from-top duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            <span>
              <b>{activeNotification.name}:</b> {activeNotification.desc}
            </span>
          </div>
          <button onClick={() => setActiveNotification(null)} className="text-white hover:text-emerald-200">
            ✕
          </button>
        </div>
      )}

      <CardHeader className="py-3 px-4 border-b bg-slate-50/80 space-y-2.5">
        <div className="flex items-center gap-2">
          <Siren className="h-4 w-4 text-red-600 shrink-0" />
          <CardTitle className="text-sm font-bold text-slate-800 truncate">
            Mine Emergency Response &amp; Safety Center
          </CardTitle>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="destructive"
            onClick={() => triggerAction("Evacuate Sector", "Siren activated for toe hazard zone.")}
            className="h-7 px-2.5 text-xs font-semibold"
          >
            Evacuate Zone
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => triggerAction("Pause Operations", "Haul truck standby orders dispatched.")}
            className="h-7 px-2.5 text-xs font-medium"
          >
            Pause Operations
          </Button>
          <Button
            size="sm"
            onClick={() => triggerAction("Emergency Hotline", "Alert broadcast sent to Mine Safety HQ.")}
            className="h-7 px-2.5 text-xs bg-[#1d4ed8] hover:bg-blue-700 text-white font-medium"
          >
            Contact Emergency
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <AlertCard severity="critical" count={2} label="Displacement > 15mm/d" />
        <AlertCard severity="high" count={5} label="Rainfall & Piezometer" />
        <AlertCard severity="medium" count={9} label="Vibration & Acoustic" />
      </CardContent>
    </Card>
  );
}
