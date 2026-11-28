import { useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import L from "leaflet";
import {
  Users,
  ShieldAlert,
  Search,
  Radio,
  Send,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from "lucide-react";

// === Worker Dataset with Mining Zones ===
const INITIAL_WORKERS = [
  {
    id: 101,
    name: "Arfa Ahmed",
    role: "Drill Rig Operator",
    zone: "Zone A-7 (Toe)",
    status: "at-risk",
    coords: [23.8145, 86.4412],
    vitals: { heartRate: "108 bpm", battery: "84%" },
  },
  {
    id: 102,
    name: "Ankur Banerjee",
    role: "Haul Truck Driver",
    zone: "Ramp 4B",
    status: "moderate-risk",
    coords: [23.8122, 86.4385],
    vitals: { heartRate: "88 bpm", battery: "92%" },
  },
  {
    id: 103,
    name: "Siddhi Joshi",
    role: "Geotech Surveyor",
    zone: "West Pit Face",
    status: "at-risk",
    coords: [23.8152, 86.4425],
    vitals: { heartRate: "115 bpm", battery: "71%" },
  },
  {
    id: 104,
    name: "Abhiroop Mukherjee",
    role: "Safety Supervisor",
    zone: "East Lookout Bench",
    status: "no-risk",
    coords: [23.8095, 86.4465],
    vitals: { heartRate: "76 bpm", battery: "98%" },
  },
  {
    id: 105,
    name: "Rohan Verma",
    role: "Blasting Technician",
    zone: "South Crest Post",
    status: "no-risk",
    coords: [23.8105, 86.4355],
    vitals: { heartRate: "82 bpm", battery: "89%" },
  },
];

// Create crisp SVG DivIcons for Leaflet
const createWorkerDivIcon = (status, initials) => {
  const color =
    status === "at-risk"
      ? "#ef4444"
      : status === "moderate-risk"
      ? "#f59e0b"
      : "#10b981";

  const html = `
    <div style="
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      background: ${color};
      color: white;
      font-weight: 700;
      font-size: 11px;
      border-radius: 50%;
      border: 2px solid white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    ">
      ${initials}
      <span style="
        position: absolute;
        top: -3px;
        right: -3px;
        width: 10px;
        height: 10px;
        background: ${status === "at-risk" ? "#fff" : color};
        border: 2px solid ${color};
        border-radius: 50%;
        animation: ${status === "at-risk" ? "pulse 1.5s infinite" : "none"};
      "></span>
    </div>
  `;

  return L.divIcon({
    html: html,
    className: "worker-custom-marker",
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -18],
  });
};

export default function WorkerTracker() {
  const [workers] = useState(INITIAL_WORKERS);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [alertNotification, setAlertNotification] = useState(null);

  const filteredWorkers = workers.filter((w) => {
    const matchesFilter = filter === "all" || w.status === filter;
    const matchesSearch =
      w.name.toLowerCase().includes(search.toLowerCase()) ||
      w.zone.toLowerCase().includes(search.toLowerCase()) ||
      w.role.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const sendAlert = (worker) => {
    setAlertNotification({
      worker,
      timestamp: new Date().toLocaleTimeString(),
    });
    setTimeout(() => {
      setAlertNotification(null);
    }, 4500);
  };

  const atRiskCount = workers.filter((w) => w.status === "at-risk").length;
  const modCount = workers.filter((w) => w.status === "moderate-risk").length;
  const safeCount = workers.filter((w) => w.status === "no-risk").length;

  return (
    <div className="space-y-4 pb-8">
      {/* Toast Notification */}
      {alertNotification && (
        <div className="fixed top-20 right-8 z-[1000] bg-red-600 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 animate-in slide-in-from-top duration-300">
          <ShieldAlert className="h-5 w-5 animate-bounce" />
          <div>
            <div className="font-bold text-sm">Emergency Evacuation Dispatched!</div>
            <div className="text-xs text-red-100">
              Audio warning & haptic signal sent to {alertNotification.worker.name} ({alertNotification.worker.zone}) at {alertNotification.timestamp}
            </div>
          </div>
        </div>
      )}

      {/* Top Banner */}
      <div className="bg-white rounded-xl p-5 border shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-800 font-semibold text-sm mb-0.5">
            <Radio className="h-4 w-4 text-emerald-600 animate-pulse" /> Live Telemetry Mesh (UWB & GPS)
          </div>
          <h1 className="text-xl font-bold text-gray-900">
            Personnel Geo-Tracking & Danger Zone Safety
          </h1>
        </div>

        {/* Status Counts */}
        <div className="flex items-center gap-2">
          <Badge className="bg-red-500 text-white hover:bg-red-600 font-semibold">
            {atRiskCount} In Danger Zone
          </Badge>
          <Badge className="bg-amber-500 text-white hover:bg-amber-600 font-semibold">
            {modCount} Elevated Risk
          </Badge>
          <Badge className="bg-emerald-600 text-white hover:bg-emerald-700 font-semibold">
            {safeCount} Safe Bench
          </Badge>
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-12 gap-4 h-[calc(100vh-210px)] min-h-[580px]">
        {/* Worker List Sidebar */}
        <Card className="col-span-12 lg:col-span-4 flex flex-col overflow-hidden border shadow-sm h-full">
          <CardHeader className="p-4 border-b space-y-3 bg-gray-50/60">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                <Users className="h-4 w-4 text-blue-600" /> Active Mine Personnel ({filteredWorkers.length})
              </CardTitle>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="h-3.5 w-3.5 absolute left-3 top-2.5 text-gray-400" />
              <Input
                placeholder="Search name, role, zone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 h-8 text-xs"
              />
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-1.5 pt-1">
              {[
                { id: "all", label: "All" },
                { id: "at-risk", label: "Danger" },
                { id: "moderate-risk", label: "Moderate" },
                { id: "no-risk", label: "Safe" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                    filter === tab.id
                      ? "bg-blue-600 text-white"
                      : "bg-white text-gray-600 border hover:bg-gray-100"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </CardHeader>

          <CardContent className="p-3 overflow-y-auto space-y-2 flex-1 divide-y divide-gray-100">
            {filteredWorkers.map((worker) => {
              const isDanger = worker.status === "at-risk";
              const isMod = worker.status === "moderate-risk";

              return (
                <div
                  key={worker.id}
                  className={`p-3 rounded-lg border transition-all pt-3 ${
                    isDanger
                      ? "bg-red-50/40 border-red-200"
                      : isMod
                      ? "bg-amber-50/40 border-amber-200"
                      : "bg-white border-gray-200"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-semibold text-sm text-gray-900 flex items-center gap-1.5">
                        {worker.name}
                        <span className="text-[11px] font-mono text-gray-400">
                          #{worker.id}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500">{worker.role}</div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        isDanger
                          ? "bg-red-100 text-red-700"
                          : isMod
                          ? "bg-amber-100 text-amber-700"
                          : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {worker.status.replace("-", " ")}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between text-xs text-gray-600">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-gray-400" />
                      {worker.zone}
                    </span>
                    <span className="font-mono text-[11px]">
                      ❤️ {worker.vitals.heartRate} • 🔋 {worker.vitals.battery}
                    </span>
                  </div>

                  <Button
                    size="sm"
                    variant={isDanger ? "destructive" : "outline"}
                    onClick={() => sendAlert(worker)}
                    className="w-full mt-2.5 h-7 text-xs font-medium"
                  >
                    <Send className="h-3 w-3 mr-1.5" />
                    {isDanger ? "Dispatch Immediate Evacuation" : "Send Safety Advisory"}
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Geo Map Container */}
        <Card className="col-span-12 lg:col-span-8 overflow-hidden border shadow-sm h-full relative">
          <MapContainer
            center={[23.813, 86.441]}
            zoom={15}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {filteredWorkers.map((worker) => {
              const initials = worker.name
                .split(" ")
                .map((n) => n[0])
                .join("");

              return (
                <Marker
                  key={`worker-${worker.id}`}
                  position={worker.coords}
                  icon={createWorkerDivIcon(worker.status, initials)}
                >
                  <Popup>
                    <div className="text-xs space-y-1 p-1">
                      <div className="font-bold text-sm text-gray-900">
                        {worker.name} ({worker.role})
                      </div>
                      <div>
                        <b>Zone:</b> {worker.zone}
                      </div>
                      <div>
                        <b>Status:</b>{" "}
                        <span
                          className={`font-semibold uppercase ${
                            worker.status === "at-risk"
                              ? "text-red-600"
                              : worker.status === "moderate-risk"
                              ? "text-amber-600"
                              : "text-emerald-600"
                          }`}
                        >
                          {worker.status.replace("-", " ")}
                        </span>
                      </div>
                      <div>
                        <b>Vitals:</b> {worker.vitals.heartRate} | Battery {worker.vitals.battery}
                      </div>
                      <button
                        onClick={() => sendAlert(worker)}
                        style={{
                          marginTop: "6px",
                          width: "100%",
                          padding: "4px 8px",
                          background: worker.status === "at-risk" ? "#dc2626" : "#2563eb",
                          color: "white",
                          borderRadius: "4px",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Dispatch Alert
                      </button>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </Card>
      </div>
    </div>
  );
}