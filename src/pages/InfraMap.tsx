import { useState, type CSSProperties } from "react";
import { modules, areas, topics, chapterId } from "../data/infra";

type Pair = [number, number];
// Suggested routes only. Every skill remains directly accessible.
export const routes: Pair[] = [
  [1, 2],
  [1, 4],
  [2, 3],
  [1, 7],
  [4, 9],
  [4, 5],
  [7, 8],
  [3, 8],
  [7, 11],
  [9, 10],
  [5, 6],
  [8, 12],
  [11, 13],
  [10, 14],
  [6, 14],
  [13, 15],
  [12, 15],
  [14, 15],
];
const coords: Pair[] = [
  [50, 89],
  [24, 89],
  [12, 69],
  [76, 89],
  [88, 69],
  [88, 46],
  [37, 69],
  [12, 46],
  [63, 69],
  [63, 46],
  [37, 46],
  [24, 25],
  [50, 25],
  [76, 25],
  [50, 6],
];
const colors = ["#86dcff", "#c8afff", "#76f2c6", "#ffad80", "#ffdc8a"];
const icons = [
  "M6 6H26V26H6Z M11 11H21V21H11Z M10 2V6M16 2V6M22 2V6M10 26V30M16 26V30M22 26V30M2 10H6M2 16H6M2 22H6M26 10H30M26 16H30M26 22H30",
  "M5 8C5 2 27 2 27 8S5 14 5 8V24C5 30 27 30 27 24V8M5 16C5 22 27 22 27 16",
  "M16 2L22 6V13L16 16L10 13V6ZM3 21L8 18L13 21V27L8 30L3 27ZM19 21L24 18L29 21V27L24 30L19 27ZM16 16V20M13 24H19M10 13L8 18M22 13L24 18",
  "M3 10L16 3L29 10L16 17ZM3 16L16 23L29 16M3 22L16 29L29 22",
  "M16 2L29 10V23L16 30L3 23V10ZM3 10L16 17L29 10M16 17V30M9 6L22 13V20L10 26",
  "M18 2L5 19H14L12 30L27 12H17Z",
  "M16 2L26 16L16 30L6 16ZM16 9L20 16L16 23L12 16ZM2 7L6 10M26 10L30 7M2 25L6 22M26 22L30 25",
  "M6 3L12 9L9 12L3 6L3 13L9 17L13 16L25 29L29 25L16 13L17 9L13 3ZM19 9L26 2L30 6L23 13M11 20L3 27L6 30L14 22",
  "M23 13A10 10 0 1 1 3 13A10 10 0 1 1 23 13ZM20 20L29 29M8 13H18M13 8V18",
  "M16 2L20 7L27 8L26 15L29 20L23 23L21 29L16 26L11 29L9 23L3 20L6 15L5 8L12 7ZM16 9L22 16L16 23L10 16Z",
  "M12 4H20V12H12ZM3 21H11V29H3ZM21 21H29V29H21ZM16 12V17M7 21V17H25V21",
  "M16 2L28 7V15Q27 24 16 30Q5 24 4 15V7ZM10 15L14 20L22 11",
  "M2 16Q16 -5 30 16Q16 37 2 16ZM21 16A5 5 0 1 1 11 16A5 5 0 1 1 21 16ZM16 2V5M16 27V30",
  "M16 3V28M11 28H21M4 9H28M8 9L2 21Q8 26 14 21ZM24 9L18 21Q24 26 30 21ZM12 6L16 2L20 6",
  "M2 8L10 14L16 3L22 14L30 8L26 24H6ZM7 28H25M16 13L19 17L16 21L13 17Z",
];
export function Crest({ index }: { index: number }) {
  return (
    <svg
      className="crest"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={icons[index]} />
    </svg>
  );
}
export const nicknames = [
  ["系统编程", "Systems"],
  ["网络与存储", "Networks"],
  ["分布式系统", "Distributed"],
  ["大模型原理", "LLMs"],
  ["训练与架构", "Training"],
  ["推理设施", "Inference"],
  ["运行时", "Runtime"],
  ["工具与协议", "Tools"],
  ["信息检索", "Retrieval"],
  ["上下文", "Context"],
  ["多智能体", "Multi-agent"],
  ["安全与沙箱", "Sandbox"],
  ["可观测性", "Tracing"],
  ["Agent 评估", "Evals"],
  ["平台架构", "Platform"],
];
const landscape = Array.from({ length: 4 }, (_, k) => {
  const pts = Array.from({ length: 241 }, (_, i) => {
    const x = i / 240;
    const d = Math.abs(0.5 - x) * 2;
    const y =
      610 +
      k * 42 -
      d ** 2 * (270 - 18 * k) +
      (Math.sin(i * 0.12 + k) +
        Math.cos(i * 0.31 + 4 * k) * 0.44 +
        Math.sin(i * 3.14 * 0.75) * 0.23 +
        Math.sin(i * 1.8) * 0.2) *
        33;
    return (x * 1000).toFixed(1) + "," + y.toFixed(1);
  }).join(" ");
  return (
    <polygon
      key={k}
      points={"0,700 " + pts + " 1000,700"}
      fill={["#395655", "#263e40", "#192e31", "#0c1b1e"][k]}
      stroke="#9c986b"
      strokeWidth=".6"
    />
  );
});
export function routeTo(id: number): number[] {
  const parent = routes.find(([, end]) => end === id);
  return parent ? [...routeTo(parent[0]), id] : [id];
}
export function InfraMap({
  lang,
  checked,
  moduleIndex,
}: {
  lang: number;
  checked: (s: string) => boolean;
  moduleIndex: number;
}) {
  const [hover, setHover] = useState(-1);
  const [group, setGroup] = useState(-1);
  const focus = hover < 0 ? moduleIndex : hover;
  const path = routeTo(focus + 1);
  const zh = lang === 0;
  return (
    <section className="skill-field" aria-label={zh ? "知识图谱" : "Skill tree"}>
      <div className="skill-board">
        <svg
          className="fresco"
          viewBox="0 0 1000 700"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <g opacity=".45">{landscape}</g>
          <g fill="none" stroke="#d8b876" opacity=".21">
            {[180, 190, 290, 296, 426, 441].map((r) => (
              <circle key={r} cx="500" cy="350" r={r} />
            ))}
            {Array.from({ length: 120 }, (_, i) => (
              <path key={i} d={`M500 54v${i % 10 ? 5 : 18}`} transform={`rotate(${i * 3} 500 350)`} />
            ))}
            <path d="M80 350L500 0L920 350L500 700Z M500 0V700 M0 350H1000" />
          </g>
          {Array.from({ length: 180 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 293.33) % 1000}
              cy={(i * i * 35.713) % 700}
              r={(i % 4) * 0.42 + 0.3}
              fill="#fce6ad"
              opacity={0.13 + (i % 5) * 0.11}
            />
          ))}
        </svg>
        <div className="ornaments" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="skill-plot">
          <svg className="paths" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
            {routes.map(([a, b]) => {
              const [x, y] = coords[a - 1],
                [u, v] = coords[b - 1],
                k = 5 * (y + v);
              const active = path.includes(a) && path.includes(b);
              const d =
                y === v
                  ? `M${10 * x} ${10 * y}H${10 * u}`
                  : `M${10 * x} ${10 * y}C${10 * x} ${k} ${10 * u} ${k} ${10 * u} ${10 * v}`;
              return (
                <g key={a + "-" + b} className={active ? "traced" : ""}>
                  <path d={d} />
                  <path d={d} />
                  <path d={`M${(x + u) * 5} ${k - 7}l5 7-5 7-5-7Z`} />
                </g>
              );
            })}
          </svg>
          {modules.map((m, i) => {
            const list = m.chapters.flatMap((_, j) => topics[chapterId(m.id, j)]);
            const n = list.filter((t) => checked("point/" + t[0])).length;
            const passed = checked(m.id + "/project");
            const selected = moduleIndex === i;
            return (
              <a
                key={m.id}
                className={
                  "skill" +
                  (group !== -1 && group !== m.area ? " faded" : "") +
                  (path.includes(i + 1) ? " traced" : "") +
                  (passed ? " passed" : "")
                }
                style={
                  {
                    left: coords[i][0] + "%",
                    top: coords[i][1] + "%",
                    "--hue": colors[m.area],
                  } as CSSProperties
                }
                href={"#module-" + m.id}
                title={m.name[lang] + " · " + n + " / " + list.length}
                onClick={(event) => {
                  if (selected && location.hash === "#module-" + m.id && innerWidth <= 920) {
                    event.preventDefault();
                    document.querySelector(".infra-detail")?.scrollIntoView();
                  }
                }}
                aria-current={selected ? "step" : undefined}
                aria-label={m.id + " " + m.name[lang] + " " + n + " / " + list.length}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(-1)}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(-1)}
              >
                <span className="medal" data-number={m.id} data-started={n > 0}>
                  <svg className="bezel" viewBox="0 0 100 100" aria-hidden="true">
                    <g stroke="currentColor" strokeWidth="1" fill="none">
                      <path
                        d="M50 0L66 20L80 34L100 50L80 66L66 80L50 100L34 80L20 66L0 50L20 34L34 20Z"
                        fill="#0a1719"
                      />
                      {Array.from({ length: 4 }, (_, r) => (
                        <path
                          key={r}
                          transform={`rotate(${90 * r} 50 50)`}
                          d="M36 10L50 2L64 10M46 10L50 5L54 10L50 14Z"
                          fill="#ad8548"
                        />
                      ))}
                      <circle cx="50" cy="50" r="39" strokeDasharray="1 3" />
                    </g>
                  </svg>
                  <Crest index={i} />
                  <svg className="gauge" viewBox="0 0 60 60" aria-hidden="true">
                    <circle
                      cx="30"
                      cy="30"
                      r="28"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      pathLength="100"
                      strokeDasharray={(n / list.length) * 100 + " 100"}
                    />
                  </svg>
                </span>
                <span className="skill-title">
                  <b>{passed ? "✓" : m.id}</b>
                  <span className="long-name">
                    {zh && i === 6 ? "Agent 运行时" : zh ? m.name[0] : nicknames[i][1]}
                  </span>
                  <span className="compact-name">{nicknames[i][lang]}</span>
                </span>
                {passed ? (
                  <span className="earned badge">{zh ? "★ 已验收" : "★ Passed"}</span>
                ) : (
                  n > 0 && (
                    <span className="earned">
                      {n}/{list.length}
                    </span>
                  )
                )}
              </a>
            );
          })}
        </div>
      </div>
      <div className="schools">
        {areas.map((a, i) => (
          <button
            key={i}
            aria-pressed={group === i}
            onClick={() => setGroup(group === i ? -1 : i)}
            style={{ "--hue": colors[i] } as CSSProperties}
          >
            {a[lang]}
          </button>
        ))}
      </div>
    </section>
  );
}
