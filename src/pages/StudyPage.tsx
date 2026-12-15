
import { useEffect, useMemo, useState } from "react";
import { PageHeading } from "../components/PageHeading";
import { branches, checks, course, topicById, branchTitle } from "../data";
import { TopicNote } from "../features/study-notes/TopicNote";
import { CourseCatalog, CourseLessonView } from "../features/study-notes/CourseViews";
import { useProgressStore } from "../shared/state/progress";
import { usePreferencesStore } from "../shared/state/preferences";
import { t } from "../shared/utils/i18n";

type StudyTarget =
  | { kind: "note"; id: string }
  | { kind: "lesson"; id: string }
  | { kind: "lab"; id: string }
  | { kind: "catalog" };

function resolveTarget(hash: string, lastNote?: string): StudyTarget {
  const value = hash.replace(/^#/, "");
  if (value.startsWith("note:")) return { kind: "note", id: value.slice(5).split(":")[0] };
  if (value.startsWith("field:")) {
    const branch = branches.find((item) => item.id === value.slice(6));
    const first = branch?.groups.flatMap((group) => group.nodes)[0];
    return { kind: "note", id: first?.id || "os-process-thread" };
  }
  if (value === "courses" || value === "course-map" || value === "all" || value === "") {
    if (value === "" && lastNote && topicById.has(lastNote)) return { kind: "note", id: lastNote };
    return { kind: "catalog" };
  }
  if (course.lessons.some((lesson) => lesson.id === value)) return { kind: "lesson", id: value };
  if (course.labs.some((lab) => lab.id === value)) return { kind: "lab", id: value };
  return { kind: "catalog" };
}

export function StudyPage() {
  const language = usePreferencesStore((state) => state.language);
  const graph = useProgressStore((state) => state.graph);
  const setLastNote = useProgressStore((state) => state.setLastNote);
  const [hash, setHash] = useState(window.location.hash);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const update = () => setHash(window.location.hash);
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  const target = resolveTarget(hash, graph.lastNote);
  const activeTopic = target.kind === "note" ? topicById.get(target.id) : undefined;
  const activeLesson = target.kind === "lesson" ? course.lessons.find((item) => item.id === target.id) : undefined;
  const activeLab = target.kind === "lab" ? course.labs.find((item) => item.id === target.id) : undefined;

  useEffect(() => {
    if (activeTopic) setLastNote(activeTopic.id);
  }, [activeTopic?.id, setLastNote]);

  const visibleBranches = useMemo(() => branches.map((branch) => ({
    ...branch,
    groups: branch.groups.map((group) => ({
      ...group,
      nodes: group.nodes.filter((topic) => [topic.title, topic.desc, ...(topic.terms || [])].join(" ").toLowerCase().includes(query.toLowerCase()))
    })).filter((group) => group.nodes.length)
  })).filter((branch) => branch.groups.length), [query]);

  const content = target.kind === "catalog"
    ? <CourseCatalog />
    : activeTopic
      ? <TopicNote topic={activeTopic} />
      : activeLesson
        ? <CourseLessonView lesson={activeLesson} />
        : activeLab
          ? <CourseLessonView lab={activeLab} />
          : <CourseCatalog />;

  return (
    <div className="wrap page-wrap study-page">
      <PageHeading
        eyebrow="FIELD NOTES / LEARNING LOG"
        title={t("study", language)}
        description={language === "zh" ? "课程、知识点和个人复盘放在同一套目录中。" : "Courses, topics and personal review in one library."}
        aside={<a className="text-link" href="physical-ai.html">在知识图谱中查看 ↗</a>}
      />
      <div className="study-layout">
        <aside className="study-sidebar">
          <div className="study-sidebar__top">
            <a href="#course-map" className="course-index-link">CS107　{t("courseIndex", language)} ↗</a>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索知识点、术语或练习" aria-label="搜索学习手记" />
          </div>
          <div className="study-directory">
            {visibleBranches.map((branch, index) => (
              <details key={branch.id} open={branch.id === (activeTopic?.domain || "engineering") || Boolean(query)}>
                <summary><small>0{index + 1}</small><span>{branchTitle(branch, language)}</span><b>{branch.groups.reduce((sum, group) => sum + group.nodes.length, 0)}</b></summary>
                {branch.groups.map((group) => (
                  <section className="study-group" key={group.title}>
                    <h3>{language === "en" ? (group.en || group.title) : group.title}</h3>
                    {group.nodes.map((topic) => (
                      <a href={"#note:" + topic.id} className={activeTopic?.id === topic.id ? "is-active" : ""} key={topic.id}>
                        <span>{topic.title}</span>
                        <small>{graph.statuses?.[topic.id] === "mastered" ? "✓" : (graph.practice?.[topic.id] ? Object.values(graph.practice[topic.id]).filter(Boolean).length : 0) + "/" + (checks[topic.id]?.length || 0)}</small>
                      </a>
                    ))}
                  </section>
                ))}
              </details>
            ))}
          </div>
          <a href="physical-ai.html" className="sidebar-footer">打开完整知识图谱 ↗</a>
        </aside>
        <section className="study-content">
          {content}
        </section>
      </div>
    </div>
  );
}
