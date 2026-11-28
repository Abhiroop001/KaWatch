import { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function RecenterMap({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && center.length === 2) {
      map.setView(center, 15, { animate: true });
    }
  }, [center, map]);
  return null;
}

export default function Heatmap({ points = [], center = [25.412, 107.882] }) {
  return (
    <div className="h-80 rounded-lg overflow-hidden border border-slate-200">
      <MapContainer center={center} zoom={15} className="h-full w-full">
        <RecenterMap center={center} />
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap"
        />
        {points.map((p) => (
          <CircleMarker
            key={p.id}
            center={[p.lat, p.lng]}
            radius={14}
            pathOptions={{
              color: p.risk >= 0.65 ? "#ef4444" : p.risk >= 0.35 ? "#f59e0b" : "#10b981",
              fillColor: p.risk >= 0.65 ? "#ef4444" : p.risk >= 0.35 ? "#f59e0b" : "#10b981",
              fillOpacity: 0.55,
              weight: 2,
            }}
          >
            <Popup>
              <div className="text-xs">
                <b className="text-slate-900">{p.id}</b>
                {p.zone && <div className="text-slate-600">{p.zone}</div>}
                <div className="mt-1 font-mono font-semibold">
                  Risk Index: {(p.risk * 100).toFixed(0)}%
                </div>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
