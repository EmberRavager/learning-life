import { useState, type CSSProperties } from "react";
import { areas, chapterId, modules, topics } from "../data/infra";

type Point = [number, number];
const colors = ["#54dbff", "#ad94ff", "#52efbf", "#ffaf79", "#ff87bf"];
// Cluster related modules; the compact map is recomposed for a portrait viewport.
const wide: Point[] = [
  [9, 23],
  [26, 9],
  [28, 35],
  [9, 67],
  [26, 85],
  [30, 61],
  [50, 44],
  [45, 12],
  [46, 82],
  [64, 68],
  [64, 24],
  [83, 11],
  [90, 40],
  [85, 78],
  [74, 47],
];
const narrow: Point[] = [
  [15, 6],
  [50, 10],
  [85, 6],
  [15, 25],
  [50, 29],
  [85, 25],
  [50, 47],
  [15, 46],
  [15, 66],
  [50, 68],
  [85, 46],
  [85, 66],
  [15, 86],
  [50, 90],
  [85, 86],
];
// Links represent recommended learning dependencies, not hard requirements.
export const routes: Point[] = [
  [1, 2],
  [1, 3],
  [2, 3],
  [1, 4],
  [4, 5],
  [4, 6],
  [5, 6],
  [3, 7],
  [6, 7],
  [7, 8],
  [4, 9],
  [7, 10],
  [9, 10],
  [7, 11],
  [8, 11],
  [10, 11],
  [8, 12],
  [11, 12],
  [7, 13],
  [10, 14],
  [13, 14],
  [11, 15],
  [12, 15],
  [13, 15],
  [14, 15],
  [6, 15],
];
const branches: Point[][] = [
  [
    [24, 14],
    [78, 23],
    [40, 79],
  ],
  [
    [21, 15],
    [79, 15],
    [79, 76],
    [21, 76],
  ],
  [
    [21, 13],
    [79, 13],
    [83, 58],
    [50, 84],
    [17, 58],
  ],
  [
    [22, 11],
    [78, 11],
    [84, 46],
    [75, 80],
    [25, 80],
    [16, 46],
  ],
];
const textColor = (color: string) => ({ "--tint": color }) as CSSProperties;
function position(p: Point, q: Point, color: string): CSSProperties {
  return {
    ...textColor(color),
    "--x": p[0] + "%",
    "--y": p[1] + "%",
    "--mx": q[0] + "%",
    "--my": q[1] + "%",
  } as CSSProperties;
}
function starfield() {
  let seed = 49;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  return Array.from({ length: 560 }, (_, i) => (
    <circle
      key={i}
      cx={random() * 1440}
      cy={random() * 900}
      r={random() ** 4 * 1.25 + 0.28}
      opacity={0.16 + random() * 0.6}
    />
  ));
}
const sky = starfield();
function Orb({
  labels,
  checked,
  large = false,
}: {
  labels: string[][];
  checked: (k: string) => boolean;
  large?: boolean;
}) {
  const n = labels.filter((t) => checked("point/" + t[0])).length;
  return (
    <svg viewBox="-52 -52 104 104" className="orb" aria-hidden="true">
      <circle r="37" fill="none" stroke="currentColor" strokeWidth=".6" opacity=".42" />
      <circle r="29" fill="none" stroke="currentColor" strokeWidth="1.6" opacity=".2" />
      <circle
        r="29"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        pathLength="100"
        strokeDasharray={(100 * n) / labels.length + " 100"}
        transform="rotate(-90)"
      />
      {labels.map((t, i) => {
        const a = i * 2.39996,
          r = large ? 33 + ((i * 11) % 17) : 37 + ((i * 11) % 13);
        const done = checked("point/" + t[0]);
        return (
          <circle
            key={i}
            cx={r * Math.cos(a)}
            cy={r * Math.sin(a)}
            r={done ? 2.6 : 1.25 + (i % 3) * 0.37}
            fill={done ? "#fff" : "currentColor"}
            opacity={done ? 1 : 0.42 + (i % 4) * 0.14}
          />
        );
      })}
      <circle className="globe" r="20" fill="currentColor" />
      <circle r="20" fill="url(#sphere)" stroke="currentColor" strokeWidth=".65" />
      <ellipse
        rx="32"
        ry="8"
        transform="rotate(-28)"
        fill="none"
        stroke="currentColor"
        strokeWidth=".8"
        opacity=".8"
        strokeDasharray="78 67"
        strokeDashoffset="5"
      />
    </svg>
  );
}
type Props = {
  lang: number;
  checked: (key: string) => boolean;
  moduleIndex?: number;
  chapter?: number;
  onChoose?: (index: number) => void;
};
export function InfraMap({ lang, checked, moduleIndex, chapter = 0, onChoose }: Props) {
  const [hot, setHot] = useState(-1);
  const [filter, setFilter] = useState(-1);
  const local = moduleIndex !== undefined;
  const m = modules[moduleIndex ?? 0];
  const center: Point = [50, 45];
  const positions = local ? [center, ...branches[m.chapters.length - 3]] : wide;
  const mobile = local ? positions : narrow;
  const edges: Point[] = local
    ? m.chapters.map((_, i) => [0, i + 1] as Point)
    : routes.map(([a, b]) => [a - 1, b - 1]);
  const focus = hot >= 0 ? hot : local ? chapter + 1 : -1;
  const lit = (i: number) =>
    focus >= 0
      ? focus === i || edges.some(([a, b]) => (a === focus && b === i) || (a === i && b === focus))
      : filter < 0 || modules[i].area === filter;
  const nodes = local ? [m, ...m.chapters.map(() => m)] : modules;
  const zh = lang === 0;
  function lines(points: Point[], compact: boolean) {
    return (
      <svg
        className={compact ? "wires portrait" : "wires landscape"}
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {edges.map(([a, b], i) => {
          const [x, y] = points[a],
            [u, v] = points[b];
          const strong = focus >= 0 ? a === focus || b === focus : filter >= 0 && (lit(a) || lit(b));
          const bend = (i % 2 ? 1 : -1) * 0.11;
          return (
            <path
              key={i}
              vectorEffect="non-scaling-stroke"
              className={strong ? "bright" : ""}
              d={`M${x * 10} ${y * 10} Q${5 * (x + u) + (v - y) * 10 * bend} ${5 * (y + v) - (u - x) * 10 * bend} ${u * 10} ${v * 10}`}
              stroke={colors[nodes[a].area]}
              opacity={
                strong
                  ? 0.95
                  : focus >= 0 || filter >= 0
                    ? local
                      ? 0.48
                      : 0.14
                    : nodes[a].area === nodes[b].area
                      ? 0.59
                      : 0.33
              }
              strokeDasharray={nodes[a].area !== nodes[b].area && !strong ? "4 5" : undefined}
            />
          );
        })}
      </svg>
    );
  }
  return (
    <section
      className={"universe" + (local ? " closeup" : "")}
      style={textColor(colors[m.area])}
      aria-label={zh ? "知识图谱" : "Knowledge graph"}
    >
      <svg
        className="starfield"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="sphere" cx=".32" cy=".22" r=".85">
            <stop stopColor="white" stopOpacity=".98" />
            <stop offset=".42" stopColor="white" stopOpacity=".08" />
            <stop offset=".78" stopColor="#080f25" stopOpacity=".36" />
            <stop offset="1" stopColor="#080c21" stopOpacity=".94" />
          </radialGradient>
        </defs>
        <g fill="#bddefc">{sky}</g>
      </svg>
      <div className="skyplot">
        {lines(positions, false)}
        {lines(mobile, true)}
        {nodes.map((item, i) => {
          const root = local && i === 0;
          const sub = local && !root;
          const id = sub ? chapterId(item.id, i - 1) : item.id;
          const list = sub ? topics[id] : item.chapters.flatMap((_, j) => topics[chapterId(item.id, j)]);
          const progress = list.filter((t) => checked("point/" + t[0])).length;
          const shortNames = [
            "Programming & OS",
            "Networks & storage",
            "Distributed systems",
            "LLM foundations",
            "Training & models",
            "Inference",
            "Agent runtime",
            "Tools & protocols",
            "Retrieval & RAG",
            "Context & memory",
            "Multi-agent",
            "Security",
            "Observability",
            "Evaluation",
            "Agent platform",
          ];
          const title = sub
            ? item.chapters[i - 1][lang]
            : zh
              ? item.name[0]
              : shortNames[Number(item.id) - 1];
          const body = (
            <>
              <Orb labels={list} checked={checked} large={root} />
              <span className="planet-label">
                <span className="planet-name">
                  <em>{id}</em>
                  {title}
                </span>
                <span className="planet-score">
                  {progress} / {list.length}
                </span>
              </span>
            </>
          );
          const attrs = {
            className:
              "planet" +
              (root || (!local && i === 6) ? " major" : "") +
              (lit(i) ? "" : " faded") +
              (i === focus ? " active" : ""),
            style: position(positions[i], mobile[i], colors[item.area]),
            onMouseEnter: () => setHot(i),
            onMouseLeave: () => setHot(-1),
            onFocus: () => setHot(i),
            onBlur: () => setHot(-1),
          };
          if (root)
            return (
              <div key={id} {...attrs}>
                {body}
              </div>
            );
          if (sub)
            return (
              <button
                type="button"
                key={id}
                {...attrs}
                aria-pressed={chapter === i - 1}
                onClick={() => onChoose?.(i - 1)}
              >
                {body}
              </button>
            );
          return (
            <a key={id} href={"#module-" + id} {...attrs}>
              {body}
            </a>
          );
        })}
      </div>
      {!local && (
        <div className="sky-legend">
          {areas.map((a, i) => (
            <button
              key={i}
              style={textColor(colors[i])}
              aria-pressed={filter === i}
              onClick={() => setFilter(filter === i ? -1 : i)}
            >
              {a[lang]}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
