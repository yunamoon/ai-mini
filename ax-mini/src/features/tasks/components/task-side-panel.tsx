"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useTaskStore } from "@/features/tasks/store/task.store";
import type { TaskItem, TaskStatus } from "@/shared/types/task";

const statusOptions: Array<{
  value: TaskStatus;
  label: string;
  badge: string;
  columnTone: string;
}> = [
  {
    value: "planned",
    label: "🟡 진행예정",
    badge: "bg-warning/20 text-main",
    columnTone: "border-t-4 border-warning"
  },
  {
    value: "in_progress",
    label: "🔵 진행중",
    badge: "bg-primary-100 text-primary-800",
    columnTone: "border-t-4 border-primary-500"
  },
  {
    value: "done",
    label: "🟢 진행완료",
    badge: "bg-safe/20 text-safe",
    columnTone: "border-t-4 border-safe"
  }
];

function labelByStatus(status: TaskStatus) {
  return statusOptions.find((item) => item.value === status) ?? statusOptions[0];
}

function firstLine(text: string) {
  const value = text.replace(/\n/g, " ").trim();
  if (!value) return "내용 없음";
  return value.length > 60 ? `${value.slice(0, 60)}...` : value;
}

const statusKeys: TaskStatus[] = ["planned", "in_progress", "done"];

export function TaskSidePanel() {
  const selectedDateKey = useTaskStore((state) => state.selectedDateKey);
  const isCreateModalOpen = useTaskStore((state) => state.isCreateModalOpen);
  const openCreateModal = useTaskStore((state) => state.openCreateModal);
  const closeCreateModal = useTaskStore((state) => state.closeCreateModal);
  const tasks = useTaskStore((state) => state.tasks);
  const addTask = useTaskStore((state) => state.addTask);
  const updateTaskStatus = useTaskStore((state) => state.updateTaskStatus);
  const updateTask = useTaskStore((state) => state.updateTask);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<TaskStatus>("planned");
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailMode, setDetailMode] = useState<"view" | "edit">("view");
  const [detailTaskId, setDetailTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editStatus, setEditStatus] = useState<TaskStatus>("planned");
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<TaskStatus | null>(null);
  const [columnOpen, setColumnOpen] = useState<Record<TaskStatus, boolean>>({
    planned: false,
    in_progress: false,
    done: false
  });
  const prevCountsRef = useRef<Record<TaskStatus, number>>({
    planned: 0,
    in_progress: 0,
    done: 0
  });
  const prevDateKeyRef = useRef(selectedDateKey);

  const tasksOfDate = useMemo(
    () => tasks.filter((task) => task.dateKey === selectedDateKey),
    [tasks, selectedDateKey]
  );

  const tasksByStatus = useMemo(() => {
    return tasksOfDate.reduce<Record<TaskStatus, TaskItem[]>>(
      (acc, task) => {
        acc[task.status].push(task);
        return acc;
      },
      {
        planned: [],
        in_progress: [],
        done: []
      }
    );
  }, [tasksOfDate]);

  const detailTask = useMemo(
    () => tasksOfDate.find((task) => task.id === detailTaskId) ?? null,
    [tasksOfDate, detailTaskId]
  );

  useEffect(() => {
    setIsDetailModalOpen(false);
    setDetailTaskId(null);
    setDetailMode("view");
  }, [selectedDateKey]);

  useEffect(() => {
    const counts: Record<TaskStatus, number> = {
      planned: tasksByStatus.planned.length,
      in_progress: tasksByStatus.in_progress.length,
      done: tasksByStatus.done.length
    };
    const isDateChanged = prevDateKeyRef.current !== selectedDateKey;

    setColumnOpen((prev) => {
      const next = { ...prev };
      for (const key of statusKeys) {
        if (isDateChanged) {
          next[key] = counts[key] > 0;
          continue;
        }
        if (counts[key] === 0) {
          next[key] = false;
          continue;
        }
        if (prevCountsRef.current[key] === 0 && counts[key] > 0) {
          next[key] = true;
        }
      }
      return next;
    });

    prevCountsRef.current = counts;
    prevDateKeyRef.current = selectedDateKey;
  }, [selectedDateKey, tasksByStatus]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    addTask({
      title,
      content,
      status,
      dateKey: selectedDateKey
    });
    setTitle("");
    setContent("");
    setStatus("planned");
    closeCreateModal();
  };

  const openDetailModal = (task: TaskItem) => {
    setDetailTaskId(task.id);
    setEditTitle(task.title);
    setEditContent(task.content);
    setEditStatus(task.status);
    setDetailMode("view");
    setIsDetailModalOpen(true);
  };

  const openDetailEditMode = () => {
    if (!detailTask) return;
    setEditTitle(detailTask.title);
    setEditContent(detailTask.content);
    setEditStatus(detailTask.status);
    setDetailMode("edit");
  };

  const onSubmitEdit = (event: FormEvent) => {
    event.preventDefault();
    if (!detailTask) return;
    updateTask(detailTask.id, {
      title: editTitle,
      content: editContent,
      status: editStatus
    });
    setDetailMode("view");
  };

  const handleDropToColumn = (status: TaskStatus, taskIdFromDrop?: string) => {
    const taskId = taskIdFromDrop || draggingTaskId;
    if (!taskId) return;
    setColumnOpen((prev) => ({
      ...prev,
      [status]: true
    }));
    updateTaskStatus(taskId, status);
    setDraggingTaskId(null);
    setDragOverStatus(null);
  };

  return (
    <aside className="relative flex h-full min-w-[320px] flex-col bg-white">
      <div className="border-b border-line-1 px-4 py-3">
        <h2 className="text-title-5 font-semibold text-main">업무 패널</h2>
        <p className="mt-1 text-caption-1 text-sub-2">선택 날짜: {selectedDateKey}</p>
      </div>

      <div className="flex-1 overflow-auto px-4 py-3">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-body-2 font-semibold text-main">칸반 보드</h3>
          <button
            type="button"
            className="rounded bg-primary-500 px-3 py-1.5 text-button-3 text-white"
            onClick={() => openCreateModal()}
          >
            업무 등록
          </button>
        </div>

        <div className="flex flex-col gap-2 pb-2">
          {statusOptions.map((column) => {
            const items = tasksByStatus[column.value];
            return (
              <section
                key={column.value}
                className={`w-full overflow-hidden rounded-lg border border-line-1 bg-bg-1 transition-all duration-200 ${column.columnTone} ${
                  columnOpen[column.value] ? "min-h-[220px] p-2" : "min-h-0 p-2"
                } ${dragOverStatus === column.value ? "ring-2 ring-primary-300" : ""
                }`}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragOverStatus(column.value);
                }}
                onDragLeave={() => {
                  if (dragOverStatus === column.value) {
                    setDragOverStatus(null);
                  }
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  const taskId = event.dataTransfer.getData("text/plain");
                  handleDropToColumn(column.value, taskId);
                }}
              >
                <div className={`${columnOpen[column.value] ? "mb-2" : ""} flex items-center justify-between`}>
                  <div className="flex items-center gap-2">
                    <p className="text-caption-1 font-semibold text-sub-1">{column.label}</p>
                    <span className="rounded bg-white px-2 py-0.5 text-caption-3 text-sub-2">{items.length}</span>
                  </div>
                  <button
                    type="button"
                    className="rounded border border-line-2 bg-white px-2 py-0.5 text-caption-3 text-sub-2"
                    onClick={() =>
                      setColumnOpen((prev) => ({
                        ...prev,
                        [column.value]: !prev[column.value]
                      }))
                    }
                  >
                    {columnOpen[column.value] ? "닫기" : "열기"}
                  </button>
                </div>

                {columnOpen[column.value] ? (
                  <div className="max-h-[360px] space-y-2 overflow-auto pr-1">
                    {items.length === 0 ? (
                      <p className="rounded border border-line-1 bg-white px-2 py-1.5 text-caption-2 text-sub-3">
                        업무 없음
                      </p>
                    ) : (
                      items.map((task) => {
                        const statusMeta = labelByStatus(task.status);
                        return (
                          <article
                            key={task.id}
                            className="rounded-md border border-line-1 bg-white p-2 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow"
                            draggable
                            onDragStart={(event) => {
                              setDraggingTaskId(task.id);
                              event.dataTransfer.effectAllowed = "move";
                              event.dataTransfer.setData("text/plain", task.id);
                            }}
                            onDragEnd={() => {
                              setDraggingTaskId(null);
                              setDragOverStatus(null);
                            }}
                            onDoubleClick={() => openDetailModal(task)}
                          >
                            <div className="mb-1 flex items-start justify-between gap-2">
                              <p className="text-body-4 font-medium text-main">{task.title}</p>
                              <span className={`rounded px-1.5 py-0.5 text-caption-3 ${statusMeta.badge}`}>
                                {statusMeta.label}
                              </span>
                            </div>

                            <p className="mb-2 text-caption-2 text-sub-2">{firstLine(task.content)}</p>

                            <p className="text-caption-3 text-sub-3">더블클릭하여 상세보기</p>
                          </article>
                        );
                      })
                    )}
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>
      </div>

      {isCreateModalOpen ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/45 p-4" onClick={closeCreateModal}>
          <div
            className="w-full max-w-lg rounded-2xl border border-line-1 bg-white p-5 shadow-custom-black"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-title-5 font-semibold text-main">새 업무 등록</h3>
              </div>
              <button
                type="button"
                className="rounded-md border border-line-2 px-2 py-1 text-caption-2"
                onClick={closeCreateModal}
              >
                닫기
              </button>
            </div>

            <form className="space-y-3" onSubmit={onSubmit}>
              <div className="space-y-1">
                <label className="block text-caption-1 text-sub-2" htmlFor="task-title">
                  업무 제목 (필수)
                </label>
                <input
                  id="task-title"
                  className="w-full rounded-md border border-line-2 px-3 py-2 text-body-3 outline-none focus:border-primary-400"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="업무 제목을 입력하세요"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block text-caption-1 text-sub-2" htmlFor="task-content">
                  업무 내용 (Markdown)
                </label>
                <textarea
                  id="task-content"
                  className="h-32 w-full rounded-md border border-line-2 px-3 py-2 text-body-3 outline-none focus:border-primary-400"
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  placeholder={"# 제목\n- 항목\n```ts\ncode\n```"}
                />
                <p className="text-caption-3 text-sub-3">Markdown 문법으로 내용을 작성할 수 있습니다.</p>
              </div>

              <div className="space-y-1">
                <label className="block text-caption-1 text-sub-2" htmlFor="task-status">
                  상태
                </label>
                <select
                  id="task-status"
                  className="w-full rounded-md border border-line-2 bg-white px-3 py-2 text-body-3 outline-none focus:border-primary-400"
                  value={status}
                  onChange={(event) => setStatus(event.target.value as TaskStatus)}
                >
                  {statusOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <button className="w-full rounded-md bg-primary-500 px-3 py-2.5 text-button-2 text-white" type="submit">
                업무 등록
              </button>
            </form>
          </div>
        </div>
      ) : null}

      {isDetailModalOpen && detailTask ? (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-4"
          onClick={() => {
            setIsDetailModalOpen(false);
            setDetailMode("view");
          }}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-line-1 bg-white p-5 shadow-custom-black"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-title-5 font-semibold text-main">업무 상세</h3>
              <button
                type="button"
                className="rounded-md border border-line-2 px-2 py-1 text-caption-2"
                onClick={() => {
                  setIsDetailModalOpen(false);
                  setDetailMode("view");
                }}
              >
                닫기
              </button>
            </div>

            {detailMode === "view" ? (
              <div className="space-y-3">
                <div className="rounded-md border border-line-1 bg-bg-1 p-3">
                  <p className="text-caption-1 text-sub-2">제목</p>
                  <p className="mt-1 text-body-2 font-semibold text-main">{detailTask.title}</p>
                </div>

                <div className="rounded-md border border-line-1 bg-bg-1 p-3">
                  <p className="text-caption-1 text-sub-2">상태</p>
                  <p className="mt-1 text-body-3 text-main">{labelByStatus(detailTask.status).label}</p>
                </div>

                <div className="rounded-md border border-line-1 bg-bg-1 p-3">
                  <p className="text-caption-1 text-sub-2">내용</p>
                  <p className="mt-1 whitespace-pre-wrap text-body-3 text-main">{detailTask.content || "내용 없음"}</p>
                </div>

                <button
                  type="button"
                  className="w-full rounded-md bg-primary-500 px-3 py-2.5 text-button-2 text-white"
                  onClick={openDetailEditMode}
                >
                  수정
                </button>
              </div>
            ) : (
              <form className="space-y-3" onSubmit={onSubmitEdit}>
                <div className="space-y-1">
                  <label className="block text-caption-1 text-sub-2" htmlFor="edit-task-title">
                    업무 제목 (필수)
                  </label>
                  <input
                    id="edit-task-title"
                    className="w-full rounded-md border border-line-2 px-3 py-2 text-body-3"
                    value={editTitle}
                    onChange={(event) => setEditTitle(event.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-caption-1 text-sub-2" htmlFor="edit-task-content">
                    업무 내용 (Markdown)
                  </label>
                  <textarea
                    id="edit-task-content"
                    className="h-32 w-full rounded-md border border-line-2 px-3 py-2 text-body-3"
                    value={editContent}
                    onChange={(event) => setEditContent(event.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-caption-1 text-sub-2" htmlFor="edit-task-status">
                    상태
                  </label>
                  <select
                    id="edit-task-status"
                    className="w-full rounded-md border border-line-2 bg-white px-3 py-2 text-body-3"
                    value={editStatus}
                    onChange={(event) => setEditStatus(event.target.value as TaskStatus)}
                  >
                    {statusOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2">
                  <button className="flex-1 rounded-md bg-primary-500 px-3 py-2.5 text-button-2 text-white" type="submit">
                    수정 저장
                  </button>
                  <button
                    className="flex-1 rounded-md border border-line-2 px-3 py-2.5 text-button-2 text-main"
                    type="button"
                    onClick={() => setDetailMode("view")}
                  >
                    취소
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </aside>
  );
}
