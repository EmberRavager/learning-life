import { expect, it } from "vitest";
import { modules, areas } from "../src/data/infra";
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
