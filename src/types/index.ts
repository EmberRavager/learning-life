
export type Language = "zh" | "en";

export interface Topic {
  id: string;
  title: string;
  desc: string;
  status?: string;
  domain?: string;
  terms?: string[];
  learningLevel?: string;
  evidence?: string;
}

export interface TopicGroup {
  title: string;
  en?: string;
  nodes: Topic[];
}

export interface Branch {
  id: string;
  num?: string;
  title: string;
  groups: TopicGroup[];
}

export interface CourseModule {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  lessons: string[];
}

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  why: string;
}

export interface CourseLesson {
  id: string;
  lecture: string;
  module: string;
  title: string;
  subtitle: string;
  duration?: string;
  tags?: string[];
  question?: string;
  intro?: string[];
  concepts?: Array<{ title: string; desc: string }>;
  explain?: string[];
  code?: { title?: string; lang?: string; body: string; note?: string };
  diagram?: string;
  takeaway?: string;
  practice?: QuizQuestion[];
  agent?: string;
  special?: string;
}

export interface CourseLab {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  module: string;
  tasks: string[];
  deliverable: string;
  acceptance: string;
}

export interface CourseData {
  title: string;
  description: string;
  modules: CourseModule[];
  lessons: CourseLesson[];
  labs: CourseLab[];
  resources?: Array<{ label: string; url: string }>;
  disclaimer?: string;
}

export interface Milestone {
  id: string;
  title: string;
  desc: string;
}

export interface StudyNote {
  intro: string;
  section: string;
  idea: string;
  example: string;
  heading: string;
  extension: string;
  quiz: string;
  answer: string;
  walk: Array<[string, string, string]>;
}

export interface Post {
  id: string;
  title: string;
  date: string;
  article?: string;
  body?: string[];
}

export interface GraphProgress {
  statuses?: Record<string, string>;
  prior?: Record<string, string>;
  practice?: Record<string, Record<number, boolean>>;
  personal?: Record<string, string>;
  milestones?: Record<string, boolean>;
  verified?: Record<string, boolean>;
  lastNote?: string;
}

export interface CourseProgress {
  completed?: string[];
  notes?: Record<string, string>;
  labDone?: string[];
  lastLesson?: string;
}
