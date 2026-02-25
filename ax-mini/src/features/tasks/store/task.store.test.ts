import { beforeEach, describe, expect, it } from "vitest";
import { useTaskStore } from "@/features/tasks/store/task.store";

const BASE_DATE = "2026-02-23";

function resetStore() {
  useTaskStore.setState({
    tasks: [],
    selectedDateKey: BASE_DATE,
    isCreateModalOpen: false
  });
}

describe("useTaskStore", () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetStore();
  });

  it("공백 제목 업무는 등록하지 않는다", () => {
    useTaskStore.getState().addTask({
      title: "   ",
      content: "내용",
      status: "planned",
      dateKey: BASE_DATE
    });

    expect(useTaskStore.getState().tasks).toHaveLength(0);
  });

  it("업무 등록 시 제목 trim 후 저장한다", () => {
    useTaskStore.getState().addTask({
      title: "  테스트 업무  ",
      content: "본문",
      status: "planned",
      dateKey: BASE_DATE
    });

    const tasks = useTaskStore.getState().tasks;
    expect(tasks).toHaveLength(1);
    expect(tasks[0]?.title).toBe("테스트 업무");
    expect(tasks[0]?.status).toBe("planned");
    expect(tasks[0]?.dateKey).toBe(BASE_DATE);
  });

  it("상태 업데이트 시 대상 업무만 변경한다", () => {
    const state = useTaskStore.getState();
    state.addTask({ title: "A", content: "", status: "planned", dateKey: BASE_DATE });
    state.addTask({ title: "B", content: "", status: "planned", dateKey: BASE_DATE });

    const [first, second] = useTaskStore.getState().tasks;
    useTaskStore.getState().updateTaskStatus(second.id, "done");

    const updated = useTaskStore.getState().tasks;
    expect(updated.find((task) => task.id === second.id)?.status).toBe("done");
    expect(updated.find((task) => task.id === first.id)?.status).toBe("planned");
  });

  it("openCreateModal 호출 시 모달을 열고 날짜를 변경한다", () => {
    useTaskStore.getState().openCreateModal("2026-02-24");

    const state = useTaskStore.getState();
    expect(state.isCreateModalOpen).toBe(true);
    expect(state.selectedDateKey).toBe("2026-02-24");
  });
});
