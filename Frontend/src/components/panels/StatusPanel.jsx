import { Card, CardContent } from "@/components/ui/card";
import MetricTile from "../common/MetricTile";
import { useMine } from "@/lib/mineContext";

export default function StatusPanel() {
  const { activeMine } = useMine();
  return (
    <Card className="border shadow-sm h-full">
      <CardContent className="grid grid-cols-2 gap-3 pt-4">
        <MetricTile label="Risk Level" value={activeMine.riskLevel} accent={activeMine.riskAccent} />
        <MetricTile label="Active Sensors" value={activeMine.activeSensors} />
        <MetricTile label="Mean Slope Dip" value={activeMine.meanAngle} />
        <MetricTile label="Rainfall" value={activeMine.rainfall} />
      </CardContent>
    </Card>
  );
}
