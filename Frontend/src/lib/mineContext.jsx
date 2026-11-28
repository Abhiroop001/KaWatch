import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { checkHealth } from "@/lib/api";
import { INDIA_MINES } from "@/lib/indiaMinesData";

export const MINES = INDIA_MINES;

const MineContext = createContext(null);

export function MineProvider({ children }) {
  const [mineId, setMineId] = useState("jharia");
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

  const activeMine = INDIA_MINES[mineId] || INDIA_MINES.jharia;

  return (
    <MineContext.Provider
      value={{
        mineId,
        setMineId,
        activeMine,
        mines: INDIA_MINES,
        health,
        refreshHealth,
      }}
    >
      {children}
    </MineContext.Provider>
  );
}

export function useMine() {
  const ctx = useContext(MineContext);
  if (!ctx) throw new Error("useMine must be used inside MineProvider");
  return ctx;
}
