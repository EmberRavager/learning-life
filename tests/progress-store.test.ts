
import { beforeEach, describe, expect, it } from "vitest";
import { useProgressStore, GRAPH_STORAGE_KEY, COURSE_STORAGE_KEY } from "../src/shared/state/progress";

describe("legacy-compatible progress persistence", () => {
  beforeEach(() => {
    localStorage.clear();
    useProgressStore.setState({
      graph: {},
      course: { completed: [], notes: {}, labDone: [] }
    });
  });

  it("writes graph notes using the existing storage key and raw JSON shape", () => {
    useProgressStore.getState().setPersonalNote("os-process-thread", "进程与线程的区别");
    const stored = JSON.parse(localStorage.getItem(GRAPH_STORAGE_KEY) || "{}");
    expect(stored.personal["os-process-thread"]).toBe("进程与线程的区别");
    expect(stored.state).toBeUndefined();
  });

  it("writes practice state without replacing unrelated graph fields", () => {
    useProgressStore.setState({ graph: { statuses: { python: "mastered" } } });
    useProgressStore.getState().togglePractice("os-process-thread", 0, true);
    const stored = JSON.parse(localStorage.getItem(GRAPH_STORAGE_KEY) || "{}");
    expect(stored.statuses.python).toBe("mastered");
    expect(stored.practice["os-process-thread"][0]).toBe(true);
  });

  it("preserves the existing course progress storage format", () => {
    useProgressStore.getState().setCourseNote("l01", "系统视角");
    useProgressStore.getState().markCourseItem("l01", true);
    const stored = JSON.parse(localStorage.getItem(COURSE_STORAGE_KEY) || "{}");
    expect(stored.notes.l01).toBe("系统视角");
    expect(stored.completed).toContain("l01");
    expect(st.state).toBeUndefined();
  });
});
