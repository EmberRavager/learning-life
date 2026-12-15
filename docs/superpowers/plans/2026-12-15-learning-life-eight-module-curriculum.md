# Learn Life 八大模块重构实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** 将 Learn Life 知识图谱、学习路线和课程索引统一为八个面向 Agent Platform 与 Robot Agent 的模块，同时保留既有学习记录。

**Architecture:** 在现有静态脚本架构上实施，不更换框架。path.js 在旧主题加载完成后集中重组节点并定义八个路线章节；新增主题沿用 checks、shortNotes、workedExamples、practiceHints、guide 和 parents 现有数据结构。

**Tech Stack:** 原生 JavaScript、GitHub Pages、Node.js、现有 check-path.cjs。

**Spec:** docs/superpowers/specs/2026-12-15-learning-life-eight-module-curriculum-design.md

## Global Constraints

- 保留现有 topic ID、graphKey='physical-ai-knowledge-map-v1'、bookKey='cs107-field-notes-v1'。
- 不删除或重写 CS107 专项课程页。
- 不改变六步教学法和现有进度存储 schema。
- 八个一级模块顺序必须与设计文档一致。
- 每个新增 topic 必须有 notes、checks、guide、parents。

## Review Focus

- 旧的 #branch:... 书签在领域 ID 改名后仍能打开合理的新模块。
- 中英文模式下新节点标题、描述、分组名称完整。
- 旧 topic 状态仍按稳定 ID 读取，不因移动分组而重置。
- 新增先修边不产生环，也不让后续模块成为前置条件。
- CS107 手记和课程索引仍可正常打开新增主题。

---

### Task 1: 重组八大模块和学习路线

**Files:**
- Modify: path.js
- Modify: check-path.cjs

**Interfaces:**
- Consumes: search.js、infra.js、skills.js 中创建的 branches 和稳定 topic ID。
- Produces: 八个领域 branches、parents、prerequisites、planIds、chapters、planFor。

- [ ] **Step 1: 先扩展检查脚本**
  - 断言领域数为 8。
  - 断言八个中文模块标题及顺序与设计一致。
  - 断言 chapters 数量为 8，章节标题和领域顺序一致。
- [ ] **Step 2: 运行现有检查并确认新断言失败**
  - Run: `node check-path.cjs`
  - Expected: 因当前领域标题/路线章节数量不符合新设计而失败。
- [ ] **Step 3: 在 path.js 中添加新主题节点**
  - 新增 ID：computer-systems、os-processes、cpu-scheduling、context-switch、locks-deadlocks、networking、database-systems、distributed-systems、reliability、performance-engineering、deployment-operations、security-engineering；另增加 cache-ttl、cache-lazy-expiration、cache-active-cleanup、cache-capacity、cache-lru、python-object-lifecycle、python-refcount、python-gc、python-rss、python-memory-allocator。
  - 为每个节点提供中英文标题与描述、默认 todo 状态和两到三个练习检查项。
- [ ] **Step 4: 重组 branches**
  - 在 linear/logistic/cnn 添加完成后收集所有节点对象。
  - 按设计文档重新分配到八个模块，确保每个 ID 恰好出现一次。
  - 保留旧领域别名所需的映射信息。
- [ ] **Step 5: 重建 parents 与八个 chapters**
  - 每个节点必须有 parents 项。
  - 所有跨模块先修必须指向同一模块或更早模块。
  - 八个章节的 topic 集合必须覆盖全部节点且无重复。
- [ ] **Step 6: 运行检查**
  - Run: `node check-path.cjs`
  - Expected: 新模块数量、标题、覆盖、先修顺序检查通过；若新增主题尚无 notes/guide，后续任务补齐后再要求全量通过。
- [ ] **Step 7: Commit**
  - Commit message: `restructure learning map into eight modules`

### Task 2: 补齐新增主题的学习材料

**Files:**
- Modify: skills.js
- Modify: notes.js
- Modify: courses.js

**Interfaces:**
- Consumes: Task 1 新增的 22 个 topic ID。
- Produces: 每个新增 topic 对应的 checks、shortNotes、workedExamples、practiceHints 和 guide。

- [ ] **Step 1: 为 22 个主题补充 checks**
  - 每个主题至少 2 个可操作练习。
- [ ] **Step 2: 为每个主题补充 shortNotes**
  - 必须包含 intro、section、idea、example、heading、extension、quiz、answer、walk。
  - walk 至少包含一组标题和两段讲解。
- [ ] **Step 3: 为每个主题补充 workedExamples 与 practiceHints**
  - 示例应能本地复现或明确标注为命令/伪代码。
- [ ] **Step 4: 为每个主题分配课程参考**
  - 复用已有课程，必要时增加 CS144、CS145、CS244B、CS155 等课程条目。
  - 不虚构课程讲次；没有明确讲次时留空。
- [ ] **Step 5: 运行检查**
  - Run: `node check-path.cjs`
  - Expected: 中文、英文两种模式均通过，所有主题都有 notes、checks、guide 和先修定义。
- [ ] **Step 6: Commit**
  - Commit message: `add production systems learning materials`

### Task 3: 更新导航、书签兼容和文档

**Files:**
- Modify: home.js
- Modify: map.js
- Modify: overview.js
- Modify: README.md
- Modify: physical-ai.html
- Modify: cs107.html
- Modify: index.html

**Interfaces:**
- Consumes: Task 1 的八个模块和别名映射。
- Produces: 中英文首页映射、图谱标签、旧领域书签兼容、缓存刷新版本。

- [ ] **Step 1: 更新 home.js 的八个英文领域标签**
- [ ] **Step 2: 更新 map.js 分组英文名称和旧领域书签别名解析**
- [ ] **Step 3: 更新 overview.js 的短标签映射**
- [ ] **Step 4: 更新 README 的八大模块说明**
- [ ] **Step 5: 更新相关 HTML 脚本版本号，确保浏览器加载新脚本**
- [ ] **Step 6: 运行检查**
  - Run: `node check-path.cjs`
  - Expected: 中文和英文两种模式全部通过。
- [ ] **Step 7: Commit**
  - Commit message: `update learning atlas navigation and docs`

## Final Verification

- Run `node check-path.cjs` and capture both language results.
- Review changed files for stable IDs, localStorage keys, script load order, and old bookmark aliases.
- Open a PR to main; do not publish directly to main.
