"use client";

import { FormEvent, useMemo, useState } from "react";
import { Card } from "@/shared/ui/card";
import { useKanbanStore } from "@/features/kanban/store/kanban.store";
import type { TodoStatus } from "@/shared/types/todo";

const columns: Array<{ key: TodoStatus; label: string }> = [
  { key: "todo", label: "할 일" },
  { key: "in_progress", label: "진행 중" },
  { key: "done", label: "완료" }
];

export function KanbanBoard() {
  const createTodo = useKanbanStore((state) => state.createTodo);
  const deleteTodo = useKanbanStore((state) => state.deleteTodo);
  const moveTodo = useKanbanStore((state) => state.moveTodo);
  const [title, setTitle] = useState("");

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    createTodo(title);
    setTitle("");
  };

  return (
    <Card className="p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-title-4 font-semibold text-main">칸반 할 일</h2>
      </div>

      <form className="mb-4 flex gap-2" onSubmit={onSubmit}>
        <input
          className="h-10 flex-1 rounded-lg border border-line-2 px-3 text-body-2 outline-none focus:border-primary-500"
          placeholder="새 할 일을 입력하세요"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <button
          className="h-10 rounded-lg bg-primary-500 px-4 text-button-2 font-medium text-white"
          type="submit"
        >
          추가
        </button>
      </form>

      <div className="grid gap-3 lg:grid-cols-3">
        {columns.map((column) => (
          <KanbanColumn
            key={column.key}
            status={column.key}
            label={column.label}
            onDelete={deleteTodo}
            onDropTodo={moveTodo}
          />
        ))}
      </div>
    </Card>
  );
}

type KanbanColumnProps = {
  status: TodoStatus;
  label: string;
  onDelete: (id: string) => void;
  onDropTodo: (todoId: string, targetStatus: TodoStatus, targetIndex: number) => void;
};

function KanbanColumn({ status, label, onDelete, onDropTodo }: KanbanColumnProps) {
  const allTodos = useKanbanStore((state) => state.todos);
  const todos = useMemo(() => allTodos.filter((todo) => todo.status === status), [allTodos, status]);

  return (
    <div
      className="min-h-48 rounded-lg border border-line-1 bg-bg-1 p-3"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        const todoId = event.dataTransfer.getData("text/plain");
        onDropTodo(todoId, status, todos.length);
      }}
    >
      <p className="mb-2 text-body-3 font-semibold text-sub-1">{label}</p>
      <div className="space-y-2">
        {todos.map((todo, index) => (
          <article
            key={todo.id}
            className="cursor-grab rounded-md border border-line-2 bg-white p-3"
            draggable
            onDragStart={(event) => {
              event.dataTransfer.setData("text/plain", todo.id);
              event.dataTransfer.effectAllowed = "move";
            }}
            onDrop={(event) => {
              event.preventDefault();
              const todoId = event.dataTransfer.getData("text/plain");
              onDropTodo(todoId, status, index);
            }}
            onDragOver={(event) => event.preventDefault()}
          >
            <p className="text-body-2 font-medium text-main">{todo.title}</p>
            {todo.dueDate ? <p className="mt-1 text-caption-2 text-sub-2">마감일 {todo.dueDate}</p> : null}
            <button
              className="mt-2 text-caption-2 text-error"
              onClick={() => onDelete(todo.id)}
              type="button"
            >
              삭제
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
