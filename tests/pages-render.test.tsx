import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { App } from "../src/app/App";
import { useProgressStore } from "../src/shared/state/progress";
import { usePreferencesStore } from "../src/shared/state/preferences";

const roots: Root[] = [];
const mounts: HTMLElement[] = [];

function renderPage(page: string): HTMLElement {
  document.body.dataset.page = page;
  const mount = document.createElement("div");
  document.body.appendChild(mount);
  const root = createRoot(mount);
  roots.push(root);
  mounts.push(mount);
  act(() => root.render(<App />));
  return mount;
}

beforeEach(() => {
  localStorage.clear();
  window.location.hash = "";
  document.body.innerHTML = "";
  useProgressStore.setState({ graph: {}, course: { completed: [], notes: {}, labDone: [] } });
  usePreferencesStore.setState({ language: "zh", soundEnabled: false });
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
    true;
});

afterEach(() => {
  for (const root of roots.splice(0)) act(() => root.unmount());
  for (const mount of mounts.splice(0)) mount.remove();
});

describe("page smoke tests", () => {
  it("renders the home page", () => {
    const mount = renderPage("home");
    expect(mount.querySelector("header .brand")?.textContent).toBe("sleep");
    expect(mount.querySelector("footer.site-footer")?.textContent).toContain("sleep");
    expect(mount.textContent).not.toMatch(/\bember\b/i);
    expect(mount.querySelector('.skill-field[aria-label="知识图谱"]')).not.toBeNull();
  });

  it("renders the knowledge graph and first module topics", () => {
    const mount = renderPage("map");
    expect(mount.textContent).toContain("知识图谱");
    expect(mount.textContent).toContain("进程、线程与协程");
    expect(mount.textContent).toContain("打开学习手记");
  });

  it("renders the study notes course catalog", () => {
    const mount = renderPage("course");
    expect(mount.textContent).toContain("学习手记");
    expect(mount.textContent).toContain("CS107");
    expect(mount.textContent).toContain("编程实验");
  });

  it("renders the blog index", () => {
    const mount = renderPage("blog");
    expect(mount.textContent).toContain("个人博客");
    expect(mount.textContent).toContain("两天学习记录");
  });

  it("renders the interactive RAG evaluation lab", () => {
    const mount = renderPage("rag");
    expect(mount.textContent).toContain("Precision");
    expect(mount.textContent).toContain("Recall");
  });
});

describe("AI roadmap", () => {
  it("opens the 21-station route from a direct link and selects a station", () => {
    window.location.hash = "#ai-roadmap";
    const mount = renderPage("map");
    const cards = mount.querySelectorAll<HTMLButtonElement>("[data-roadmap-station]");
    expect(cards).toHaveLength(21);
    expect(cards[0].textContent).toContain("Transformer");
    expect(cards[20].textContent).toContain("DeepSeek-V4");
    expect(mount.querySelectorAll('.ai-roadmap__entry a[href^="cs107.html#note:"]')).toHaveLength(21);
    act(() => cards[20].click());
    expect(mount.querySelector(".topic-inspector a.button")?.getAttribute("href")).toBe(
      "cs107.html#note:deepseek-v4",
    );
  });
  it("renders original explanation, practice and primary reading for a station", () => {
    window.location.hash = "#note:deepseek-v4";
    const mount = renderPage("course");
    expect(mount.querySelector(".note-article h1")?.textContent).toContain("DeepSeek-V4");
    expect(mount.querySelector(".practice-panel")?.textContent).toContain("压缩");
    expect(mount.querySelector(".note-article a[href*='deepseek.com']")).not.toBeNull();
  });
});

describe("interactive Agent Infra map", () => {
  it("opens fifteen module links and highlights a domain without losing nodes", () => {
    const mount = renderPage("home");
    expect(mount.querySelectorAll("a.skill")).toHaveLength(15);
    act(() => mount.querySelector<HTMLButtonElement>(".schools button")!.click());
    expect(mount.querySelectorAll("a.skill:not(.faded)")).toHaveLength(3);
    expect(mount.querySelector("a.skill[href='#module-03']")).not.toBeNull();
  });
  it("links chapter nodes to the original topic checklist", () => {
    window.location.hash = "#module-03/3.3";
    const mount = renderPage("home");
    expect(mount.querySelectorAll(".quest-bars button")).toHaveLength(4);
    expect(mount.querySelector(".topic-list[open]")?.textContent).toContain("Durable Execution");
    const point = mount.querySelector<HTMLInputElement>(".topic-list[open] li input")!;
    act(() => point.click());
    expect(mount.querySelector("progress")?.value).toBe(1);
    expect(useProgressStore.getState().graph.milestones?.["infra/point/Durable Execution"]).toBe(true);
  });
});
