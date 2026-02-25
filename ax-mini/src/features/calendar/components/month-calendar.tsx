"use client";

import { useMemo, useState } from "react";
import { useTaskStore } from "@/features/tasks/store/task.store";
import type { TaskItem, TaskStatus } from "@/shared/types/task";

const statusTone: Record<TaskStatus, string> = {
  planned: "bg-warning/15 border-warning/40",
  in_progress: "bg-primary-100 border-primary-300",
  done: "bg-safe/15 border-safe/40"
};

function formatDateKey(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createMonthGrid(target: Date) {
  const start = new Date(target.getFullYear(), target.getMonth(), 1);
  const end = new Date(target.getFullYear(), target.getMonth() + 1, 0);
  const startDay = start.getDay();
  const totalDays = end.getDate();
  const cells: Array<Date | null> = [];

  for (let i = 0; i < startDay; i += 1) cells.push(null);
  for (let day = 1; day <= totalDays; day += 1) {
    cells.push(new Date(target.getFullYear(), target.getMonth(), day));
  }
  while (cells.length % 7 !== 0) cells.push(null);

  return cells;
}

function taskPreview(tasks: TaskItem[]) {
  return tasks.slice(0, 2);
}

export function MonthCalendar() {
  const tasks = useTaskStore((state) => state.tasks);
  const selectedDateKey = useTaskStore((state) => state.selectedDateKey);
  const setSelectedDateKey = useTaskStore((state) => state.setSelectedDateKey);
  const openCreateModal = useTaskStore((state) => state.openCreateModal);
  const [cursor, setCursor] = useState(() => new Date());

  const groupedByDate = useMemo(() => {
    return tasks.reduce<Record<string, TaskItem[]>>((acc, task) => {
      if (!acc[task.dateKey]) {
        acc[task.dateKey] = [];
      }
      acc[task.dateKey].push(task);
      return acc;
    }, {});
  }, [tasks]);

  const cells = useMemo(() => createMonthGrid(cursor), [cursor]);
  const title = `${cursor.getFullYear()}년 ${cursor.getMonth() + 1}월`;

  return (
    <section className="flex h-full min-w-0 flex-col rounded-xl bg-white">
      <div className="flex items-center justify-between border-b border-line-1 px-4 py-3">
        <h2 className="text-title-4 font-semibold text-main">월간 캘린더</h2>
        <div className="flex items-center gap-2">
          <button
            className="rounded-md border border-line-2 px-3 py-1 text-body-3"
            type="button"
            onClick={() => setCursor((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))}
          >
            이전
          </button>
          <span className="text-body-2 font-medium text-main">{title}</span>
          <button
            className="rounded-md border border-line-2 px-3 py-1 text-body-3"
            type="button"
            onClick={() => setCursor((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))}
          >
            다음
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 px-4 py-3 text-center text-caption-2 text-sub-2">
        {"일월화수목금토".split("").map((day) => (
          <div key={day}>{day}</div>
        ))}
      </div>

      <div className="grid flex-1 grid-cols-7 gap-2 overflow-auto px-4 pb-4">
        {cells.map((cell, index) => {
          if (!cell) {
            return <div key={`empty-${index}`} className="min-h-[130px] rounded-md bg-bg-1" />;
          }

          const key = formatDateKey(cell);
          const tasksOfDay = groupedByDate[key] ?? [];
          const isSelected = selectedDateKey === key;

          return (
            <div
              key={key}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedDateKey(key)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setSelectedDateKey(key);
                }
              }}
              className={`min-h-[130px] rounded-md border p-2 text-left transition-colors ${
                isSelected ? "border-primary-500 bg-primary-50" : "border-line-1 bg-white hover:border-primary-200"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-body-4 font-semibold text-main">{cell.getDate()}</p>
                {isSelected ? (
                  <button
                    type="button"
                    className="rounded border border-line-2 bg-white px-1.5 py-0.5 text-caption-2 text-sub-1"
                    onClick={(event) => {
                      event.stopPropagation();
                      openCreateModal(key);
                    }}
                    aria-label={`${key} 업무 등록`}
                  >
                    +
                  </button>
                ) : null}
              </div>

              {tasksOfDay.length > 0 ? (
                <div className="mt-1 space-y-1">
                  {taskPreview(tasksOfDay).map((task) => (
                    <div
                      key={task.id}
                      className={`rounded border px-1.5 py-1 text-caption-3 text-main ${statusTone[task.status]}`}
                    >
                      {task.title.length > 12 ? `${task.title.slice(0, 12)}...` : task.title}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-caption-3 text-sub-3">등록된 업무 없음</p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
