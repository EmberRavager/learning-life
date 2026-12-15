
import curriculumJson from "./curriculum.json";
import practiceJson from "./practice.json";
import pathJson from "./learning-path.json";
import coursesJson from "./courses.json";
import notesJson from "./notes.json";
import postsJson from "./posts.json";
import i18nJson from "./i18n.json";
import type {
  Branch, CourseData, CourseLab, CourseLesson, Milestone, Post,
  StudyNote, Topic
} from "../types";

interface CurriculumSnapshot {
  course: CourseData;
  branches: Branch[];
  milestones: Milestone[];
  infra: Branch;
}

const curriculum = curriculumJson as unknown as CurriculumSnapshot;
const practice = practiceJson as {
  checks: Record<string, string[]>;
  practiceHints: Record<string, string[]>;
};
const learningPath = pathJson as {
  parents: Record<string, string[]>;
  prerequisites: string[][];
  chapters: string[][];
};
const courseReferences = coursesJson as unknown as {
  classes: Record<string, [string, string, string, string]>;
  guide: Record<string, {
    code: string; unit: string; zh: string; english: string;
    related: boolean; links: Array<[string, string, string]>;
  }>;
};
const noteData = notesJson as unknown as {
  shortNotes: Record<string, StudyNote>;
  workedExamples: Record<string, string>;
};
const postsData = postsJson as Post[];
const languageData = i18nJson as {
  labels: string[];
  titlesEN: string[];
  lessonsEN: string[];
  summariesEN: string[];
};

export const course = curriculum.course;
export const branches = curriculum.branches;
export const milestones = curriculum.milestones;
export const infra = curriculum.infra;
export const checks = practice.checks;
export const practiceHints = practice.practiceHints;
export const parents = learningPath.parents;
export const prerequisites = learningPath.prerequisites;
export const chapters = learningPath.chapters;
export const classes = courseReferences.classes;
export const guide = courseReferences.guide;
export const shortNotes = noteData.shortNotes;
export const workedExamples = noteData.workedExamples;
export const posts = postsData;
export const i18nData = languageData;

export const allTopics: Topic[] = branches.flatMap((branch) =>
  branch.groups.flatMap((group) =>
    group.nodes.map((topic) => ({ ...topic, domain: branch.id }))
  )
);

export const topicById = new Map(allTopics.map((topic) => [topic.id, topic]));
export const lessonById = new Map<string, CourseLesson>(
  course.lessons.map((lesson) => [lesson.id, lesson])
);
export const labById = new Map<string, CourseLab>(
  course.labs.map((lab) => [lab.id, lab])
);

export function topicTitle(topic: Topic, language: "zh" | "en"): string {
  if (language === "zh") return topic.title;
  const index = allTopics.findIndex((item) => item.id === topic.id);
  return i18nData.titlesEN[index] || topic.title;
}

export function topicDescription(topic: Topic, language: "zh" | "en"): string {
  if (language === "zh") return topic.desc;
  const index = allTopics.findIndex((item) => item.id === topic.id);
  return i18nData.summariesEN[index] || topic.desc;
}

export function branchTitle(branch: Branch, language: "zh" | "en"): string {
  if (language === "zh") return branch.title;
  const index = branches.findIndex((item) => item.id === branch.id);
  return i18nData.labels[index] || branch.title;
}

export function lessonTitle(lesson: CourseLesson | CourseLab, language: "zh" | "en"): string {
  if (language === "zh") return lesson.title;
  const all = [...course.lessons, ...course.labs];
  const index = all.findIndex((item) => item.id === lesson.id);
  return i18nData.lessonsEN[index] || lesson.title;
}
