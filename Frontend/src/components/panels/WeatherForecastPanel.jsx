import { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMine } from "@/lib/mineContext";
import {
  CloudSun,
  Sun,
  Cloud,
  CloudRain,
  CloudLightning,
  CloudFog,
  Thermometer,
  Droplets,
  Wind,
  CloudDrizzle,
  RefreshCw,
  AlertTriangle,
  Clock,
  ShieldAlert,
  CheckCircle2,
} from "lucide-react";

const WEATHER_ICONS = {
  sun: { Icon: Sun, cls: "text-amber-500" },
  "cloud-sun": { Icon: CloudSun, cls: "text-amber-500" },
  cloud: { Icon: Cloud, cls: "text-slate-500" },
  fog: { Icon: CloudFog, cls: "text-slate-400" },
  rain: { Icon: CloudDrizzle, cls: "text-sky-600" },
  "rain-heavy": { Icon: CloudRain, cls: "text-blue-700" },
  storm: { Icon: CloudLightning, cls: "text-purple-600" },
};

function WeatherGlyph({ iconKey, className = "h-5 w-5" }) {
  const entry = WEATHER_ICONS[iconKey] || WEATHER_ICONS.cloud;
  const Icon = entry.Icon;
  return <Icon className={`${className} ${entry.cls} shrink-0`} />;
}

export default function WeatherForecastPanel() {
  const { activeMine, weather, weatherLoading, weatherError, refreshWeather } = useMine();
  const [forecastTab, setForecastTab] = useState("hourly");

  const cur = weather?.current;
  const advisory = weather?.advisory;
  const hourly = weather?.hourly24h || [];
  const daily = weather?.daily3d || [];

  const advisoryStyle =
    advisory?.level === "danger"
      ? "border-red-200 bg-red-50 text-red-900"
      : advisory?.level === "warning"
      ? "border-amber-200 bg-amber-50 text-amber-900"
      : "border-emerald-200 bg-emerald-50 text-emerald-900";

  return (
    <Card className="border shadow-sm overflow-hidden">
      <CardHeader className="py-3 px-5 border-b bg-slate-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <WeatherGlyph iconKey={cur?.iconKey || "cloud-sun"} className="h-5 w-5" />
          <div>
            <CardTitle className="text-sm font-bold text-slate-900">
              Live Meteorological Telemetry &amp; Short-Term Forecast — {activeMine.shortName}
            </CardTitle>
            <div className="text-[11px] font-mono text-slate-500">
              Open-Meteo WGS-84 ({activeMine.center[0].toFixed(4)}° N, {activeMine.center[1].toFixed(4)}° E)
              {weather?.elevationM != null ? ` • Elev ${Math.round(weather.elevationM)} m` : ""}
              {cur?.condition ? ` • ${cur.condition}` : ""}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {cur?.time && !weatherLoading && (
            <Badge variant="outline" className="font-mono text-[10px] border-sky-200 bg-sky-50 text-sky-800 gap-1">
              <Clock className="h-3 w-3" /> {cur.time.replace("T", " ")} IST
            </Badge>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={refreshWeather}
            disabled={weatherLoading}
            className="h-7 px-2.5 text-xs font-semibold gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${weatherLoading ? "animate-spin text-blue-600" : ""}`} />
            {weatherLoading ? "Syncing..." : "Refresh"}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-4 space-y-4">
        {/* Error State */}
        {weatherError && !weatherLoading && (
          <div className="p-4 rounded-xl border border-red-200 bg-red-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-red-900">
              <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold uppercase tracking-wide">
                  Live Weather Forecast Unavailable
                </div>
                <div className="text-xs text-red-700 mt-0.5">{weatherError}</div>
              </div>
            </div>
            <Button
              size="sm"
              variant="destructive"
              onClick={refreshWeather}
              className="h-8 text-xs font-semibold shrink-0"
            >
              Retry Open-Meteo Fetch
            </Button>
          </div>
        )}

        {/* Loading Skeleton State */}
        {weatherLoading && !weather && (
          <div className="space-y-4" aria-label="Loading live weather telemetry">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[0, 1, 2, 3].map((k) => (
                <div key={k} className="h-20 rounded-xl border bg-slate-100/80 animate-pulse p-3.5 space-y-2">
                  <div className="h-3 w-20 bg-slate-200 rounded" />
                  <div className="h-6 w-24 bg-slate-300 rounded" />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-24 rounded-lg border bg-slate-100/70 animate-pulse" />
              ))}
            </div>
          </div>
        )}

        {/* Loaded Telemetry View */}
        {cur && (
          <>
            {/* Current Live KPI Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Temperature</span>
                  <Thermometer className="h-4 w-4 text-amber-500" />
                </div>
                <div className="mt-1 text-2xl font-extrabold font-mono text-slate-900">
                  {cur.tempC?.toFixed(1)}°C
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Feels like {cur.feelsLikeC?.toFixed(1)}°C • {cur.condition}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Rainfall / Precip</span>
                  <CloudRain className="h-4 w-4 text-blue-600" />
                </div>
                <div className="mt-1 text-2xl font-extrabold font-mono text-blue-700">
                  {cur.precipitationMm?.toFixed(1)} mm
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Direct Rain: {cur.rainMm?.toFixed(1)} mm • Slope Runoff Monitor
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Wind Speed</span>
                  <Wind className="h-4 w-4 text-sky-600" />
                </div>
                <div className="mt-1 text-2xl font-extrabold font-mono text-slate-900">
                  {cur.windKmh?.toFixed(1)} km/h
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Peak Gusts: {cur.windGustKmh?.toFixed(1)} km/h (10m)
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>Relative Humidity</span>
                  <Droplets className="h-4 w-4 text-teal-600" />
                </div>
                <div className="mt-1 text-2xl font-extrabold font-mono text-teal-700">
                  {cur.humidityPct}%
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Surface Pressure: {cur.pressureHpa ? `${Math.round(cur.pressureHpa)} hPa` : "--"}
                </div>
              </div>
            </div>

            {/* Slope Pore-Pressure Advisory & Forecast View Switcher */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {advisory && (
                <div className={`flex-1 rounded-lg border px-3.5 py-2 flex items-center gap-2.5 text-xs ${advisoryStyle}`}>
                  {advisory.level === "normal" ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                  )}
                  <div>
                    <span className="font-bold">{advisory.title}:</span> {advisory.detail}
                  </div>
                </div>
              )}

              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs shrink-0 self-start">
                <button
                  type="button"
                  onClick={() => setForecastTab("hourly")}
                  className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                    forecastTab === "hourly"
                      ? "bg-[#08172e] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Next 24h (3h Steps)
                </button>
                <button
                  type="button"
                  onClick={() => setForecastTab("daily")}
                  className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                    forecastTab === "daily"
                      ? "bg-[#1d4ed8] text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  3-Day Outlook
                </button>
              </div>
            </div>

            {/* Short-Term Forecast View */}
            {forecastTab === "hourly" ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                {hourly.map((slot) => (
                  <div
                    key={slot.timeIso}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-white p-2.5 text-center transition-colors"
                  >
                    <div className="text-[11px] font-mono font-bold text-slate-700">
                      {slot.label}
                    </div>
                    <div className="my-1.5 flex justify-center" title={slot.condition}>
                      <WeatherGlyph iconKey={slot.iconKey} className="h-5 w-5" />
                    </div>
                    <div className="text-sm font-extrabold font-mono text-slate-900">
                      {slot.tempC != null ? `${Math.round(slot.tempC)}°C` : "--"}
                    </div>
                    <div className="mt-1 text-[10px] font-mono text-blue-700 font-semibold">
                      Rain {slot.precipProb ?? 0}% • {(slot.precipMm ?? 0).toFixed(1)}mm
                    </div>
                    <div className="text-[10px] font-mono text-slate-500">
                      {slot.windKmh != null ? `${Math.round(slot.windKmh)} km/h` : "--"} • {slot.humidityPct ?? "--"}%
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {daily.map((day) => (
                  <div
                    key={day.date}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <WeatherGlyph iconKey={day.iconKey} className="h-7 w-7" />
                      <div>
                        <div className="text-xs font-bold text-slate-900">{day.dayLabel}</div>
                        <div className="text-[11px] text-slate-500">{day.condition}</div>
                      </div>
                    </div>
                    <div className="text-right font-mono">
                      <div className="text-sm font-extrabold text-slate-900">
                        {day.tempMaxC != null ? `${Math.round(day.tempMaxC)}°` : "--"} /{" "}
                        <span className="text-slate-500 font-semibold">
                          {day.tempMinC != null ? `${Math.round(day.tempMinC)}°C` : "--"}
                        </span>
                      </div>
                      <div className="text-[11px] text-blue-700 font-semibold">
                        Rain {day.precipProbMax ?? 0}% • {(day.precipSumMm ?? 0).toFixed(1)} mm
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Max Wind {day.windMaxKmh != null ? `${Math.round(day.windMaxKmh)} km/h` : "--"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
