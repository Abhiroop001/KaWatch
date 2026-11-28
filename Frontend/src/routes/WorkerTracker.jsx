import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polygon,
  Circle,
  LayersControl,
  Popup,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useMine } from "@/lib/mineContext";
import L from "leaflet";
import {
  Users,
  ShieldAlert,
  Search,
  Radio,
  Send,
  MapPin,
} from "lucide-react";

function RecenterWorkersMap({ bounds, center }) {
  const map = useMap();
  useEffect(() => {
    map.invalidateSize();
    if (bounds && bounds.length === 2) {
      map.fitBounds(bounds, { padding: [32, 32], maxZoom: 15, animate: true });
    } else if (center && center.length === 2) {
      map.setView(center, 14, { animate: true });
    }
  }, [bounds, center, map]);
  return null;
}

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
      box-shadow: 0 2px 8px rgba(0,0,0,0.45);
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
      "></span>
    </div>
  `;

  return L.divIcon({
    html,
    className: "worker-custom-marker",
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -18],
  });
};

export default function WorkerTracker() {
  const { activeMine, mines, mineId, setMineId } = useMine();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [alertNotification, setAlertNotification] = useState(null);

  const workers = activeMine.workers || [];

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
      {alertNotification && (
        <div className="fixed top-20 right-8 z-[1000] bg-red-600 text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 animate-in slide-in-from-top duration-300">
          <ShieldAlert className="h-5 w-5 animate-bounce" />
          <div>
            <div className="font-bold text-sm">Emergency Evacuation Dispatched!</div>
            <div className="text-xs text-red-100">
              Audio warning &amp; haptic signal sent to {alertNotification.worker.name} ({alertNotification.worker.zone}) at {alertNotification.timestamp}
            </div>
          </div>
        </div>
      )}

      {/* Top Banner synced with selected Indian open-pit site */}
      <div className="bg-white rounded-xl p-5 border shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-blue-800 font-semibold text-sm mb-0.5">
              <Radio className="h-4 w-4 text-emerald-600 animate-pulse" />
              Live Telemetry Mesh (UWB &amp; GPS) — {activeMine.name}
            </div>
            <h1 className="text-xl font-bold text-gray-900">
              Personnel Geo-Tracking &amp; Danger Zone Safety
            </h1>
            <div className="text-xs font-mono text-slate-500 mt-0.5">
              {activeMine.operator} • {activeMine.center[0].toFixed(4)}° N, {activeMine.center[1].toFixed(4)}° E • Pit Depth {activeMine.pitDepth}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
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

        {/* Indian Open-Pit Quick Switcher Pills */}
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
          {Object.values(mines).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMineId(m.id)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors border ${
                m.id === mineId
                  ? "bg-[#08172e] text-white border-[#08172e]"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {m.shortName} ({m.state})
            </button>
          ))}
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-12 gap-4 h-[calc(100vh-260px)] min-h-[540px]">
        {/* Worker List Sidebar */}
        <Card className="col-span-12 lg:col-span-4 flex flex-col overflow-hidden border shadow-sm h-full">
          <CardHeader className="p-4 border-b space-y-3 bg-gray-50/60">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                <Users className="h-4 w-4 text-blue-600" /> Active Crew at {activeMine.shortName} ({filteredWorkers.length})
              </CardTitle>
            </div>

            <div className="relative">
              <Search className="h-3.5 w-3.5 absolute left-3 top-2.5 text-gray-400" />
              <Input
                placeholder="Search name, role, bench..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 h-8 text-xs"
              />
            </div>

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
                        <span className="text-[11px] font-mono text-gray-400">#{worker.id}</span>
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
                      {worker.vitals.heartRate} • Bat {worker.vitals.battery}
                    </span>
                  </div>

                  <div className="mt-1 text-[10px] font-mono text-slate-400">
                    GPS: {worker.coords[0].toFixed(4)}° N, {worker.coords[1].toFixed(4)}° E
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

        {/* Geo Map Container synced to active Indian pit boundary */}
        <Card className="col-span-12 lg:col-span-8 overflow-hidden border shadow-sm h-full relative">
          <MapContainer
            center={activeMine.center}
            zoom={14}
            style={{ height: "100%", width: "100%" }}
          >
            <RecenterWorkersMap bounds={activeMine.bounds} center={activeMine.center} />

            <LayersControl position="topright">
              <LayersControl.BaseLayer checked name="Satellite Imagery (Esri)">
                <TileLayer
                  url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                  attribution="&copy; Esri, Maxar, Earthstar Geographics"
                />
              </LayersControl.BaseLayer>
              <LayersControl.BaseLayer name="OpenStreetMap Street">
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution="&copy; OpenStreetMap contributors"
                />
              </LayersControl.BaseLayer>
              <LayersControl.BaseLayer name="Topographic Relief (Esri)">
                <TileLayer
                  url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}"
                  attribution="&copy; Esri, USGS, NOAA"
                />
              </LayersControl.BaseLayer>
            </LayersControl>

            {activeMine.boundary && activeMine.boundary.length > 2 && (
              <Polygon
                positions={activeMine.boundary}
                pathOptions={{
                  color: "#38bdf8",
                  weight: 2.5,
                  dashArray: "6 4",
                  fillColor: "#0ea5e9",
                  fillOpacity: 0.08,
                }}
              />
            )}

            {activeMine.points?.[0] && (
              <Circle
                center={[activeMine.points[0].lat, activeMine.points[0].lng]}
                radius={activeMine.points[0].radiusM || 280}
                pathOptions={{
                  color: "#ef4444",
                  fillColor: "#ef4444",
                  fillOpacity: 0.2,
                  weight: 2,
                  dashArray: "5 5",
                }}
              />
            )}

            {filteredWorkers.map((worker) => {
              const initials = worker.name
                .split(" ")
                .map((n) => n[0])
                .join("");

              return (
                <Marker
                  key={`${activeMine.id}-worker-${worker.id}`}
                  position={worker.coords}
                  icon={createWorkerDivIcon(worker.status, initials)}
                >
                  <Popup>
                    <div className="text-xs space-y-1 p-1">
                      <div className="font-bold text-sm text-gray-900">
                        {worker.name} ({worker.role})
                      </div>
                      <div>
                        <b>Sector:</b> {activeMine.shortName} — {worker.zone}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        {worker.coords[0].toFixed(5)}° N, {worker.coords[1].toFixed(5)}° E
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
