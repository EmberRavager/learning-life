import NumberFlow from "@number-flow/react";
import { motion } from "motion/react";
import { InfraMap, routes } from "./InfraMap";
import { useEffect, useState } from "react";
import { areas, modules, research, researchFocus, topics, chapterId } from "../data/infra";
import { useProgressStore } from "../shared/state/progress";
import { usePreferencesStore } from "../shared/state/preferences";

function Counter({ value }: { value: number }) {
  if (
    !window.customElements?.get("number-flow-react") ||
    typeof Element.prototype.animate !== "function" ||
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  )
    return <span>{value}</span>;
  return <NumberFlow value={value} />;
}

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

export function HomePage() {
  const [m, setModule] = useState(selected);
  const [hash, setHash] = useState(location.hash);
  const [expand, setExpand] = useState(false);
  const [overview, setOverview] = useState(!location.hash.startsWith("#module-"));
  const listMode = overview && ["#overview", "#research", "#about"].includes(hash);
  const path = hash.split("/")[1] || "";
  const current = Math.max(
    0,
    m.chapters.findIndex(
      (_, i) => path === chapterId(m.id, i) || path.startsWith(chapterId(m.id, i) + "."),
    ),
  );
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
      if (
        !location.hash ||
        (location.hash.startsWith("#module-") && !location.hash.includes("/")) ||
        ["#overview", "#map"].includes(location.hash)
      )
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
  }, [m.id, overview, hash]);
  useEffect(() => {
    if (!overview && hash.includes("/")) {
      const target = document.getElementById("point-" + hash.split("/")[1]);
      if (target) {
        const parent = target.closest("details");
        if (parent) parent.open = true;
        target.scrollIntoView({ block: "nearest" });
      }
    }
  }, [hash, overview]);
  useEffect(() => {
    if (!overview && path.split(".").length < 3) {
      const panel = document.querySelector(".infra-detail");
      if (panel) panel.scrollTop = 0;
      if (path && window.innerWidth <= 850) panel?.scrollIntoView({ block: "start" });
    }
  }, [hash]);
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

  const learned = doneCount(Object.values(topics).flat());
  const related = routes
    .filter(([a, b]) => a === index + 1 || b === index + 1)
    .map(([a, b]) => modules[(a === index + 1 ? b : a) - 1]);
  const jump = (i: number) => {
    const id = chapterId(m.id, i);
    const next = route(m.id) + "/" + id;
    if (hash === next) {
      const section = document.querySelector<HTMLDetailsElement>(".topic-list[data-current=true]");
      if (section) {
        section.open = true;
        section.scrollIntoView({ block: "nearest" });
      }
    } else location.hash = next;
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 340, damping: 31 }}
      key={overview ? (listMode ? "list" : "map") : m.id}
      className={"infra " + (listMode ? "library" : "space")}
    >
      <div className="map-head">
        <div>
          <h1>
            {overview ? (
              "Agent Infra"
            ) : (
              <>
                <a href="#map">Agent Infra</a> <span>/</span> {m.name[lang]}
              </>
            )}
          </h1>
          <p>
            {overview
              ? zh
                ? "5 个领域　/　15 个模块　/　57 个章节"
                : "5 domains　/　15 modules　/　57 chapters"
              : m.goal[lang]}
          </p>
        </div>
        <div className="map-stats">
          <b>
            <Counter value={learned} />
          </b>{" "}
          / 501 {zh ? "知识点" : "topics"}　·　{count} / 15 {zh ? "验收" : "passed"}
          <progress aria-label={zh ? "知识点进度" : "Topic progress"} value={learned} max="501" />
        </div>
        <nav className="map-modes">
          <a href="#map" aria-current={overview && !listMode ? "page" : undefined}>
            {zh ? "知识图谱" : "Graph"}
          </a>
          <a href="#overview" aria-current={listMode ? "page" : undefined}>
            {zh ? "全部目录" : "Outline"}
          </a>
        </nav>
      </div>
      {overview && !listMode ? (
        <>
          <InfraMap lang={lang} checked={checked} />
          <div className="map-foot">
            <span>
              {zh
                ? "选择星球查看章节，连线表示建议联学的模块。"
                : "Choose a planet to explore chapters. Lines connect related modules."}
            </span>
            <a href={route(m.id)}>
              {zh ? "进入学习" : "Study"}　{m.id} {m.name[lang]}　→
            </a>
          </div>
        </>
      ) : listMode ? (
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
                      {zh ? r[0] + " · " : ""}
                      {r[1]}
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
          <div className="module-space">
            <div className="module-graph">
              <div className="module-controls">
                <a className="atlas-back" href="#map">
                  ← {zh ? "全图" : "Map"}
                </a>
                <select
                  className="infra-picker"
                  aria-label={zh ? "切换模块" : "Switch module"}
                  value={m.id}
                  onChange={(e) => (location.hash = route(e.target.value))}
                >
                  {areas.map((a, i) => (
                    <optgroup label={a[lang]} key={i}>
                      {modules
                        .filter((v) => v.area === i)
                        .map((v) => (
                          <option value={v.id} key={v.id}>
                            {v.id}　{v.name[lang]} {passed(v.id) ? "✓" : ""}
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </select>
              </div>
              <InfraMap
                key={m.id}
                lang={lang}
                checked={checked}
                moduleIndex={index}
                chapter={current}
                onChoose={jump}
              />
              <div className="neighbors">
                <span>{zh ? "关联模块" : "Related"}</span>
                {related.map((v) => (
                  <a key={v.id} href={route(v.id)}>
                    {v.id} {v.name[lang]} ↗
                  </a>
                ))}
              </div>
            </div>
            <article key={m.id} className="infra-detail">
              <small>
                MODULE {m.id}　/　{areas[m.area][lang]}
              </small>
              <h2>{m.name[lang]}</h2>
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
                  {zh ? "知识点" : "Topics"} <Counter value={doneCount(points)} /> / {points.length}
                  　·　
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
                      data-current={i === current}
                      open={expand || i === current}
                    >
                      <summary
                        onClick={(e) => {
                          if (!expand && !e.currentTarget.parentElement?.hasAttribute("open")) {
                            e.preventDefault();
                            jump(i);
                          }
                        }}
                      >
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
                            <li
                              id={"point-" + n}
                              className={focus === n ? "point-focus" : ""}
                              key={t[0]}
                            >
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
                  ? "进度保存在当前浏览器。知识点、章节自评和项目验收分别记录。"
                  : "Saved in this browser. Topics, reviews and projects are tracked separately."}
              </p>
            </article>
          </div>
        </>
      )}
      {listMode && (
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
      )}
    </motion.div>
  );
}
