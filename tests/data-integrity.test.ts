
import { describe, expect, it } from "vitest";
import { allTopics, branches, checks, course, guide, parents, shortNotes } from "../src/data";

describe("learning content integrity", () => {
  it("keeps topic IDs unique across all domains", () => {
    const ids = allTopics.map((topic) => topic.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("gives every topic a note, practice and prerequisite entry", () => {
    for (const topic of allTopics) {
      expect(shortNotes[topic.id], topic.id).toBeTruthy();
      expect(checks[topic.id], topic.id).toBeTruthy();
      expect(parents[topic.id], topic.id).toBeTruthy();
      expect(guide[topic.id], topic.id).toBeTruthy();
    }
  });

  it("references only existing topics in prerequisite edges", () => {
    const ids = new Set(allTopics.map((topic) => topic.id));
    for (const [topicId, dependencies] of Object.entries(parents)) {
      expect(ids.has(topicId)).toBe(true);
      for (const dependency of dependencies) expect(ids.has(dependency)).toBe(true);
    }
  });

  it("keeps every course module lesson resolvable", () => {
    const lessonIds = new Set(course.lessons.map((lesson) => lesson.id));
    for (const module of course.modules) {
      for (const lessonId of module.lessons) expect(lessonIds.has(lessonId)).toBe(true);
    }
  });

  it("contains all eight knowledge domains", () => {
    expect(branches).toHaveLength(8);
  });
});
