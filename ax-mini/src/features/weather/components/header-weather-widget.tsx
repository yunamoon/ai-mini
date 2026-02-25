"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { MdLocationOn } from "react-icons/md";
import {
  WiCloud,
  WiDaySunny,
  WiFog,
  WiRain,
  WiSnow,
  WiStrongWind,
  WiThermometer
} from "react-icons/wi";
import { STORAGE_KEYS } from "@/shared/storage/keys";
import { storageAdapter } from "@/shared/storage/local-storage";

type WeatherData = {
  weatherCode: number;
  temperatureC: number;
  fetchedAt: string;
  expiresAt: string;
  locationName: string;
};

type Coords = {
  latitude: number;
  longitude: number;
  locationName: string;
};

const ttlMs = 10 * 60 * 1000;
const refreshMs = 5 * 60 * 1000;
const fallbackCoords: Coords = {
  latitude: 37.5665,
  longitude: 126.978,
  locationName: "서울(기본 지역)"
};

function nowIso() {
  return new Date().toISOString();
}

function weatherLabelFromCode(code: number) {
  if (code === 0) return "맑음";
  if ([1, 2, 3].includes(code)) return "구름";
  if ([45, 48].includes(code)) return "안개";
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "비";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "눈";
  if ([95, 96, 99].includes(code)) return "강풍/뇌우";
  return "날씨";
}

function WeatherIcon({ code }: { code: number }) {
  if (code === 0) return <WiDaySunny className="text-[24px] text-warning" />;
  if ([1, 2, 3].includes(code)) return <WiCloud className="text-[24px] text-sub-1" />;
  if ([45, 48].includes(code)) return <WiFog className="text-[24px] text-sub-2" />;
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return <WiRain className="text-[24px] text-primary-700" />;
  }
  if ([71, 73, 75, 77, 85, 86].includes(code)) return <WiSnow className="text-[24px] text-primary-500" />;
  if ([95, 96, 99].includes(code)) return <WiStrongWind className="text-[24px] text-main" />;
  return <WiCloud className="text-[24px] text-sub-1" />;
}

function toneFromCode(code?: number) {
  if (code === 0) {
    return {
      wrap: "border-amber-200 bg-gradient-to-r from-amber-50 via-orange-50 to-yellow-50",
      chip: "bg-amber-100 text-amber-700"
    };
  }
  if (code && [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return {
      wrap: "border-sky-200 bg-gradient-to-r from-sky-50 via-cyan-50 to-blue-50",
      chip: "bg-sky-100 text-sky-700"
    };
  }
  if (code && [71, 73, 75, 77, 85, 86].includes(code)) {
    return {
      wrap: "border-indigo-200 bg-gradient-to-r from-indigo-50 via-blue-50 to-slate-50",
      chip: "bg-indigo-100 text-indigo-700"
    };
  }
  return {
    wrap: "border-violet-200 bg-gradient-to-r from-violet-50 via-fuchsia-50 to-pink-50",
    chip: "bg-violet-100 text-violet-700"
  };
}

export function HeaderWeatherWidget() {
  const [state, setState] = useState<"idle" | "loading" | "error" | "ready">("idle");
  const [data, setData] = useState<WeatherData | null>(null);
  const [error, setError] = useState("");

  const fetchWeather = useCallback(async (coords: Coords) => {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude}&longitude=${coords.longitude}&current=temperature_2m,weather_code`;

    const response = await fetch(url);
    const json = await response.json();
    const temp = Number(json?.current?.temperature_2m ?? 0);
    const weatherCode = Number(json?.current?.weather_code ?? -1);

    const payload: WeatherData = {
      weatherCode,
      temperatureC: temp,
      fetchedAt: nowIso(),
      expiresAt: new Date(Date.now() + ttlMs).toISOString(),
      locationName: coords.locationName
    };

    storageAdapter.write(STORAGE_KEYS.weatherSnapshot, {
      version: 1,
      updatedAt: nowIso(),
      data: payload
    });

    setData(payload);
    setState("ready");
    setError("");
  }, []);

  const resolvePositionAndFetch = useCallback(async (force = false) => {
    const cached = storageAdapter.read<WeatherData>(STORAGE_KEYS.weatherSnapshot);
    if (!force && cached && new Date(cached.data.expiresAt).getTime() > Date.now()) {
      setData(cached.data);
      setState("ready");
      setError("");
      return;
    }

    setState("loading");

    if (!navigator.geolocation) {
      try {
        await fetchWeather(fallbackCoords);
        setError("위치 미지원으로 기본 지역 사용");
      } catch {
        setState("error");
        setError("날씨 조회 실패");
      }
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          await fetchWeather({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            locationName: "현재 위치"
          });
        } catch {
          setState("error");
          setError("날씨 조회 실패");
        }
      },
      async () => {
        try {
          await fetchWeather(fallbackCoords);
          setError("권한 거부로 기본 지역 사용");
        } catch {
          setState("error");
          setError("날씨 조회 실패");
        }
      }
    );
  }, [fetchWeather]);

  useEffect(() => {
    void resolvePositionAndFetch(false);
    const timer = window.setInterval(() => {
      void resolvePositionAndFetch(true);
    }, refreshMs);

    return () => window.clearInterval(timer);
  }, [resolvePositionAndFetch]);

  const label = useMemo(() => {
    if (state === "loading") return "날씨 불러오는 중";
    if (state === "error") return "날씨 조회 실패";
    if (!data) return "날씨 확인";
    return `${weatherLabelFromCode(data.weatherCode)} ${data.temperatureC.toFixed(1)}°C`;
  }, [data, state]);
  const tone = toneFromCode(data?.weatherCode);

  return (
    <div className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 shadow-sm ${tone.wrap}`}>
      <span className={`inline-flex h-7 w-7 items-center justify-center rounded-full ${tone.chip}`}>
        {data ? <WeatherIcon code={data.weatherCode} /> : <WiThermometer className="text-[22px]" />}
      </span>
      <div className="flex min-w-0 flex-col">
        <span className={`truncate text-caption-1 font-semibold ${state === "error" ? "text-error" : "text-main"}`}>
          {label}
        </span>
        <span className="flex items-center gap-1 truncate text-caption-3 text-sub-2">
          <MdLocationOn className="text-[12px]" />
          {data?.locationName ?? "위치 확인 중"}
        </span>
      </div>
      {error ? <span className="hidden text-caption-3 text-sub-3 lg:inline">{error}</span> : null}
    </div>
  );
}
