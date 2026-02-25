export type TodoStatus = "todo" | "in_progress" | "done";

export type Todo = {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  status: TodoStatus;
  createdAt: string;
  updatedAt: string;
};

export type PersistEnvelope<T> = {
  version: number;
  updatedAt: string;
  data: T;
};
