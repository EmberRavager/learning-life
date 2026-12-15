
import { useState } from "react";
import { course, classes } from "../../data";
import { useProgressStore } from "../../shared/state/progress";
import { usePreferencesStore } from "../../shared/state/preferences";
import { usePreferencesStore } from "../../shared/state/preferences";
import { lessonTitle } from "../../data";
import type { CourseLab, CourseLesson } from "../../types";

export function CourseCatalog() {
  const language = usePreferencesStore((state) => state.language);
  const progress = useProgressStore((state) => state.course);
  return (
    <section className="course-catalog">
      <div className="note-breadcrumb">CS107 / COMPUTER ORGANIZATION & SYSTEMS</div>
      <h1>{course.title}</h1>
      <p className="catalog-intro">{course.description}</p>
      <div className="course-summary">
        <div><strong>{course.modules.length}</strong><span>MODULES</span></div>
        <div><strong>{course.lessons.length}</strong><span>LESSONS</span></div>
        <div><strong>{course.labs.length}</strong><span>LABS</span></div>
      </div>
      <div className="course-modules">
        {course.modules.map((module) => (
          <details key={module.id} open={module.id === "m1" || module.lessons.includes(progress.lastLesson || "")}>
            <summary><small>{module.number}</small><span><strong>{module.title}</strong><em>{module.subtitle}</em></span><b>{module.lessons.filter((id) => progress.completed?.includes(id)).length}/{module.lessons.length}</b></summary>
            <div className="module-lessons">
              {module.lessons.map((id) => {
                const lesson = course.lessons.find((item) => item.id === id);
                if (!lesson) return null;
                return <a href={"#" + id} key={id}><span>{lesson.lecture}　{lessonTitle(lesson, language)}</span><small>{progress.completed?.includes(id) ? "✓" : lesson.duration}</small></a>;
              })}
            </div>
          </details>
        ))}
      </div>
      <h2>编程实验 / LABS</h2>
      <div className="lab-grid">
        {course.labs.map((lab) => <a href={"#" + lab.id} key={lab.id} className="lab-card"><small>LAB {lab.number}</small><strong>{lab.title}</strong><span>{lab.subtitle}</span><b>{progress.labDone?.includes(lab.id) ? "✓ 已完成" : "查看实验 ↗"}</b></a>)}
      </div>
      <h2>课程参考 / REFERENCES</h2>
      <div className="reference-list">
        {Object.entries(classes).map(([code, value]) => <a href={value[2]} target="_blank" rel="noreferrer" key={code}><b>{code}</b><span>{language === "zh" ? value[0] : value[1]}</span><small>{value[3]}</small></a>)}
      </div>
    </section>
  );
}

function QuestionBlock({ question, index }: { question: NonNullable<CourseLesson["practice"]>[number]; index: number }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  return (
    <div className="quiz-question">
      <strong>{index + 1}. {question.q}</strong>
      <div className="quiz-options">
        {question.options.map((option, optionIndex) => (
          <button
            type="button"
            key={option}
            className={selected === optionIndex ? (optionIndex === question.answer ? "is-correct" : "is-wrong") : ""}
            onClick={() => setSelected(optionIndex)}
          >{String.fromCharCode(65 + optionIndex)}. {option}</button>
        ))}
      </div>
      {selected !== null && <p className={selected === question.answer ? "quiz-feedback is-correct" : "quiz-feedback is-wrong"}>{selected === question.answer ? "回答正确。" : "再想一想。"} {revealed && question.why}</p>}
      <button className="text-button" type="button" onClick={() => setRevealed((value) => !value)}>{revealed ? "收起解析" : "查看解析"}</button>
    </div>
  );
}

export function CourseLessonView({ lesson, lab }: { lesson?: CourseLesson; lab?: CourseLab }) {
  const language = usePreferencesStore((state) => state.language);
  const progress = useProgressStore((state) => state.course);
  const setCourseNote = useProgressStore((state) => state.setCourseNote);
  const markCourseItem = useProgressStore((state) => state.markCourseItem);
  const [checks, setChecks] = useState<boolean[]>([]);
  const item = lesson || lab;
  if (!item) return <CourseCatalog />;
  const isLab = Boolean(lab);
  const done = isLab ? Boolean(progress.labDone?.includes(item.id)) : Boolean(progress.completed?.includes(item.id));

  return (
    <article className="course-lesson">
      <div className="note-breadcrumb">CS107 / {isLab ? "LAB " + (lab?.number || "") : "LECTURE " + (lesson?.lecture || "")}</div>
      <h1>{lessonTitle(item, language)}</h1>
      <p className="catalog-intro">{item.subtitle}</p>
      {lesson?.question && <blockquote className="lesson-question">{lesson.question}</blockquote>}
      {lesson?.intro?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      {lesson?.concepts && <div className="concept-grid">{lesson.concepts.map((concept) => <section key={concept.title}><strong>{concept.title}</strong><p>{concept.desc}</p></section>)}</div>}
      {lesson?.explain?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      {lesson?.code && <section className="code-section"><div className="code-heading"><strong>{lesson.code.title || "Code"}</strong><small>{lesson.code.lang || "text"}</small></div><pre><code>{lesson.code.body}</code></pre>{lesson.code.note && <p>{lesson.code.note}</p>}</section>}
      {lesson?.diagram && <div className="diagram-panel"><small>CONCEPT DIAGRAM</small><pre>{lesson.diagram === "pipeline" ? "source → compiler → object → linker → executable → CPU" : lesson.diagram === "memory" ? "code   |   data   |   heap →        ← stack" : lesson.diagram}</pre></div>}
      {lesson?.takeaway && <blockquote>{lesson.takeaway}</blockquote>}
      {lesson?.agent && <div className="agent-connection"><small>AGENT ENGINEERING</small><p>{lesson.agent}</p></div>}
      {lesson?.practice && <section className="course-practice"><h2>检查理解 / CHECK YOUR UNDERSTANDING</h2>{lesson.practice.map((question, index) => <QuestionBlock question={question} index={index} key={question.q} />)}</section>}
      {lab?.tasks && <section className="lab-tasks"><h2>实验任务 / TASKS</h2>{lab.tasks.map((task, index) => <label key={task}><input type="checkbox" checked={Boolean(checks[index])} onChange={(event) => setChecks((current) => { const next = [...current]; next[index] = event.target.checked; return next; })} /><span>{task}</span></label>)}</section>}
      {lab?.deliverable && <section className="deliverable-panel"><h2>交付物</h2><p>{lab.deliverable}</p><h3>验收标准</h3><p>{lab.acceptance}</p></section>}
      <section className="personal-note">
        <h2>我的笔记</h2>
        <textarea rows={5} value={progress.notes?.[item.id] || ""} onChange={(event) => setCourseNote(item.id, event.target.value)} placeholder="记录自己的理解与问题……" />
      </section>
      <button type="button" className={done ? "button button--complete" : "button button--primary"} onClick={() => markCourseItem(item.id, !done, isLab)}>
        {done ? "✓ 已完成 · 撤销" : "标记完成"}
      </button>
    </article>
  );
}
