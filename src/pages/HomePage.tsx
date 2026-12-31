import NumberFlow from "@number-flow/react";
import { motion } from "motion/react";
import { InfraMap, routes, Crest, routeTo, nicknames } from "./InfraMap";
import { useEffect, useState } from "react";
import { areas, modules, research, researchFocus, topics, chapterId } from "../data/infra";
import { useProgressStore } from "../shared/state/progress";
import { usePreferencesStore } from "../shared/state/preferences";

import lessons from "../data/infraLessons.json";
const briefs: Record<string,string[]> = lessons;
const totalPoints = Object.values(topics).flat().length;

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
  const [reward, setReward] = useState("");
  const [m, setModule] = useState(selected);
  const [hash, setHash] = useState(location.hash);
  const [expand, setExpand] = useState(false);
  const [overview, setOverview] = useState(!location.hash.startsWith("#module-"));
  const listMode = overview && ["#overview", "#research", "#about"].includes(hash);
  useEffect(() => {
    if (!reward) return;
    const timer = setTimeout(() => setReward(""), 1900);
    return () => clearTimeout(timer);
  }, [reward]);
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
      if (window.innerWidth <= 920 && hash.startsWith("#module-"))
        panel?.scrollIntoView({ block: "start" });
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
          onChange={(e) => {
            const on = e.target.checked;
            toggle("infra/" + key, on);
            setReward(
              !on
                ? ""
                : key.startsWith("point/")
                  ? (zh ? "点亮 · " : "Learned · ") + label
                  : key.endsWith("/project")
                    ? (zh ? "获得徽章 · " : "Badge · ") + m.name[lang]
                    : "",
            );
          }}
        />
        {label}
      </label>
    );
  }

  const remaining = m.chapters.flatMap((_, i) => {
    const section = chapterId(m.id, i);
    return topics[section].map((t, j) => ({
      name: t[lang] ?? t[0],
      href: route(m.id) + "/" + section + "." + (j + 1),
      done: checked("point/" + t[0]),
    }));
  });
  const nextPoint = remaining.find(
    (t) => !t.done && t.href.startsWith(route(m.id) + "/" + chapterId(m.id, current) + "."),
  ) ??
    remaining.find((t) => !t.done) ?? { name: m.deliverable[lang], href: route(m.id) + "/project" };
  const successors = routes.filter(([a]) => a === index + 1).map(([, b]) => modules[b - 1]);
  const awarded = passed(m.id);
  const destination =
    awarded && successors.length
      ? { name: successors[0].name[lang], href: route(successors[0].id) }
      : nextPoint;
  useEffect(() => {
    if (path === "project") document.getElementById("project")?.scrollIntoView({ block: "nearest" });
    if (hash === "#map") window.scrollTo(0, 0);
  }, [hash]);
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
      key={listMode ? "list" : "tree"}
      className={"infra " + (listMode ? "library" : "space")}
    >
      <div className="map-head">
        <div>
          <h1>
            Agent Infra{" "}
            <span>{listMode ? (zh ? "目录" : "Outline") : zh ? "技能树" : "Skill tree"}</span>
          </h1>
          <p>
            {zh
              ? "从底部 01 起步，勾选知识点点亮技能环，通过项目验收获得徽章。"
              : "Start at the bottom. Select a skill to trace its path."}
          </p>
        </div>
        <div className="map-stats">
          <b>
            <Counter value={learned} />
          </b>{" "}
          / {totalPoints} {zh ? "知识点" : "topics"}　·　{count} / 15 {zh ? "验收" : "passed"}
          <progress aria-label={zh ? "知识点进度" : "Topic progress"} value={learned} max={totalPoints} />
        </div>
        <nav className="map-modes">
          <a href="#map" aria-current={!listMode ? "page" : undefined}>
            {zh ? "技能树" : "Tree"}
          </a>
          <a href="#overview" aria-current={listMode ? "page" : undefined}>
            {zh ? "全部目录" : "Outline"}
          </a>
        </nav>
      </div>
      {listMode ? (
        <>
          <div className="atlas-actions">
            <strong>
              {zh
                ? "5 大领域 · 15 个模块 · 57 章 · 524 项"
                : "5 domains · 15 modules · 57 chapters · 524 topics"}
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
          <div className="campaign">
            <InfraMap lang={lang} checked={checked} moduleIndex={index} />
            <article key={m.id} className="infra-detail">
              <a href="#map" className="back-skills">
                ↑ {zh ? "返回技能树" : "Back to tree"}
              </a>
              <div className="quest-head">
                <Crest index={index} />
                <div>
                  <small>
                    {areas[m.area][lang]}　/　{m.id}
                  </small>
                  <h2>{m.name[lang]}</h2>
                </div>
              </div>
              <p className="objective">{m.goal[lang]}</p>
              <div className="quest-route">
                <small>{zh ? "建议路线" : "Suggested path"}</small>
                {routeTo(index + 1).map((n) => (
                  <a key={n} href={route(modules[n - 1].id)} title={modules[n - 1].name[lang]}>
                    {nicknames[n - 1][lang]}
                  </a>
                ))}
              </div>
              <div className="quest-level">
                <span>
                  {zh ? "技能进度" : "Progress"}　<Counter value={doneCount(points)} /> / {points.length}
                </span>
                <span>
                  {awarded
                    ? zh
                      ? "◆ 验收通过"
                      : "◆ Passed"
                    : doneCount(points) === points.length
                      ? zh
                        ? "待验收"
                        : "Ready"
                      : zh
                        ? "项目未验收"
                        : "Not tested"}
                </span>
              </div>
              <div className="quest-bars">
                {m.chapters.map((c, i) => {
                  const list = topics[chapterId(m.id, i)];
                  return (
                    <button aria-label={c[lang]} title={c[lang]} key={i} onClick={() => jump(i)}>
                      <i style={{ width: (100 * doneCount(list)) / list.length + "%" }} />
                    </button>
                  );
                })}
              </div>
              <a
                className="quest-start"
                href={destination.href}
                onClick={(e) => {
                  if (destination.href === hash) {
                    e.preventDefault();
                    document
                      .getElementById(path === "project" ? "project" : "point-" + path)
                      ?.scrollIntoView({ block: "center" });
                  }
                }}
              >
                {zh ? "下一步" : "Next"}　{destination.name}　→
              </a>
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
                              <div style={{width:"100%",minWidth:0}}>
                                {mark("point/" + t[0], t[lang] ?? t[0])}
                                {zh && briefs[t[0]] && <details style={{margin:"6px 0 8px 24px",lineHeight:1.8,fontSize:14,whiteSpace:"normal"}}>
                                  <summary style={{cursor:"pointer",padding:0}}>自测 · {briefs[t[0]][0]}</summary>
                                  <p>{briefs[t[0]][1]}</p><p>{briefs[t[0]][2]}</p>
                                  <p><b>动手验证　</b>{briefs[t[0]][3]}</p>
                                  <details><summary style={{cursor:"pointer",padding:0}}>核对答案</summary>{briefs[t[0]][4]}</details>
                                </details>}
                              </div>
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
              <section className="infra-project" id="project">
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
              <div className="neighbors">
                <b>{zh ? "关联技能" : "Related skills"}</b>
                {related.map((v) => (
                  <a key={v.id} href={route(v.id)}>
                    {v.id} {v.name[lang]} ↗
                  </a>
                ))}
              </div>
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
      {reward && (
        <motion.div
          key={reward}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="skill-reward"
          role="status"
        >
          ✦　{reward}
        </motion.div>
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
