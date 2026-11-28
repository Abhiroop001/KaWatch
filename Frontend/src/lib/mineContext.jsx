import { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { checkHealth } from "@/lib/api";
import { INDIA_MINES } from "@/lib/indiaMinesData";
import { fetchMineWeather } from "@/lib/weather";

export const MINES = INDIA_MINES;
const WEATHER_CACHE_TTL_MS = 5 * 60 * 1000;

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

  const activeMine = INDIA_MINES[mineId] || INDIA_MINES.jharia;

  const [weatherState, setWeatherState] = useState({
    data: null,
    loading: true,
    error: null,
  });

  const weatherCacheRef = useRef({});
  const abortRef = useRef(null);

  const refreshHealth = useCallback(async () => {
    const status = await checkHealth();
    setHealth(status);
  }, []);

  const loadWeather = useCallback(async (mine, forceRefresh = false) => {
    if (!mine?.center) return;

    const cached = weatherCacheRef.current[mine.id];
    const now = Date.now();
    if (!forceRefresh && cached && now - cached.ts < WEATHER_CACHE_TTL_MS) {
      setWeatherState({ data: cached.data, loading: false, error: null });
      return;
    }

    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    setWeatherState((prev) => ({
      data: prev.data?.mineId === mine.id ? prev.data : null,
      loading: true,
      error: null,
    }));

    try {
      const live = await fetchMineWeather(mine.center[0], mine.center[1], {
        signal: controller.signal,
      });
      const enriched = { ...live, mineId: mine.id };
      weatherCacheRef.current[mine.id] = { data: enriched, ts: Date.now() };
      setWeatherState({ data: enriched, loading: false, error: null });
    } catch (err) {
      if (err?.name === "AbortError") return;
      setWeatherState({
        data: null,
        loading: false,
        error: err?.message || "Unable to fetch live weather telemetry.",
      });
    }
  }, []);

  useEffect(() => {
    refreshHealth();
    const timer = setInterval(refreshHealth, 30000);
    return () => clearInterval(timer);
  }, [refreshHealth]);

  useEffect(() => {
    loadWeather(activeMine, false);
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, [activeMine, loadWeather]);

  const refreshWeather = useCallback(() => {
    loadWeather(activeMine, true);
  }, [activeMine, loadWeather]);

  return (
    <MineContext.Provider
      value={{
        mineId,
        setMineId,
        activeMine,
        mines: INDIA_MINES,
        health,
        refreshHealth,
        weather: weatherState.data,
        weatherLoading: weatherState.loading,
        weatherError: weatherState.error,
        refreshWeather,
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
