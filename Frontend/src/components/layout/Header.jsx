import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useMine } from "@/lib/mineContext";
import { ChevronDown, Bell, Settings, Activity, ShieldAlert, CheckCircle2, Cpu } from "lucide-react";

export default function Header() {
  const { activeMine, mines, setMineId, health } = useMine();
  const navigate = useNavigate();
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [emergencySent, setEmergencySent] = useState(false);

  const handleDispatchEmergency = () => {
    setEmergencySent(true);
    setTimeout(() => {
      setEmergencySent(false);
      setEmergencyOpen(false);
    }, 1800);
  };

  return (
    <header className="h-[70px] bg-white border-b border-slate-200 flex items-center justify-between px-5 shadow-sm">
      <div className="flex items-center gap-3 min-w-0">
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#08172e] text-white text-[11px] font-mono font-semibold tracking-wider">
          <Cpu className="h-3.5 w-3.5 text-sky-400" />
          <span>{health.transformer_loaded ? "TRANSFORMER READY" : "STANDBY"}</span>
        </div>
        <div className="min-w-0">
          <h1 className="text-base lg:text-lg font-bold text-slate-900 truncate">
            KaWatch — Real-time Slope &amp; Rockfall Intelligence
          </h1>
        </div>
        <Badge
          variant="outline"
          className={`hidden md:inline-flex gap-1.5 font-semibold ${
            health.online
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-amber-200 bg-amber-50 text-amber-700"
          }`}
        >
          <Activity className="h-3 w-3" />
          {health.online ? "API Live" : "Local Mode"}
        </Badge>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className="gap-2 border-slate-300 text-slate-800 font-semibold text-xs h-9"
            >
              <span>Site: {activeMine.name}</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="bottom"
            align="end"
            sideOffset={8}
            avoidCollisions={false}
            className="w-80 max-h-[380px] overflow-y-auto z-[1200] bg-white border border-slate-200 shadow-xl p-1.5"
          >
            {Object.values(mines).map((m) => (
              <DropdownMenuItem
                key={m.id}
                onClick={() => setMineId(m.id)}
                className={`flex flex-col items-start gap-0.5 cursor-pointer py-2 px-2.5 rounded-md ${
                  m.id === activeMine.id
                    ? "bg-blue-50 border-l-2 border-blue-700"
                    : "hover:bg-slate-100 focus:bg-slate-100"
                }`}
              >
                <div className="w-full flex items-center justify-between gap-2">
                  <span className="font-semibold text-xs text-slate-900">{m.name}</span>
                  <span className="text-[10px] font-mono text-blue-700 shrink-0">
                    {m.center[0].toFixed(2)}°N, {m.center[1].toFixed(2)}°E
                  </span>
                </div>
                <span className="text-[10px] text-slate-500">{m.region}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="destructive"
          onClick={() => setEmergencyOpen(true)}
          className="hidden md:inline-flex h-9 text-xs font-bold shadow-sm"
        >
          Emergency Protocol
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/alerts")}
          title="Open Alert Center"
          className="relative"
        >
          <Bell className="h-4 w-4 text-slate-700" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/system")}
          title="System Health & Model Diagnostics"
        >
          <Settings className="h-4 w-4 text-slate-700" />
        </Button>
      </div>

      <Dialog open={emergencyOpen} onOpenChange={setEmergencyOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-700">
              <ShieldAlert className="h-5 w-5" /> Activate Pit Evacuation Protocol
            </DialogTitle>
            <DialogDescription>
              Broadcast acoustic warning sirens &amp; UWB crew alerts for <b>{activeMine.name}</b> ({activeMine.region}).
            </DialogDescription>
          </DialogHeader>
          {emergencySent ? (
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2 text-sm font-semibold">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              Evacuation alert dispatched to all active sector beacons!
            </div>
          ) : (
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setEmergencyOpen(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleDispatchEmergency}>
                Confirm &amp; Broadcast Siren
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </header>
  );
}
