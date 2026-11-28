import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Circle,
  Polygon,
  Popup,
  LayersControl,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Globe2, Crosshair } from "lucide-react";

const INDIA_BOUNDS = [
  [10.2, 72.5],
  [27.2, 87.8],
];

function MapViewportController({ viewMode, center, bounds }) {
  const map = useMap();

  useEffect(() => {
    map.invalidateSize();
    if (viewMode === "india") {
      map.fitBounds(INDIA_BOUNDS, { padding: [24, 24], maxZoom: 6, animate: true });
      return;
    }
    if (bounds && bounds.length === 2) {
      map.fitBounds(bounds, { padding: [26, 26], maxZoom: 15, animate: true });
    } else if (center && center.length === 2) {
      map.setView(center, 14, { animate: true });
    }
  }, [viewMode, center, bounds, map]);

  return null;
}

const riskColor = (r) => (r >= 0.65 ? "#ef4444" : r >= 0.35 ? "#f59e0b" : "#10b981");

export default function Heatmap({
  points = [],
  center = [23.79548, 86.2398],
  bounds = null,
  boundary = [],
  allMines = null,
  activeMineId = "jharia",
  onSelectMine = null,
}) {
  const [viewMode, setViewMode] = useState("pit");
  const mineList = allMines ? Object.values(allMines) : [];

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setViewMode("pit")}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-semibold transition-colors ${
              viewMode === "pit"
                ? "bg-[#08172e] text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Crosshair className="h-3.5 w-3.5" />
            Active Quarry Pit
          </button>
          {mineList.length > 0 && (
            <button
              type="button"
              onClick={() => setViewMode("india")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-semibold transition-colors ${
                viewMode === "india"
                  ? "bg-[#1d4ed8] text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Globe2 className="h-3.5 w-3.5" />
              All India Regions ({mineList.length})
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-600">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500" /> High Risk
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Elevated
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Stable
          </span>
          <span className="hidden sm:inline-block bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-slate-800">
            WGS-84: {center[0].toFixed(4)}° N, {center[1].toFixed(4)}° E
          </span>
        </div>
      </div>

      <div className="h-80 rounded-lg overflow-hidden border border-slate-200 relative">
        <MapContainer center={center} zoom={14} className="h-full w-full">
          <MapViewportController viewMode={viewMode} center={center} bounds={bounds} />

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

          {viewMode === "pit" ? (
            <>
              {boundary && boundary.length > 2 && (
                <Polygon
                  positions={boundary}
                  pathOptions={{
                    color: "#38bdf8",
                    weight: 2.5,
                    dashArray: "6 4",
                    fillColor: "#0ea5e9",
                    fillOpacity: 0.1,
                  }}
                />
              )}

              {points.map((p) => {
                const col = riskColor(p.risk);
                return (
                  <Circle
                    key={`${p.id}-zone`}
                    center={[p.lat, p.lng]}
                    radius={p.radiusM || 220}
                    pathOptions={{
                      color: col,
                      fillColor: col,
                      fillOpacity: 0.18,
                      weight: 1.5,
                      dashArray: "4 4",
                    }}
                  />
                );
              })}

              {points.map((p) => {
                const col = riskColor(p.risk);
                return (
                  <CircleMarker
                    key={p.id}
                    center={[p.lat, p.lng]}
                    radius={10}
                    pathOptions={{
                      color: "#ffffff",
                      fillColor: col,
                      fillOpacity: 0.92,
                      weight: 2,
                    }}
                  >
                    <Popup>
                      <div className="text-xs space-y-1">
                        <b className="text-slate-900">{p.id}</b>
                        {p.zone && <div className="text-slate-700 font-medium">{p.zone}</div>}
                        <div className="font-mono text-[11px] text-slate-500">
                          {p.lat.toFixed(5)}° N, {p.lng.toFixed(5)}° E
                        </div>
                        <div className="font-mono font-bold text-slate-900">
                          Hazard Index: {(p.risk * 100).toFixed(0)}%
                        </div>
                      </div>
                    </Popup>
                  </CircleMarker>
                );
              })}
            </>
          ) : (
            mineList.map((m) => {
              const topRisk = m.points?.[0]?.risk ?? 0.5;
              const col = riskColor(topRisk);
              const isCurrent = m.id === activeMineId;
              return (
                <CircleMarker
                  key={m.id}
                  center={m.center}
                  radius={isCurrent ? 12 : 9}
                  pathOptions={{
                    color: isCurrent ? "#38bdf8" : "#ffffff",
                    fillColor: col,
                    fillOpacity: 0.92,
                    weight: isCurrent ? 3 : 2,
                  }}
                >
                  <Popup>
                    <div className="text-xs space-y-1.5 min-w-[190px]">
                      <div className="font-bold text-slate-900">{m.name}</div>
                      <div className="text-slate-600">{m.region}</div>
                      <div className="font-mono text-[11px] text-slate-500">
                        {m.center[0].toFixed(4)}° N, {m.center[1].toFixed(4)}° E • Depth {m.pitDepth}
                      </div>
                      <div className="text-[11px]">
                        Mean Dip: <b>{m.meanAngle}</b> • Peak Risk: <b>{(topRisk * 100).toFixed(0)}%</b>
                      </div>
                      {onSelectMine && (
                        <button
                          type="button"
                          onClick={() => {
                            onSelectMine(m.id);
                            setViewMode("pit");
                          }}
                          className="w-full mt-1 px-2.5 py-1 rounded bg-[#1d4ed8] text-white font-semibold hover:bg-blue-700"
                        >
                          Zoom to {m.shortName} Pit
                        </button>
                      )}
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })
          )}
        </MapContainer>
      </div>
    </div>
  );
}
