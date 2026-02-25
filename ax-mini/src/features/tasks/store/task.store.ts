import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { TaskItem, TaskStatus } from "@/shared/types/task";

const TASK_STORAGE_KEY = "axmini:calendar:tasks";
const DATE_STORAGE_KEY = "axmini:calendar:selected-date";

type TaskState = {
  tasks: TaskItem[];
  selectedDateKey: string;
  isCreateModalOpen: boolean;
  setSelectedDateKey: (dateKey: string) => void;
  openCreateModal: (dateKey?: string) => void;
  closeCreateModal: () => void;
  addTask: (payload: { title: string; content: string; status: TaskStatus; dateKey?: string }) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  updateTask: (taskId: string, payload: { title: string; content: string; status: TaskStatus }) => void;
};

type PersistedTaskState = {
  tasks: TaskItem[];
  selectedDateKey: string;
};

function nowIso() {
  return new Date().toISOString();
}

function dateKeyToday() {
  const date = new Date();
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, "0");
  const d = `${date.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function makeId() {
  return `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: [],
      selectedDateKey: dateKeyToday(),
      isCreateModalOpen: false,
      setSelectedDateKey: (dateKey) => {
        set({ selectedDateKey: dateKey });
      },
      openCreateModal: (dateKey) => {
        set({
          selectedDateKey: dateKey ?? get().selectedDateKey,
          isCreateModalOpen: true
        });
      },
      closeCreateModal: () => {
        set({ isCreateModalOpen: false });
      },
      addTask: ({ title, content, status, dateKey }) => {
        const cleanTitle = title.trim();
        if (!cleanTitle) return;

        const current = nowIso();
        const item: TaskItem = {
          id: makeId(),
          title: cleanTitle,
          content,
          status,
          dateKey: dateKey ?? get().selectedDateKey,
          createdAt: current,
          updatedAt: current
        };

        set({ tasks: [item, ...get().tasks] });
      },
      updateTaskStatus: (taskId, status) => {
        const current = nowIso();
        set({
          tasks: get().tasks.map((task) =>
            task.id === taskId
              ? {
                  ...task,
                  status,
                  updatedAt: current
                }
              : task
          )
        });
      },
      updateTask: (taskId, payload) => {
        const cleanTitle = payload.title.trim();
        if (!cleanTitle) return;

        const current = nowIso();
        set({
          tasks: get().tasks.map((task) =>
            task.id === taskId
              ? {
                  ...task,
                  title: cleanTitle,
                  content: payload.content,
                  status: payload.status,
                  updatedAt: current
                }
              : task
          )
        });
      }
    }),
    {
      name: TASK_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      version: 1,
      migrate: (persisted) => persisted as PersistedTaskState,
      partialize: (state) => ({
        tasks: state.tasks,
        selectedDateKey: state.selectedDateKey
      })
    }
  )
);

if (typeof window !== "undefined") {
  const savedDate = window.localStorage.getItem(DATE_STORAGE_KEY);
  if (savedDate) {
    try {
      const parsed = JSON.parse(savedDate) as { selectedDateKey?: string };
      if (parsed.selectedDateKey) {
        useTaskStore.setState({ selectedDateKey: parsed.selectedDateKey });
      }
    } catch {
      // ignore
    }
  }

  useTaskStore.subscribe((state) => {
    window.localStorage.setItem(DATE_STORAGE_KEY, JSON.stringify({ selectedDateKey: state.selectedDateKey }));
  });
}
