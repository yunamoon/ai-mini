"use client";

import Image from "next/image";
import { MonthCalendar } from "@/features/calendar/components/month-calendar";
import { TaskSidePanel } from "@/features/tasks/components/task-side-panel";
import { HeaderWeatherWidget } from "@/features/weather/components/header-weather-widget";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-bg-1">
      <header className="sticky top-0 z-20 h-header border-b border-line-1 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-full w-full max-w-max_width items-center justify-between px-4 sm:px-6">
          <h1 className="flex items-center">
            <Image src="/gongdo-logo.png" alt="공도 로고" width={120} height={32} className="h-8 w-auto" priority />
          </h1>
          <HeaderWeatherWidget />
        </div>
      </header>

      <section className="mx-auto h-[calc(100vh-84px)] w-full max-w-max_width px-4 py-4 sm:px-6">
        <div className="flex h-full overflow-hidden rounded-xl border border-line-1 bg-white shadow-custom-black">
          <div className="h-full min-w-0 flex-1 md:basis-4/5">
            <MonthCalendar />
          </div>
          <div className="h-full w-full shrink-0 border-l border-line-1 md:basis-1/5">
            <TaskSidePanel />
          </div>
        </div>
      </section>
    </main>
  );
}
