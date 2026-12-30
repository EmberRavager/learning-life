import { useEffect, useState } from "react";
import { areas, modules, research } from "../data/infra";
import { useProgressStore } from "../shared/state/progress";
import { usePreferencesStore } from "../shared/state/preferences";

const lastKey = "learn-life-infra-last";
const route = (id: string) => "#module-" + id;
function selected() {
  const linked = modules.find((m) => route(m.id) === location.hash);
  if (linked) return linked;
  try {
    const last = localStorage.getItem(lastKey);
    return modules.find((m) => m.id === last) ?? modules[6];
  } catch {
    return modules[6];
  }
}

// One rail per domain, one station per module.
function Tracks({ current }: { current: string }) {
  return (
    <svg className="tracks" viewBox="0 0 280 165" aria-hidden="true">
      {areas.map((_, i) => {
        const group = modules.filter((m) => m.area === i);
        const y = 37 + i * 23;
        const end = 194 + i * 16;
        const active = group.some((m) => m.id === current);
        return (
          <g
            key={i}
            stroke={active ? "#ffba76" : "#91cebb"}
            opacity={active ? 1 : 0.55}
            strokeWidth="2"
            fill="none"
          >
            <path d={`M0 ${y + 30} H24 l30 -30 H${end} l45 -45 V0`} />
            {group.map((m, j) => (
              <circle
                key={m.id}
                cx={69 + j * 31}
                cy={y}
                r={m.id === current ? 8 : 4}
                fill={m.id === current ? "#ffba76" : "#174b42"}
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export function HomePage() {
  const [m, setModule] = useState(selected);
  const zh = usePreferencesStore((s) => s.language) === "zh";
  const lang = zh ? 0 : 1;
  const marks = useProgressStore((s) => s.graph.milestones);
  const toggle = useProgressStore((s) => s.setMilestone);
  const checked = (key: string) => !!marks?.["infra/" + key];
  const passed = (id: string) => checked(id + "/project");
  const index = modules.indexOf(m);
  const count = modules.filter((item) => passed(item.id)).length;
  const chapterKey = (name: string) => m.id + "/" + name;
  const complete = m.chapters.filter((c) => checked(chapterKey(c[1]))).length;
  useEffect(() => {
    function navigate() {
      if (location.hash === "#research") {
        document.querySelector("details#research")?.setAttribute("open", "");
        return;
      }
      setModule(selected());
      if (location.hash.startsWith("#module-")) window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(lastKey, m.id);
    } catch {
      /* private browsing */
    }
    if (location.hash === "#about") document.getElementById("about")?.scrollIntoView();
  }, [m.id]);
  function mark(key: string, label: string) {
    return (
      <label className="infra-check">
        <input
          type="checkbox"
          checked={checked(key)}
          onChange={(e) => toggle("infra/" + key, e.target.checked)}
        />
        {label}
      </label>
    );
  }

  return (
    <div className="infra">
      <div className="infra-head">
        <div>
          <small>LEARN LIFE　/　{zh ? "能力树" : "CURRICULUM"}</small>
          <h1>Agent Infra</h1>
        </div>
        <div className="infra-total">
          <span>
            {zh ? "通过验收" : "Projects passed"}{" "}
            <b>
              {count} / {modules.length}
            </b>
          </span>
          <div>
            {modules.map((item) => (
              <i key={item.id} className={passed(item.id) ? "done" : ""} />
            ))}
          </div>
        </div>
      </div>
      <div className="infra-grid">
        <nav className="infra-nav" aria-label={zh ? "模块目录" : "Modules"}>
          {areas.map((area, i) => (
            <section key={area[1]}>
              <h2>{area[lang]}</h2>
              {modules
                .filter((item) => item.area === i)
                .map((item) => (
                  <a key={item.id} href={route(item.id)} aria-current={item === m ? "page" : undefined}>
                    <span>{item.id}</span>
                    {item.name[lang]}
                    <b>{passed(item.id) ? "✓" : item === m ? "→" : ""}</b>
                  </a>
                ))}
            </section>
          ))}
        </nav>
        <select
          className="infra-picker"
          aria-label={zh ? "选择模块" : "Select module"}
          value={m.id}
          onChange={(e) => (location.hash = route(e.target.value))}
        >
          {areas.map((a, i) => (
            <optgroup key={i} label={a[lang]}>
              {modules
                .filter((item) => item.area === i)
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.id}　{item.name[lang]} {passed(item.id) ? "✓" : ""}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        <article key={m.id} className="infra-detail">
          <section className="infra-banner" aria-live="polite">
            <Tracks current={m.id} />
            <div>
              <small>
                MODULE {m.id}　/　{areas[m.area][lang]}
              </small>
              <h2>{m.name[lang]}</h2>
              <p>{m.goal[lang]}</p>
            </div>
          </section>
          <div className="infra-links">
            {m.resource && <a href={m.resource[0]}>{m.resource[lang + 1]} ↗</a>}
            <a href={"cs107.html#note:" + m.note}>{zh ? "相关手记" : "Notes"} ↗</a>
            {m.area === 1 && (
              <a href="https://namiai.tech/map/">{zh ? "纳米 AI 路线图" : "Nami roadmap"} ↗</a>
            )}
            {m.id === "07" && (
              <a href="https://namiai.tech/agent/">{zh ? "手写 Agent" : "Build an agent"} ↗</a>
            )}
          </div>
          <section className="infra-chapters">
            <h3>
              {zh ? "章节目录" : "Chapters"}{" "}
              <small>
                {complete} / {m.chapters.length}
              </small>
            </h3>
            {m.chapters.map((chapter, i) => (
              <div key={chapter[1]}>
                <span>
                  {m.id}.{i + 1}
                </span>
                {mark(chapterKey(chapter[1]), chapter[lang])}
              </div>
            ))}
          </section>
          <section className="infra-project">
            <small>
              {zh ? "模块验收" : "PROJECT"}　/　{m.id}
            </small>
            <p>{m.project[lang]}</p>
            {mark(m.id + "/project", zh ? "已通过验收" : "Project passed")}
            {passed(m.id) && (
              <div>
                {mark(m.id + "/video", zh ? "讲解视频" : "Video")}
                {mark(m.id + "/post", zh ? "图文总结" : "Article")}
              </div>
            )}
          </section>
          <div className="infra-step">
            {index > 0 ? (
              <a href={route(modules[index - 1].id)}>← {modules[index - 1].name[lang]}</a>
            ) : (
              <span />
            )}
            {index < modules.length - 1 ? (
              <a href={route(modules[index + 1].id)}>{modules[index + 1].name[lang]} →</a>
            ) : (
              <a href="#research">{zh ? "前沿研究" : "Research"} ↓</a>
            )}
          </div>
          <p className="infra-tip">
            {zh
              ? "进度保存在当前浏览器。章节和项目分别记录，只有通过验收才计入总进度。"
              : "Saved in this browser. Only passed projects count toward the total."}
          </p>
        </article>
      </div>
      <details
        open={location.hash === "#research" || undefined}
        id="research"
        onToggle={(e) => {
          if (e.currentTarget.open) e.currentTarget.scrollIntoView({ block: "nearest" });
        }}
      >
        <summary>{zh ? "前沿研究 · 选修" : "Research · optional"}</summary>
        <p>{research.map((label) => label[lang]).join("　/　")}</p>
      </details>
      <section id="about">
        <small>ABOUT　/　SLEEP</small>
        <p>
          {zh
            ? "Learn Life 是我的 Agent 基础设施学习手记。旧版知识图谱、课程笔记与实验继续保留。"
            : "Learn Life is my Agent Infra field notebook. Explore the original graph, notes and labs."}
        </p>
        <div className="infra-links">
          <a href="physical-ai.html">{zh ? "知识图谱" : "Knowledge graph"} ↗</a>
          <a href="cs107.html#course-map">CS107 ↗</a>
          <a href="lab.html#ai-roadmap">{zh ? "AI 实验 21 站" : "21 AI labs"} ↗</a>
        </div>
      </section>
    </div>
  );
}
