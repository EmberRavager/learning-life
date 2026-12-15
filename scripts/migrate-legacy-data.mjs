
import { readFile, mkdir, writeFile } from "node:fs/promises";
import vm from "node:vm";
import { resolve } from "node:path";

const legacy = resolve(process.cwd(), "legacy");
const output = resolve(process.cwd(), "src/data");
const sourceNames = ["search.js", "infra.js", "skills.js", "path.js", "courses.js", "notes.js", "posts.js"];
const source = await Promise.all(sourceNames.map((name) => readFile(resolve(legacy, name), "utf8")));

const prelude = [
  "var localStorage = { getItem: function () { return null; } };",
  "var tr = function (zh) { return zh; };",
  "var en = false;",
  "var window = {};",
  "var location = { hash: '' };",
  "var labels = ['Software Engineering','LLMs & Agents','Mathematics','Machine Learning','Robotics','Physical AI','AI Infra','Agent Engineering'];"
].join("\n");

const bridge = [
  "const nodes = branches.flatMap(function (branch) { return branch.groups.flatMap(function (group) { return group.nodes.map(function (topic) { return Object.assign({}, topic, { domain: branch.id }); }); }); });",
  "const node = function (id) { return nodes.find(function (topic) { return topic.id === id; }); };",
  "const learned = function () { return false; };"
].join("\n");

const snapshot = [
  prelude,
  source[0], source[1], source[2],
  bridge,
  source[3], source[4], source[5], source[6],
  "const allTopicsSnapshot = branches.flatMap(function (branch) { return branch.groups.flatMap(function (group) { return group.nodes.map(function (topic) { return Object.assign({}, topic, { domain: branch.id }); }); }); });",
  "globalThis.__LEARN_LIFE_DATA__ = { course: course, branches: branches, milestones: milestones, infra: infra, nodes: allTopicsSnapshot, checks: checks, parents: parents, prerequisites: prerequisites, chapters: chapters, classes: classes, guide: guide, shortNotes: shortNotes, workedExamples: workedExamples, practiceHints: practiceHints, posts: posts, titlesEN: titlesEN, lessonsEN: lessonsEN, summariesEN: summariesEN, labels: labels };"
].join("\n");

const context = vm.createContext({ console });
vm.runInContext(snapshot, context, { timeout: 10000 });
const data = context.__LEARN_LIFE_DATA__;

const outputs = {
  "curriculum.json": { course: data.course, branches: data.branches, milestones: data.milestones, infra: data.infra, nodes: data.nodes },
  "practice.json": { checks: data.checks, practiceHints: data.practiceHints },
  "learning-path.json": { parents: data.parents, prerequisites: data.prerequisites, chapters: data.chapters },
  "courses.json": { classes: data.classes, guide: data.guide },
  "notes.json": { shortNotes: data.shortNotes, workedExamples: data.workedExamples },
  "posts.json": data.posts,
  "i18n.json": { labels: data.labels, titlesEN: data.titlesEN, lessonsEN: data.lessonsEN, summariesEN: data.summariesEN }
};

await mkdir(output, { recursive: true });
for (const [name, value] of Object.entries(outputs)) {
  await writeFile(resolve(output, name), JSON.stringify(value, null, 2) + "\n", "utf8");
}
console.log("Migrated " + data.nodes.length + " topics, " + Object.keys(data.shortNotes).length + " notes and " + data.course.lessons.length + " lessons.");
