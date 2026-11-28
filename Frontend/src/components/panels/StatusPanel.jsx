import { Card, CardContent } from "@/components/ui/card";
import MetricTile from "../common/MetricTile";
import { useMine } from "@/lib/mineContext";

export default function StatusPanel() {
  const { activeMine, weather, weatherLoading } = useMine();
  const liveCur = weather?.current;

  const rainVal = weatherLoading && !liveCur
    ? "Loading..."
    : liveCur
    ? `${liveCur.precipitationMm?.toFixed(1)} mm`
    : activeMine.rainfall;

  const tempSub = liveCur
    ? `${liveCur.tempC?.toFixed(1)}°C • ${liveCur.humidityPct}% RH`
    : `${activeMine.temp} nominal`;

  return (
    <Card className="border shadow-sm h-full bg-white flex flex-col justify-center">
      <CardContent className="grid grid-cols-2 gap-2.5 p-3.5 h-full">
        <MetricTile
          label="Risk Level"
          value={activeMine.riskLevel}
          sub={activeMine.pitDepth ? `Pit ${activeMine.pitDepth}` : undefined}
          accent={activeMine.riskAccent}
        />
        <MetricTile
          label="Active Sensors"
          value={activeMine.activeSensors}
          sub={`${activeMine.state} Belt`}
        />
        <MetricTile
          label="Mean Slope Dip"
          value={activeMine.meanAngle}
          sub="Highwall Avg"
        />
        <MetricTile
          label={liveCur ? "Live Rainfall" : "Rainfall (Site)"}
          value={rainVal}
          sub={tempSub}
        />
      </CardContent>
    </Card>
  );
}
