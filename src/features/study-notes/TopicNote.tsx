
import { useState } from "react";
import { labs, roadmapLabFor, labHash } from "../visual-lab/models";
import { guide, classes, parents, shortNotes, workedExamples, checks, practiceHints, allTopics, topicTitle, aiRoadmap, roadmapById } from "../../data";
import { useProgressStore } from "../../shared/state/progress";
import { usePreferencesStore } from "../../shared/state/preferences";
import { t } from "../../shared/utils/i18n";
import { TermChips } from "../../components/TermChips";
import { StatusBadge } from "../../components/StatusBadge";
import type { Topic } from "../../types";

export function TopicNote({ topic }: { topic: Topic }) {
  const language = usePreferencesStore((state) => state.language);
  const graph = useProgressStore((state) => state.graph);
  const togglePractice = useProgressStore((state) => state.togglePractice);
  const markMastered = useProgressStore((state) => state.markMastered);
  const setPersonalNote = useProgressStore((state) => state.setPersonalNote);
  const note = shortNotes[topic.id];
  const items = checks[topic.id] || [];
  const completed = items.filter((_, index) => Boolean(graph.practice?.[topic.id]?.[index])).length;
  const reading = guide[topic.id];
  const station = roadmapById.get(topic.id);
  const stationIndex = station ? aiRoadmap.indexOf(station) : -1;
  const courseInfo = reading ? classes[reading.code] : undefined;
  const isMastered = graph.statuses?.[topic.id] === "mastered";
  const previous = parents[topic.id] || [];
  const related = allTopics.filter((item) => previous.includes(item.id));

  if (!note) {
    return <div className="empty-state"><h2>{topic.title}</h2><p>该主题暂时没有独立手记。</p></div>;
  }

  return (
    <article className="note-article">
      <div className="note-breadcrumb"><span>FIELD NOTES</span><span>/</span><span>{topic.domain}</span><span>/</span><span>{topic.id}</span></div>
      <div className="note-article__heading">
        <div><h1>{topicTitle(topic, language)}</h1><p>{note.intro}</p></div>
        <StatusBadge status={isMastered ? "mastered" : topic.status} />
      </div>
      <section className="note-keywords">
        <div className="section-kicker">{t("keywords", language)}</div>
        <TermChips terms={topic.terms} />
        {topic.learningLevel && <small>本轮学习评估：{topic.learningLevel}</small>}
      </section>

      {station && (
        <section className="roadmap-reading">
          <small>LLM ROADMAP / {stationIndex + 1} OF {aiRoadmap.length}</small>
          <div className="roadmap-reading__links">
            <a href="physical-ai.html#ai-roadmap">← 21 站路线</a>
            <a href={station.url} target="_blank" rel="noreferrer">原始论文 / 官方资料 ↗</a>
            <a href="https://namiai.tech/map/" target="_blank" rel="noreferrer">推荐路线来源：纳米AI ↗</a>
          </div>
        </section>
      )}
      {courseInfo && (
        <a className="course-reference" href={courseInfo[2]} target="_blank" rel="noreferrer">
          <span>{reading.code} / {language === "en" ? reading.english : reading.zh}</span><b>打开课程资料 ↗</b>
        </a>
      )}

      {labs.filter(lab=>lab.topics.includes(topic.id)).map(lab=><a className="note-lab-link" key={lab.id} href={"lab.html"+labHash(lab.id,0,roadmapLabFor(topic.id)?.id===lab.id?"ai-roadmap":"all")}><span>◇ INTERACTIVE LAB</span><strong>{lab.title}</strong><small>动手改变参数，观察状态和结果 ↗</small></a>)}
      <div className="note-body">
        <h2>{note.section}</h2>
        <p className="note-lead">{note.idea}</p>
        <div className="example-panel"><small>ENGINEERING EXAMPLE</small><p>{note.example}</p></div>
        {workedExamples[topic.id] && <pre className="code-panel"><code>{workedExamples[topic.id]}</code></pre>}
        <h2>{note.heading}</h2>
        <p>{note.extension}</p>
        {note.walk.map(([heading, body, takeaway]) => (
          <section className="note-step" key={heading}>
            <h2>{heading}</h2>
            <p>{body}</p>
            <p className="note-step__takeaway">{takeaway}</p>
          </section>
        ))}
      </div>

      {related.length > 0 && (
        <section className="related-panel">
          <h3>{t("prerequisites", language)}</h3>
          <div>{related.map((item) => <a href={"#note:" + item.id} key={item.id}>{topicTitle(item, language)} ↗</a>)}</div>
        </section>
      )}

      <section className="practice-panel">
        <div className="section-heading"><div><small>RECALL / PRACTICE</small><h2>{t("practice", language)}</h2></div><strong>{completed}/{items.length}</strong></div>
        {items.map((item, index) => (
          <label className="practice-item" key={item}>
            <input
              type="checkbox"
              checked={Boolean(graph.practice?.[topic.id]?.[index])}
              onChange={(event) => togglePractice(topic.id, index, event.target.checked)}
            />
            <span><strong>{item}</strong>{practiceHints[topic.id]?.[index] && <small>{practiceHints[topic.id][index]}</small>}</span>
          </label>
        ))}
      </section>

      <details className="recall-panel">
        <summary>{t("reviewQuestion", language)}</summary>
        <p>{note.quiz}</p>
        <details><summary>{t("explanation", language)}</summary><p>{note.answer}</p></details>
      </details>

      {station && (
        <nav className="roadmap-reading roadmap-reading__links" aria-label="学习路线导航">
          {stationIndex > 0 && <a href={"#note:" + aiRoadmap[stationIndex-1].id}>← {aiRoadmap[stationIndex-1].title}</a>}
          {stationIndex < aiRoadmap.length - 1 && <a href={"#note:" + aiRoadmap[stationIndex+1].id}>{aiRoadmap[stationIndex+1].title} →</a>}
        </nav>
      )}
      <section className="personal-note">
        <div className="section-heading"><div><small>PERSONAL LOG</small><h2>{t("notes", language)}</h2></div></div>
        <textarea
          rows={5}
          value={graph.personal?.[topic.id] || ""}
          onChange={(event) => setPersonalNote(topic.id, event.target.value)}
          placeholder="用自己的话复述，记录没弄懂的地方……"
        />
        <div className="personal-note__footer">
          <small>{t("savedLocally", language)}</small>
          <button type="button" className={isMastered ? "button button--complete" : "button button--primary"} onClick={() => markMastered(topic)}>
            {isMastered ? t("undoMastered", language) : t("markMastered", language)}
          </button>
        </div>
      </section>
    </article>
  );
}
