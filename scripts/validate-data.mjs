
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

async function load(name) {
  return JSON.parse(await readFile(resolve("src/data", name), "utf8"));
}

const [curriculum, practice, path, courses, notes, posts, roadmap] = await Promise.all([
  load("curriculum.json"), load("practice.json"), load("learning-path.json"),
  load("courses.json"), load("notes.json"), load("posts.json"), load("ai-roadmap.json")
]);

const topics = curriculum.branches.flatMap((branch) =>
  branch.groups.flatMap((group) => group.nodes.map((topic) => ({ ...topic, domain: branch.id })))
);
const roadmapErrors = [];
if (roadmap.length !== 21 || new Set(roadmap.map(station => station.id)).size !== 21) roadmapErrors.push("Invalid AI roadmap station count or duplicate ID");
for (const station of roadmap) {
  if (!station.title || !station.english || !station.url?.startsWith("https://")) roadmapErrors.push("Invalid roadmap fields: " + station.id);
  if (station.note) {
    if (topics.some(topic => topic.id === station.id)) roadmapErrors.push("Roadmap addition conflicts with stable ID: " + station.id);
    if (!station.note.walk?.length || !station.practice?.length || !Array.isArray(station.parents)) roadmapErrors.push("Incomplete roadmap lesson: " + station.id);
    topics.push({id: station.id, domain: "agent"});
    notes.shortNotes[station.id] = station.note;
    practice.checks[station.id] = station.practice;
    path.parents[station.id] = station.parents;
    courses.guide[station.id] = {links: [["primary", "primary", station.url]]};
  } else if (!topics.some(topic => topic.id === station.id)) roadmapErrors.push("Missing reused roadmap topic: " + station.id);
}
const ids = new Set(topics.map((topic) => topic.id));
const errors = [...roadmapErrors];

if (ids.size !== topics.length) errors.push("Duplicate topic IDs detected.");
for (const topic of topics) {
  if (!notes.shortNotes[topic.id]) errors.push("Missing study note: " + topic.id);
  if (!practice.checks[topic.id]) errors.push("Missing practice checks: " + topic.id);
  if (!path.parents[topic.id]) errors.push("Missing prerequisite entry: " + topic.id);
  if (!courses.guide[topic.id]) errors.push("Missing course reference: " + topic.id);
}
for (const [topicId, dependencies] of Object.entries(path.parents)) {
  if (!ids.has(topicId)) errors.push("Unknown prerequisite target: " + topicId);
  for (const dependency of dependencies) {
    if (!ids.has(dependency)) errors.push("Unknown prerequisite: " + dependency + " -> " + topicId);
  }
}
for (const module of curriculum.course.modules) {
  for (const lessonId of module.lessons) {
    if (!curriculum.course.lessons.some((lesson) => lesson.id === lessonId)) {
      errors.push("Missing course lesson: " + lessonId);
    }
  }
}
for (const id of Object.keys(notes.shortNotes)) {
  if (!ids.has(id)) errors.push("Orphan study note: " + id);
}
for (const post of posts) {
  if (!post.id || !post.title) errors.push("Blog post is missing a stable id or title.");
}

const visiting = new Set();
const visited = new Set();
function visit(id) {
  if (visiting.has(id)) {
    errors.push("Prerequisite cycle detected at: " + id);
    return;
  }
  if (visited.has(id)) return;
  visiting.add(id);
  for (const dependency of path.parents[id] || []) visit(dependency);
  visiting.delete(id);
  visited.add(id);
}
for (const id of ids) visit(id);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("Data validation passed: " + ids.size + " topics, " + Object.keys(notes.shortNotes).length + " notes, " + curriculum.course.lessons.length + " lessons, " + posts.length + " posts.");
