import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useMine } from "@/lib/mineContext";
import { Badge } from "@/components/ui/badge";

export default function Environment() {
  const { activeMine, weather, weatherLoading, weatherError } = useMine();
  const cur = weather?.current;

  return (
    <Card className="border shadow-sm">
      <CardHeader className="pb-2 border-b bg-slate-50/70 flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-bold text-slate-800">
          Environmental &amp; Meteorological Factors ({activeMine.shortName})
        </CardTitle>
        <Badge
          variant="outline"
          className={`text-[10px] font-mono ${
            cur
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : weatherError
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-slate-200 text-slate-600"
          }`}
        >
          {weatherLoading ? "SYNCING" : cur ? "OPEN-METEO LIVE" : "OFFLINE"}
        </Badge>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-3 pt-4 text-sm">
        <div>
          Temperature:{" "}
          <b className="font-mono">{cur ? `${cur.tempC?.toFixed(1)}°C` : activeMine.temp}</b>
        </div>
        <div>
          Rainfall:{" "}
          <b className="font-mono text-blue-700">
            {cur ? `${cur.precipitationMm?.toFixed(1)} mm` : activeMine.rainfall}
          </b>
        </div>
        <div>
          Wind Speed:{" "}
          <b className="font-mono">{cur ? `${cur.windKmh?.toFixed(1)} km/h` : "--"}</b>
        </div>
        <div>
          Humidity: <b className="font-mono">{cur ? `${cur.humidityPct}%` : "--"}</b>
        </div>
        <div>
          Condition: <b>{cur ? cur.condition : weatherError ? "API Unavailable" : "Syncing..."}</b>
        </div>
        <div>
          Piezometer: <b>{cur?.precipitationMm >= 5 ? "Elevated Watch" : "Normal"}</b>
        </div>
      </CardContent>
    </Card>
  );
}
