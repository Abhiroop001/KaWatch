import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { checkHealth } from "@/lib/api";

export const MINES = {
  libo: {
    id: "libo",
    name: "Libo Highwall Pit",
    region: "Karst Dolomite Slope Sector",
    specimens: "205 Digitized Patches",
    center: [25.412, 107.882],
    meanAngle: "46.8°",
    riskLevel: "Elevated",
    riskAccent: "warning",
    activeSensors: "49 / 52",
    temp: "18°C",
    rainfall: "6.4 mm",
    points: [
      { id: "Libo-13-4-1", lat: 25.414, lng: 107.884, risk: 0.94, zone: "North Overhang Crest" },
      { id: "Libo-10-2-3", lat: 25.411, lng: 107.879, risk: 0.56, zone: "West Bench Mid-Wall" },
      { id: "Libo-2-1-4", lat: 25.409, lng: 107.885, risk: 0.89, zone: "South Fault Scarp" },
    ],
  },
  narvik: {
    id: "narvik",
    name: "Narvik Open-Cast",
    region: "Arctic Crystalline Rock Mass",
    specimens: "105 Digitized Patches",
    center: [68.438, 17.427],
    meanAngle: "34.2°",
    riskLevel: "Low / Stable",
    riskAccent: "normal",
    activeSensors: "47 / 48",
    temp: "4°C",
    rainfall: "1.2 mm",
    points: [
      { id: "Narvik-3-1-7", lat: 68.440, lng: 17.429, risk: 0.14, zone: "East Granite Facet" },
      { id: "Narvik-6-3-5", lat: 68.436, lng: 17.424, risk: 0.18, zone: "North Haul Ramp" },
      { id: "Narvik-1-16-1", lat: 68.439, lng: 17.421, risk: 0.42, zone: "Shear Plane Monitor" },
    ],
  },
  jharia: {
    id: "jharia",
    name: "Jharia Coalfield Pit #3",
    region: "Eastern Strip Mining Sector",
    specimens: "Live Field Deployment",
    center: [23.813, 86.441],
    meanAngle: "51.4°",
    riskLevel: "Medium",
    riskAccent: "warning",
    activeSensors: "47 / 52",
    temp: "28°C",
    rainfall: "2.3 mm",
    points: [
      { id: "Zone A-7", lat: 23.814, lng: 86.441, risk: 0.78, zone: "Toe Haulage Sector" },
      { id: "Bench B-3", lat: 23.812, lng: 86.438, risk: 0.45, zone: "Sandstone Mid-Bench" },
      { id: "Ridge E-1", lat: 23.810, lng: 86.445, risk: 0.20, zone: "East Catch Berm" },
    ],
  },
};

const MineContext = createContext(null);

export function MineProvider({ children }) {
  const [mineId, setMineId] = useState("libo");
  const [health, setHealth] = useState({
    online: false,
    transformer_loaded: false,
    cnn_gradcam_loaded: false,
    classical_loaded: false,
    device: "checking",
    gpu_name: "Checking...",
  });

  const refreshHealth = useCallback(async () => {
    const status = await checkHealth();
    setHealth(status);
  }, []);

  useEffect(() => {
    refreshHealth();
    const timer = setInterval(refreshHealth, 30000);
    return () => clearInterval(timer);
  }, [refreshHealth]);

  const activeMine = MINES[mineId] || MINES.libo;

  return (
    <MineContext.Provider value={{ mineId, setMineId, activeMine, mines: MINES, health, refreshHealth }}>
      {children}
    </MineContext.Provider>
  );
}

export function useMine() {
  const ctx = useContext(MineContext);
  if (!ctx) throw new Error("useMine must be used inside MineProvider");
  return ctx;
}
