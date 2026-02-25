import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { STORAGE_KEYS } from "@/shared/storage/keys";
import type { Todo, TodoStatus } from "@/shared/types/todo";

const statuses: TodoStatus[] = ["todo", "in_progress", "done"];

type KanbanState = {
  todos: Todo[];
  createTodo: (title: string, dueDate?: string) => void;
  deleteTodo: (id: string) => void;
  moveTodo: (todoId: string, targetStatus: TodoStatus, targetIndex: number) => void;
};

type PersistedKanbanState = {
  todos: Todo[];
};

const now = () => new Date().toISOString();

const makeId = () => `todo_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

export const useKanbanStore = create<KanbanState>()(
  persist(
    (set, get) => ({
      todos: [],
      createTodo: (title, dueDate) => {
        const value = title.trim();
        if (!value) return;

        const date = now();
        const todo: Todo = {
          id: makeId(),
          title: value,
          dueDate,
          status: "todo",
          createdAt: date,
          updatedAt: date
        };

        set({ todos: [todo, ...get().todos] });
      },
      deleteTodo: (id) => {
        set({ todos: get().todos.filter((todo) => todo.id !== id) });
      },
      moveTodo: (todoId, targetStatus, targetIndex) => {
        const currentTodos = get().todos;
        const moving = currentTodos.find((todo) => todo.id === todoId);
        if (!moving || !statuses.includes(targetStatus)) return;

        const updated = { ...moving, status: targetStatus, updatedAt: now() };
        const rest = currentTodos.filter((todo) => todo.id !== todoId);
        const targetGroup = rest.filter((todo) => todo.status === targetStatus);
        const otherGroup = rest.filter((todo) => todo.status !== targetStatus);

        const safeIndex = Math.max(0, Math.min(targetIndex, targetGroup.length));
        const reorderedTarget = [
          ...targetGroup.slice(0, safeIndex),
          updated,
          ...targetGroup.slice(safeIndex)
        ];

        set({ todos: [...otherGroup, ...reorderedTarget] });
      }
    }),
    {
      name: STORAGE_KEYS.kanbanTodos,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted, version) => {
        if (version < 1) {
          return { todos: [] } as PersistedKanbanState;
        }
        return persisted as PersistedKanbanState;
      },
      partialize: (state) => ({ todos: state.todos } as PersistedKanbanState)
    }
  )
);
