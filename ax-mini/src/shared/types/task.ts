export type TaskStatus = "planned" | "in_progress" | "done";

export type TaskItem = {
  id: string;
  title: string;
  content: string;
  dateKey: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
};
