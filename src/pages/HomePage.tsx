
import { PageHeading } from "../components/PageHeading";
import { allTopics, branches, course, posts, shortNotes } from "../data";
import { useProgressStore } from "../shared/state/progress";
import { usePreferencesStore } from "../shared/state/preferences";
import { t } from "../shared/utils/i18n";

const base = import.meta.env.BASE_URL;

export function HomePage() {
  const language = usePreferencesStore((state) => state.language);
  const graph = useProgressStore((state) => state.graph);
  const completed = allTopics.filter((topic) => graph.statuses?.[topic.id] === "mastered").length;
  const latestPost = posts[0];

  return (
    <>
      <section className="hero">
        <div className="hero__image" style={{ backgroundImage: "linear-gradient(90deg, rgba(5,15,23,.88), rgba(5,15,23,.18)), url(" + base + "images/ember.webp)" }} />
        <div className="hero__content wrap">
          <div className="eyebrow"><span className="eyebrow-line" /> PERSONAL KNOWLEDGE SYSTEM / 2026</div>
          <h1>EMBER</h1>
          <p>{language === "zh" ? "把知识连接起来，让学习留下可追踪的痕迹。" : "Connect ideas. Keep the learning traceable."}</p>
          <div className="hero__actions">
            <a className="button button--primary" href="physical-ai.html">{t("openGraph", language)} <span>↗</span></a>
            <a className="button button--ghost" href="cs107.html">{t("openStudy", language)} <span>↗</span></a>
          </div>
        </div>
        <div className="hero__index">01 / 08　SYSTEMS · AGENTS · ROBOTICS</div>
      </section>

      <section className="wrap stat-strip">
        <div><strong>{branches.length.toString().padStart(2, "0")}</strong><span>{t("domains", language)}</span></div>
        <div><strong>{allTopics.length.toString().padStart(2, "0")}</strong><span>{t("topics", language)}</span></div>
        <div><strong>{Object.keys(shortNotes).length.toString().padStart(2, "0")}</strong><span>{t("notes", language)}</span></div>
        <div><strong>{completed.toString().padStart(2, "0")}</strong><span>{t("mastered", language)}</span></div>
      </section>

      <section className="wrap explore-section">
        <PageHeading eyebrow="EXPLORE / 01" title={language === "zh" ? "知识，从结构开始" : "Start with structure"} description={language === "zh" ? "课程、术语、关系和实践，使用同一套知识数据。" : "Courses, terms, relationships and practice share one data model."} />
        <div className="feature-grid">
          <a className="feature-card feature-card--graph" href="physical-ai.html">
            <span className="feature-card__number">01 / ATLAS</span>
            <div className="feature-card__art"><span /><span /><span /><span /><span /></div>
            <h2>{t("graph", language)}</h2>
            <p>{language === "zh" ? "查看八大领域、知识节点、先修关系和学习状态。" : "Explore domains, topics, prerequisites and progress."}</p>
            <b>{t("openGraph", language)} ↗</b>
          </a>
          <a className="feature-card feature-card--study" href="cs107.html">
            <span className="feature-card__number">02 / FIELD NOTES</span>
            <div className="feature-card__art feature-card__art--lines"><span /><span /><span /><span /></div>
            <h2>{t("study", language)}</h2>
            <p>{language === "zh" ? "从概念解释到工程练习，保留自己的学习过程。" : "From explanations to engineering exercises."}</p>
            <b>{t("openStudy", language)} ↗</b>
          </a>
          <a className="feature-card feature-card--blog" href="blog.html">
            <span className="feature-card__number">03 / JOURNAL</span>
            <div className="feature-card__art feature-card__art--orbit"><span /><span /><span /></div>
            <h2>{t("blog", language)}</h2>
            <p>{language === "zh" ? "记录研究、工程实践和长期思考。" : "Research notes, engineering and long-term ideas."}</p>
            <b>{t("openBlog", language)} ↗</b>
          </a>
        </div>
      </section>

      <section className="wrap course-banner">
        <div>
          <small>CS107 / COMPUTER SYSTEMS</small>
          <h2>{course.title}</h2>
          <p>{course.description}</p>
          <a href="cs107.html#course-map">浏览 {course.modules.length} 个模块、{course.lessons.length} 节课程和 {course.labs.length} 个实验 ↗</a>
        </div>
        <div className="course-banner__count">{course.lessons.length.toString().padStart(2, "0")}<span>LESSONS</span></div>
      </section>

      <section className="wrap latest-post">
        <div><small>RECENT / 01</small><h2>{language === "zh" ? "最近的学习记录" : "Recent field note"}</h2></div>
        <a href={"blog.html#" + latestPost.id}>
          <span>{latestPost.date}</span><strong>{latestPost.title}</strong><b>↗</b>
        </a>
      </section>

      <section className="about-section" id="about">
        <div className="wrap about-section__inner">
          <div><small>PROFILE / EMBER</small><h2>{t("about", language)}</h2></div>
          <p>{language === "zh" ? "一个持续构建、学习和复盘的个人空间。这里沉淀计算机系统、AI Agent、机器人和工程实践中的知识。" : "A personal space for building, learning and reviewing systems, agents, robotics and engineering."}</p>
        </div>
      </section>
    </>
  );
}
