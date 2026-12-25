
import { PageHeading } from "../components/PageHeading";
import { allTopics, branches, course, posts, shortNotes } from "../data";
import { useProgressStore } from "../shared/state/progress";
import { usePreferencesStore } from "../shared/state/preferences";
import { Stage } from "../features/visual-lab/Stage";
import { labs } from "../features/visual-lab/models";
import { t } from "../shared/utils/i18n";


export function HomePage() {
  const language = usePreferencesStore((state) => state.language);
  const graph = useProgressStore((state) => state.graph);
  const completed = allTopics.filter((topic) => graph.statuses?.[topic.id] === "mastered").length;
  const latestPost = posts[0];

  return (
    <>
      <section className="studio-hero wrap">
        <div className="studio-hero__copy">
          <div className="eyebrow"><span className="eyebrow-line" /> EMBER / LEARN LIFE</div>
          <h1>{language === "zh" ? <>让知识<br/> <em>动起来。</em></> : <>Learn by<br/><em>seeing.</em></>}</h1>
          <p>{language === "zh" ? "动手改变一个参数，看见系统如何反应。把抽象概念拆成可以探索、复现和记住的实验。这里也是我的个人知识档案。" : "Change a parameter, watch the system react. Explore ideas as experiments you can replay and understand."}</p>
          <div className="studio-hero__actions">
            <a className="button button--primary" href="lab.html">{language === "zh" ? "进入互动实验室" : "Open interactive lab"} <span>→</span></a>
            <a className="button button--ghost" href="physical-ai.html#ai-roadmap">{language === "zh" ? "AI 学习路线 · 21 站" : "AI roadmap · 21 stations"} ↗</a>
            <a className="button button--ghost" href="cs107.html#course-map">{t("openStudy", language)} ↗</a>
          </div>
          <div className="studio-hero__foot"><span className="live-pulse"/> {labs.length} {language === "zh" ? "个可操作教学模型" : "interactive models"} · {labs.reduce((sum,l)=>sum+l.steps.length,0)} {language === "zh" ? "个步骤" : "steps"}</div>
        </div>
        <a href="lab.html#worker-queue/4" className="studio-preview" aria-label="打开并发排队实验">
          <div className="studio-preview__header"><span>01 / WORKER SYSTEM</span><span>● LIVE</span></div>
          <Stage scene={labs[0].scene(3,16)} label="横向扩展调度示例"/>
          <div className="studio-preview__footer"><span>把并发从数字变成看得见的任务。</span><b>试一试 ↗</b></div>
        </a>
      </section>

      <section className="wrap studio-labs">
        <PageHeading eyebrow="01 / INTERACTIVE LABS" title={language === "zh" ? "从一个问题开始" : "Start with a question"} description={language === "zh" ? "每节实验都有状态变化与可调参数。改变条件，再解释你看到了什么。" : "Every lab has live states and an adjustable variable."} />
        <div className="studio-lab-grid">
        {labs.map((lab,index)=><a key={lab.id} href={"lab.html#"+lab.id+"/1"} className="studio-lab-card"><span className="studio-lab-number">{String(index+1).padStart(2,"0")} / {lab.category}</span><strong>{language==="zh"?lab.title:lab.english}</strong><p>{lab.description}</p><span>{lab.steps.length} 步 <b>↗</b></span></a>)}
        </div>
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
