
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
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
});

afterEach(() => {
  for (const root of roots.splice(0)) act(() => root.unmount());
  for (const mount of mounts.splice(0)) mount.remove();
});

describe("page smoke tests", () => {
  it("renders the home page", () => {
    const mount = renderPage("home");
    expect(mount.textContent).toContain("EMBER");
    expect(mount.textContent).toContain("知识图谱");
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
