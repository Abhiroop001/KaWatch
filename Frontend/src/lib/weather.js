const OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast";

const WMO_CODES = {
  0: { label: "Clear Sky", icon: "sun" },
  1: { label: "Mainly Clear", icon: "sun" },
  2: { label: "Partly Cloudy", icon: "cloud-sun" },
  3: { label: "Overcast", icon: "cloud" },
  45: { label: "Pit Mist / Fog", icon: "fog" },
  48: { label: "Depositing Rime Fog", icon: "fog" },
  51: { label: "Light Drizzle", icon: "rain" },
  53: { label: "Moderate Drizzle", icon: "rain" },
  55: { label: "Dense Drizzle", icon: "rain" },
  61: { label: "Slight Rain", icon: "rain" },
  63: { label: "Moderate Rain", icon: "rain-heavy" },
  65: { label: "Heavy Rain", icon: "rain-heavy" },
  80: { label: "Light Showers", icon: "rain" },
  81: { label: "Moderate Showers", icon: "rain-heavy" },
  82: { label: "Violent Showers", icon: "storm" },
  95: { label: "Thunderstorm", icon: "storm" },
  96: { label: "Thunderstorm w/ Hail", icon: "storm" },
  99: { label: "Severe Thunderstorm", icon: "storm" },
};

export function decodeWmoCode(code) {
  return WMO_CODES[code] || { label: `Code ${code ?? "--"}`, icon: "cloud" };
}

function formatHourSlot(isoTime) {
  if (!isoTime) return "--:--";
  const parts = isoTime.split("T");
  return parts[1] ? parts[1].slice(0, 5) : isoTime;
}

function formatDayLabel(isoDate, idx) {
  if (idx === 0) return "Today";
  if (idx === 1) return "Tomorrow";
  try {
    const dt = new Date(`${isoDate}T00:00:00`);
    return dt.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  } catch {
    return isoDate;
  }
}

export function computeWeatherAdvisory(current, hourlySlots = []) {
  const curRain = Number(current?.precipitationMm || 0);
  const maxProb = hourlySlots.reduce((m, s) => Math.max(m, s.precipProb || 0), 0);
  const total24hRain = hourlySlots.reduce((sum, s) => sum + (s.precipMm || 0), 0);
  const wind = Number(current?.windKmh || 0);

  if (curRain >= 5 || total24hRain >= 20 || maxProb >= 75) {
    return {
      level: "danger",
      title: "High Pore-Pressure & Runoff Watch",
      detail: `Forecast peak rain prob ${maxProb}% (${total24hRain.toFixed(1)} mm/24h window). Tighten highwall drain & LiDAR cadence.`,
    };
  }
  if (curRain >= 0.5 || total24hRain >= 4 || maxProb >= 40 || wind >= 30) {
    return {
      level: "warning",
      title: "Moderate Weather Caution",
      detail: `Peak 24h precip probability ${maxProb}% • Wind ${wind.toFixed(1)} km/h. Monitor wedge joints and catch berms.`,
    };
  }
  return {
    level: "normal",
    title: "Stable Meteorological Window",
    detail: `Dry pit bench conditions (${curRain.toFixed(1)} mm precip • ${maxProb}% peak 24h rain prob). Standard monitoring active.`,
  };
}

export async function fetchMineWeather(lat, lng, { signal, timeoutMs = 10000 } = {}) {
  if (typeof lat !== "number" || typeof lng !== "number" || Number.isNaN(lat) || Number.isNaN(lng)) {
    throw new Error("Invalid mine latitude or longitude coordinates.");
  }

  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lng),
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "precipitation",
      "rain",
      "weather_code",
      "wind_speed_10m",
      "wind_gusts_10m",
      "surface_pressure",
    ].join(","),
    hourly: [
      "temperature_2m",
      "relative_humidity_2m",
      "precipitation_probability",
      "precipitation",
      "wind_speed_10m",
      "weather_code",
    ].join(","),
    daily: [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "precipitation_sum",
      "precipitation_probability_max",
      "wind_speed_10m_max",
    ].join(","),
    forecast_days: "3",
    timezone: "auto",
  });

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timer);
      throw new DOMException("Aborted", "AbortError");
    }
    signal.addEventListener("abort", onExternalAbort, { once: true });
  }

  try {
    const resp = await fetch(`${OPEN_METEO_URL}?${params.toString()}`, {
      method: "GET",
      signal: controller.signal,
    });

    if (!resp.ok) {
      throw new Error(`Open-Meteo HTTP ${resp.status}: ${resp.statusText || "Request failed"}`);
    }

    const data = await resp.json();
    if (!data?.current || !data?.hourly?.time) {
      throw new Error("Incomplete weather payload returned by Open-Meteo.");
    }

    const cur = data.current;
    const wmo = decodeWmoCode(cur.weather_code);
    const current = {
      time: cur.time,
      tempC: cur.temperature_2m,
      feelsLikeC: cur.apparent_temperature,
      humidityPct: cur.relative_humidity_2m,
      precipitationMm: cur.precipitation,
      rainMm: cur.rain,
      windKmh: cur.wind_speed_10m,
      windGustKmh: cur.wind_gusts_10m,
      pressureHpa: cur.surface_pressure,
      weatherCode: cur.weather_code,
      condition: wmo.label,
      iconKey: wmo.icon,
    };

    const hTimes = data.hourly.time || [];
    const curHourPrefix = String(cur.time || "").slice(0, 13);
    let startIdx = hTimes.findIndex((t) => String(t).slice(0, 13) >= curHourPrefix);
    if (startIdx < 0) startIdx = 0;

    // 8 upcoming 3-hour forecast steps covering a crisp 24-hour operational window
    const hourly24h = [];
    for (let offset = 0; offset < 24 && hourly24h.length < 8; offset += 3) {
      const idx = startIdx + offset;
      if (idx >= hTimes.length) break;
      const hwmo = decodeWmoCode(data.hourly.weather_code?.[idx]);
      hourly24h.push({
        timeIso: hTimes[idx],
        label: formatHourSlot(hTimes[idx]),
        tempC: data.hourly.temperature_2m?.[idx] ?? null,
        humidityPct: data.hourly.relative_humidity_2m?.[idx] ?? null,
        precipProb: data.hourly.precipitation_probability?.[idx] ?? 0,
        precipMm: data.hourly.precipitation?.[idx] ?? 0,
        windKmh: data.hourly.wind_speed_10m?.[idx] ?? null,
        condition: hwmo.label,
        iconKey: hwmo.icon,
      });
    }

    const dTimes = data.daily?.time || [];
    const daily3d = dTimes.slice(0, 3).map((d, i) => {
      const dwmo = decodeWmoCode(data.daily.weather_code?.[i]);
      return {
        date: d,
        dayLabel: formatDayLabel(d, i),
        tempMaxC: data.daily.temperature_2m_max?.[i] ?? null,
        tempMinC: data.daily.temperature_2m_min?.[i] ?? null,
        precipSumMm: data.daily.precipitation_sum?.[i] ?? 0,
        precipProbMax: data.daily.precipitation_probability_max?.[i] ?? 0,
        windMaxKmh: data.daily.wind_speed_10m_max?.[i] ?? null,
        condition: dwmo.label,
        iconKey: dwmo.icon,
      };
    });

    return {
      source: "Open-Meteo",
      timezone: data.timezone || "Asia/Kolkata",
      elevationM: data.elevation ?? null,
      fetchedAt: new Date().toISOString(),
      current,
      hourly24h,
      daily3d,
      advisory: computeWeatherAdvisory(current, hourly24h),
    };
  } catch (err) {
    if (timedOut) {
      throw new Error("Open-Meteo request timed out after 10s. Check network connectivity.");
    }
    throw err;
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener("abort", onExternalAbort);
  }
}
