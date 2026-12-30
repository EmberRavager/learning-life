import { modules, topics, chapterId } from "../../data/infra";

import { allTopics, course, posts, topicTitle } from "../../data";
import { labs } from "../../features/visual-lab/models";
import type { Language } from "../../types";

export interface SearchEntry {
  kind: string;
  title: string;
  detail: string;
  href: string;
}

export function buildSearchIndex(language: Language): SearchEntry[] {
  const topicEntries = allTopics.flatMap((topic) => [
    {
      kind: "知识点",
      title: topicTitle(topic, language),
      detail: topic.desc,
      href: "cs107.html#note:" + topic.id,
    },
    ...(topic.terms || []).map((term) => ({
      kind: "关键词",
      title: term,
      detail: topic.title,
      href: "cs107.html#note:" + topic.id,
    })),
  ]);

  const lessonEntries = [...course.lessons, ...course.labs].map((lesson) => ({
    kind: "CS107",
    title: lesson.title,
    detail: lesson.subtitle,
    href: "cs107.html#" + lesson.id,
  }));

  const postEntries = posts.map((post) => ({
    kind: "博客",
    title: post.title,
    detail: post.date,
    href: "blog.html#" + post.id,
  }));

  const labEntries = labs.map((lab) => ({
    kind: language === "zh" ? "互动实验" : "Lab",
    title: language === "zh" ? lab.title : lab.english,
    detail: lab.description + " · " + lab.english,
    href: "lab.html#" + lab.id + "/1",
  }));

  return [
    ...modules.map((m) => ({
      kind: language === "zh" ? "能力树" : "Module",
      title: m.id + " " + m.name[language === "zh" ? 0 : 1],
      detail: m.name[language === "zh" ? 1 : 0] + " · " + m.chapters.map((c) => c.join(" ")).join(" · "),
      href: "./#module-" + m.id,
    })),
    ...modules.flatMap((m) =>
      m.chapters.flatMap((c, i) => {
        const id = chapterId(m.id, i);
        const lang = language === "zh" ? 0 : 1;
        return topics[id].map((t, j) => ({
          kind: language === "zh" ? "知识点" : "Topic",
          title: t[lang] ?? t[0],
          detail: id + " " + c[lang] + " · " + (t[1 - lang] ?? m.name[lang]),
          href: "./#module-" + m.id + "/" + id + "." + (j + 1),
        }));
      }),
    ),
    ...labEntries,
    ...topicEntries,
    ...lessonEntries,
    ...postEntries,
    {
      kind: "路线",
      title: "AI 大模型学习路线 · 21 站",
      detail: "Transformer · DeepSeek · Agent",
      href: "physical-ai.html#ai-roadmap",
    },
    { kind: "图谱", title: "知识图谱", detail: "八大知识领域", href: "physical-ai.html" },
    { kind: "实验", title: "RAG 检索评估", detail: "Precision · Recall · MRR", href: "rag.html" },
  ];
}

export function searchEntries(query: string, entries: SearchEntry[]): SearchEntry[] {
  const normalized = query.trim().toLocaleLowerCase();
  if (!normalized) return [];
  return entries
    .filter((entry) =>
      (entry.kind + " " + entry.title + " " + entry.detail).toLocaleLowerCase().includes(normalized),
    )
    .sort(
      (a, b) =>
        Number(b.title.toLowerCase() === normalized) - Number(a.title.toLowerCase() === normalized),
    )
    .slice(0, 12);
}
