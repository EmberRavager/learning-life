
import { create } from "zustand";
import type { CourseProgress, GraphProgress, Topic } from "../../types";

export const GRAPH_STORAGE_KEY = "physical-ai-knowledge-map-v1";
export const COURSE_STORAGE_KEY = "cs107-field-notes-v1";

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

function saveStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error("Unable to persist learning progress", error);
  }
}

interface ProgressState {
  graph: GraphProgress;
  course: CourseProgress;
  togglePractice: (topicId: string, index: number, checked: boolean) => void;
  markMastered: (topic: Topic) => void;
  setPersonalNote: (topicId: string, value: string) => void;
  setMilestone: (id: string, checked: boolean) => void;
  setLastNote: (id: string) => void;
  setCourseNote: (id: string, value: string) => void;
  markCourseItem: (id: string, completed: boolean, lab?: boolean) => void;
  setLastLesson: (id: string) => void;
}

export const useProgressStore = create<ProgressState>((set, get) => ({
  graph: readStorage<GraphProgress>(GRAPH_STORAGE_KEY, {}),
  course: readStorage<CourseProgress>(COURSE_STORAGE_KEY, { completed: [], notes: {}, labDone: [] }),

  togglePractice: (topicId, index, checked) => {
    const graph = { ...get().graph };
    graph.practice = { ...(graph.practice || {}) };
    graph.practice[topicId] = { ...(graph.practice[topicId] || {}) };
    graph.practice[topicId][index] = checked;
    if (!Object.values(graph.practice[topicId]).some(Boolean) && graph.verified) {
      delete graph.verified[topicId];
    }
    saveStorage(GRAPH_STORAGE_KEY, graph);
    set({ graph });
  },

  markMastered: (topic) => {
    const graph = { ...get().graph };
    graph.statuses = { ...(graph.statuses || {}) };
    graph.prior = { ...(graph.prior || {}) };
    if (graph.statuses[topic.id] === "mastered") {
      graph.statuses[topic.id] = graph.prior[topic.id] || topic.status || "todo";
    } else {
      graph.prior[topic.id] = graph.statuses[topic.id] || topic.status || "todo";
      graph.statuses[topic.id] = "mastered";
    }
    if (graph.verified) delete graph.verified[topic.id];
    saveStorage(GRAPH_STORAGE_KEY, graph);
    set({ graph });
  },

  setPersonalNote: (topicId, value) => {
    const graph = { ...get().graph, personal: { ...(get().graph.personal || {}), [topicId]: value } };
    saveStorage(GRAPH_STORAGE_KEY, graph);
    set({ graph });
  },

  setMilestone: (id, checked) => {
    const graph = { ...get().graph, milestones: { ...(get().graph.milestones || {}), [id]: checked } };
    saveStorage(GRAPH_STORAGE_KEY, graph);
    set({ graph });
  },

  setLastNote: (id) => {
    const graph = { ...get().graph, lastNote: id };
    saveStorage(GRAPH_STORAGE_KEY, graph);
    set({ graph });
  },

  setCourseNote: (id, value) => {
    const course = { ...get().course, notes: { ...(get().course.notes || {}), [id]: value } };
    saveStorage(COURSE_STORAGE_KEY, course);
    set({ course });
  },

  markCourseItem: (id, completed, lab = false) => {
    const course = { ...get().course };
    const key = lab ? "labDone" : "completed";
    const values = new Set(course[key] || []);
    if (completed) values.add(id);
    else values.delete(id);
    course[key] = [...values];
    saveStorage(COURSE_STORAGE_KEY, course);
    set({ course });
  },

  setLastLesson: (id) => {
    const course = { ...get().course, lastLesson: id };
    saveStorage(COURSE_STORAGE_KEY, course);
    set({ course });
  }
}));
