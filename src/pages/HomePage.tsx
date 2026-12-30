import { useEffect, useState } from "react";
import { areas, modules, research, researchFocus, topics, chapterId } from "../data/infra";
import { useProgressStore } from "../shared/state/progress";
import { usePreferencesStore } from "../shared/state/preferences";

const lastKey = "learn-life-infra-last";
const route = (id: string) => "#module-" + id;
function selected() {
  const linked = modules.find((m) => route(m.id) === location.hash.split("/")[0]);
  if (linked) return linked;
  try {
    const last = localStorage.getItem(lastKey);
    return modules.find((m) => m.id === last) ?? modules[0];
  } catch {
    return modules[0];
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
  const [hash, setHash] = useState(location.hash);
  const [expand, setExpand] = useState(false);
  const [overview, setOverview] = useState(!location.hash.startsWith("#module-"));
  const roman = ["Ⅰ", "Ⅱ", "Ⅲ", "Ⅳ", "Ⅴ"];

  const zh = usePreferencesStore((s) => s.language) === "zh";
  const lang = zh ? 0 : 1;
  const depth = (level: "core" | "foundation" | "optional") => (
    <span className={"depth " + level}>
      {
        { core: ["核心", "Core"], foundation: ["基础", "Foundation"], optional: ["拓展", "Optional"] }[
          level
        ][lang]
      }
    </span>
  );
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
      setHash(location.hash);
      setExpand(false);
      setOverview(!location.hash.startsWith("#module-"));
      setModule(selected());
      if (!location.hash || location.hash.startsWith("#module-") || location.hash === "#overview")
        window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  useEffect(() => {
    try {
      if (!overview) localStorage.setItem(lastKey, m.id);
    } catch {
      /* private browsing */
    }
    if (overview && ["#research", "#about"].includes(location.hash))
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [m.id, overview]);
  useEffect(() => {
    if (!overview && hash.includes("/")) {
      const target = document.getElementById("point-" + hash.split("/")[1]);
      if (target) {
        const parent = target.closest("details");
        if (parent) parent.open = true;
        target.scrollIntoView({ block: "center" });
      }
    }
  }, [hash, overview]);
  const points = m.chapters.flatMap((_, i) => topics[chapterId(m.id, i)]);
  const doneCount = (list: string[][]) => list.filter((t) => checked("point/" + t[0])).length;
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
      {overview ? (
        <>
          <div className="atlas-actions">
            <strong>
              {zh
                ? "5 大领域 · 15 个模块 · 57 章 · 501 项"
                : "5 domains · 15 modules · 57 chapters · 501 topics"}
            </strong>
            <a href="#research">{zh ? "前沿研究" : "Research"} ↓</a>
            <a className="atlas-continue" href={route(m.id)}>
              {zh ? "进入模块" : "Open module"} {m.id}　{m.name[lang]} →
            </a>
          </div>
          <div className="atlas-legend">
            <span>
              {depth("core")}
              {zh ? "独立实现、排障与优化" : "Build, debug and optimize"}
            </span>
            <span>
              {depth("foundation")}
              {zh ? "理解原理并实践" : "Understand and apply"}
            </span>
            <span>
              {depth("optional")}
              {zh ? "按需深入" : "Explore as needed"}
            </span>
          </div>
          <div className="infra-overview">
            {areas.map((area, i) => (
              <section key={area[1]} className="atlas-branch">
                <h2>
                  <small>
                    {roman[i]}　/　{area[1]}
                  </small>
                  {area[lang]}
                </h2>
                <div>
                  {modules
                    .filter((item) => item.area === i)
                    .map((item) => (
                      <a className="atlas-module" key={item.id} href={route(item.id)}>
                        <strong>{item.id}</strong>
                        <div>
                          <h3>
                            {item.name[lang]} {depth(item.depth)}
                          </h3>
                          {zh && <small>{item.name[1]}</small>}
                          <p>{item.chapters.map((c) => c[lang]).join("　·　")}</p>
                          <div className="atlas-result">
                            {zh ? "验收" : "Project"}　{item.deliverable[lang]}
                          </div>
                        </div>
                        <b>{passed(item.id) ? "✓" : "↗"}</b>
                      </a>
                    ))}
                </div>
              </section>
            ))}
            <section className="atlas-branch" id="research">
              <h2>
                <small>Ⅵ　/　Research</small>
                {zh ? "前沿研究" : "Research"}
              </h2>
              <div className="atlas-research">
                {depth("optional")}
                {research.map((r, i) => (
                  <p key={r[1]}>
                    <strong>
                      {r[lang]} · {r[1]}
                    </strong>
                    <br />
                    {researchFocus[i][lang]}
                  </p>
                ))}
              </div>
            </section>
          </div>
        </>
      ) : (
        <>
          <a className="atlas-back" href="#overview">
            ← {zh ? "全部领域与章节" : "Full curriculum"}
          </a>
          <div className="infra-grid">
            <nav className="infra-nav" aria-label={zh ? "模块目录" : "Modules"}>
              {areas.map((area, i) => (
                <section key={area[1]}>
                  <h2>{area[lang]}</h2>
                  {modules
                    .filter((item) => item.area === i)
                    .map((item) => (
                      <a
                        key={item.id}
                        href={route(item.id)}
                        aria-current={item === m ? "page" : undefined}
                      >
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
                  {zh && <small>{m.name[1]}</small>}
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
                  {zh ? "章节目录" : "Chapters"}　{depth(m.depth)}
                  <button className="expand-all" onClick={() => setExpand(!expand)}>
                    {expand
                      ? zh
                        ? "仅展开当前章"
                        : "Show current only"
                      : zh
                        ? "展开全部"
                        : "Expand all"}
                  </button>
                </h3>
                <p className="topic-count">
                  {zh ? "知识点" : "Topics"} {doneCount(points)} / {points.length}　·　
                  {zh ? "章节自评" : "Chapters reviewed"} {complete} / {m.chapters.length}
                </p>
                {m.chapters.map((chapter, i) => {
                  const id = chapterId(m.id, i);
                  const list = topics[id];
                  const focus = hash.split("/")[1];
                  return (
                    <details
                      className="topic-list"
                      key={id + "-" + hash + "-" + expand}
                      open={expand || (focus ? focus.startsWith(id + ".") : i === 0)}
                    >
                      <summary>
                        <b>{id}</b>
                        {chapter[lang]}{" "}
                        <small>
                          {doneCount(list)} / {list.length}
                        </small>
                      </summary>
                      <ol>
                        {list.map((t, j) => {
                          const n = id + "." + (j + 1);
                          return (
                            <li id={"point-" + n} className={focus === n ? "point-focus" : ""} key={t[0]}>
                              {mark("point/" + t[0], t[lang] ?? t[0])}
                            </li>
                          );
                        })}
                      </ol>
                      <footer>
                        {mark(chapterKey(chapter[1]), zh ? "本章已完成自评" : "Chapter reviewed")}
                      </footer>
                    </details>
                  );
                })}
              </section>
              <section className="infra-project">
                <small>
                  {zh ? "模块验收" : "PROJECT"}　/　{m.deliverable[lang]}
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
                  ? "进度保存在当前浏览器。知识点、章节自评和项目分别记录，只有通过验收才计入总进度。"
                  : "Saved in this browser. Only passed projects count toward the total."}
              </p>
            </article>
          </div>
        </>
      )}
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
