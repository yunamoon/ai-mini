"use client";

import { useState } from "react";
import { Card } from "@/shared/ui/card";
import { STORAGE_KEYS } from "@/shared/storage/keys";
import { storageAdapter } from "@/shared/storage/local-storage";

type WeatherData = {
  summary: string;
  temperatureC: number;
  fetchedAt: string;
  expiresAt: string;
};

const ttlMs = 10 * 60 * 1000;

function nowIso() {
  return new Date().toISOString();
}

export function WeatherWidget() {
  const [state, setState] = useState<"idle" | "loading" | "error" | "ready">("idle");
  const [message, setMessage] = useState("위치 기반 날씨를 확인하세요.");

  const onFetch = () => {
    const cached = storageAdapter.read<WeatherData>(STORAGE_KEYS.weatherSnapshot);
    if (cached && new Date(cached.data.expiresAt).getTime() > Date.now()) {
      setState("ready");
      setMessage(`${cached.data.summary} ${cached.data.temperatureC.toFixed(1)}°C (캐시)`);
      return;
    }

    if (!navigator.geolocation) {
      setState("error");
      setMessage("위치 기능을 지원하지 않는 브라우저입니다.");
      return;
    }

    setState("loading");
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code`;

        try {
          const response = await fetch(url);
          const json = await response.json();
          const temp = Number(json?.current?.temperature_2m ?? 0);
          const code = Number(json?.current?.weather_code ?? -1);
          const summary = `날씨 코드 ${code}`;

          const payload: WeatherData = {
            summary,
            temperatureC: temp,
            fetchedAt: nowIso(),
            expiresAt: new Date(Date.now() + ttlMs).toISOString()
          };

          storageAdapter.write(STORAGE_KEYS.weatherSnapshot, {
            version: 1,
            updatedAt: nowIso(),
            data: payload
          });

          setState("ready");
          setMessage(`${summary} ${temp.toFixed(1)}°C`);
        } catch {
          setState("error");
          setMessage("날씨 조회에 실패했습니다. 다시 시도해주세요.");
        }
      },
      () => {
        setState("error");
        setMessage("위치 권한이 필요합니다. 권한을 허용한 뒤 다시 시도해주세요.");
      }
    );
  };

  return (
    <Card className="p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-title-4 font-semibold text-main">날씨</h2>
        <button
          className="rounded-lg border border-line-2 px-3 py-1 text-button-3"
          type="button"
          onClick={onFetch}
          disabled={state === "loading"}
        >
          {state === "loading" ? "불러오는 중" : "새로고침"}
        </button>
      </div>

      <p className={`mt-3 text-body-3 ${state === "error" ? "text-error" : "text-sub-1"}`}>{message}</p>
    </Card>
  );
}
