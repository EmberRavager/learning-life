import lessons from "../src/data/infraLessons.json";
import { expect, it } from "vitest";
import { modules, areas, topics, chapterId, researchFocus, research } from "../src/data/infra";
import { shortNotes } from "../src/data";
import { labs } from "../src/features/visual-lab/models";
import { buildSearchIndex, searchEntries } from "../src/shared/utils/search";

it("keeps each module reachable with real notes and labs", () => {
  expect(areas).toHaveLength(5);
  expect(modules).toHaveLength(15);
  expect(new Set(modules.map((m) => m.area)).size).toBe(5);
  const entries = buildSearchIndex("zh");
  modules.forEach((m, i) => {
    expect(m.id).toBe(String(i + 1).padStart(2, "0"));
    expect(shortNotes[m.note]).toBeDefined();
    expect(new Set(m.chapters.map((c) => c[1])).size).toBe(m.chapters.length);
    const lab = m.resource?.[0].match(/^lab.html#([^/]+)\//);
    if (lab) expect(labs.some((item) => item.id === lab[1])).toBe(true);
    expect(searchEntries(m.name[0], entries).some((e) => e.href === "./#module-" + m.id)).toBe(true);
  });
});

it("covers all original chapter lists in order and keeps progress keys unique", () => {
  const expected = [[9,10,11],[8,11,7],[6,9,10,6],[9,9,16],[11,12,11,11,9,7],[8,12,6,8],[8,11,13,10,8],[9,11,10,7],[5,8,7,9,7],[9,10,12],[8,12,6],[9,9,15],[4,6,8],[7,10,15,6],[10,9,10,10]];
  expect(modules.map((m) => m.chapters.map((_, i) => topics[chapterId(m.id, i)].length))).toEqual(
    expected,
  );
  expect(Object.keys(topics)).toHaveLength(57);
  const labels = Object.values(topics)
    .flat()
    .map((t) => t[0]);
  expect(new Set(labels).size).toBe(524);
  expect(Object.keys(lessons)).toHaveLength(26);
  for(const [title,parts] of Object.entries(lessons)){
    expect(labels).toContain(title);
    expect(parts).toHaveLength(5);
    expect(parts.every(part=>part.trim().length>0)).toBe(true);
  }
  expect(researchFocus.length).toBe(research.length);
  expect(topics["1.1"].map((t) => t[0])).toEqual([
    "时间复杂度与空间复杂度",
    "数组、链表、哈希表",
    "栈、队列、堆、优先队列",
    "树、图、DAG、拓扑排序",
    "状态机",
    "Python 对象模型与引用机制",
    "类型系统、泛型与协议",
    "迭代器、生成器、装饰器",
    "异常处理与资源管理",
  ]);
});

it("returns the exact point for every full topic search", () => {
  const entries = buildSearchIndex("zh");
  for (const [id, items] of Object.entries(topics)) {
    const module = id.split(".")[0].padStart(2, "0");
    items.forEach(([title], i) =>
      expect(searchEntries(title, entries)[0]?.href).toBe(
        "./#module-" + module + "/" + id + "." + (i + 1),
      ),
    );
  }
});
