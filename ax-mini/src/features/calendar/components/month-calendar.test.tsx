import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { MonthCalendar } from "@/features/calendar/components/month-calendar";
import { useTaskStore } from "@/features/tasks/store/task.store";

function todayKey() {
  const date = new Date();
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, "0");
  const d = `${date.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${d}`;
}

describe("MonthCalendar", () => {
  beforeEach(() => {
    const dateKey = todayKey();
    useTaskStore.setState({
      tasks: [
        {
          id: "task_1",
          title: "오늘 업무",
          content: "",
          status: "planned",
          dateKey,
          createdAt: "2026-02-23T00:00:00.000Z",
          updatedAt: "2026-02-23T00:00:00.000Z"
        }
      ],
      selectedDateKey: dateKey,
      isCreateModalOpen: false
    });
  });

  it("선택된 날짜 셀에서만 업무 등록 버튼을 노출한다", () => {
    const dateKey = todayKey();
    render(<MonthCalendar />);

    expect(screen.getByRole("heading", { name: "월간 캘린더" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: `${dateKey} 업무 등록` })).toBeInTheDocument();
  });

  it("날짜 셀의 + 버튼 클릭 시 등록 모달 상태를 연다", () => {
    const dateKey = todayKey();
    render(<MonthCalendar />);
    fireEvent.click(screen.getByRole("button", { name: `${dateKey} 업무 등록` }));

    const state = useTaskStore.getState();
    expect(state.isCreateModalOpen).toBe(true);
    expect(state.selectedDateKey).toBe(dateKey);
  });
});
