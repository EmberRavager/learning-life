# Learn Life

**听懂了一个概念，能猜对下一步会发生什么吗？**

Learn Life 是一本可以动手做实验的计算机与 AI 学习笔记。选一个问题，先猜结果，再拖动参数，看哪一步跟你想的不一样。35 个实验都能直接在浏览器里试。

[打开网站](https://emberravager.github.io/learning-life/) · [AI 学习路线 · 21 站](https://emberravager.github.io/learning-life/lab.html#ai-roadmap) · [知识档案](https://emberravager.github.io/learning-life/physical-ai.html) · [学习手记](https://emberravager.github.io/learning-life/cs107.html) · [博客](https://emberravager.github.io/learning-life/blog.html)

## Agent Infra 能力树

[首页](https://emberravager.github.io/learning-life/)按 5 个领域整理 15 个模块，点击技能查看章节，金线表示建议学习路线。也可切换到[全部目录](https://emberravager.github.io/learning-life/#overview)查看所有章节与选修研究方向，可直接进入 [07 Agent Runtime & Harness](https://emberravager.github.io/learning-life/#module-07) 或其他模块。57 个章节下的 524 条知识点可展开和独立勾选。其中 26 项附有中文自测、案例、实作与参考答案。章节自评、项目验收和创作记录分别保存。勾选知识点会点亮对应技能环，项目验收单独计数。前沿研究为选修。

知识点清单见 [infraTopics.json](src/data/infraTopics.json)，中文标题用作进度键。目录维护在 [infra.ts](src/data/infra.ts)。链接沿用模块编号，进度使用原图谱 milestones 下的 infra/ 前缀。修改章节英文名时需迁移对应进度键。

## 先做一个实验，看看排队的任务去哪了

打开[并发排队实验的第 4 步](https://emberravager.github.io/learning-life/lab.html#worker-queue/4)，把「峰值输入」设为 16。现在有 4 个 Worker，每个一轮最多处理 3 个任务。算一下，这一轮能完成 12 个，队列里还积压 4 个。

点到第 5 步，队列清空了。**如果你是等着拿结果的人，能更早拿到结果吗？**

先看自己的预测，再对照「完成」和「上游等待」这两个数字。

<details>
<summary>展开看消失的 4 个任务</summary>

| 步骤 | 容量 | 完成 | 队列积压 | 上游等待 |
| --- | ---: | ---: | ---: | ---: |
| [流量增加](https://emberravager.github.io/learning-life/lab.html#worker-queue/2) | 6 | 6 | 10 | 0 |
| [纵向扩容](https://emberravager.github.io/learning-life/lab.html#worker-queue/3) | 10 | 10 | 6 | 0 |
| [横向扩容](https://emberravager.github.io/learning-life/lab.html#worker-queue/4) | 12 | 12 | 4 | 0 |
| [背压](https://emberravager.github.io/learning-life/lab.html#worker-queue/5) | 12 | 12 | 0 | 4 |

两步都只完成了 12 个任务。第 5 步限制了能进入队列的数量，另外 4 个任务在上游等着。这就是这个实验里的**背压**。内部队列空了，用户还在等。

计算过程见 [`buildQueue` 和排队场景](src/features/visual-lab/models.ts)。

</details>

再回到第 4 步，把输入调到 20。先预测下一步的「完成」「积压」「上游等待」，再用实验核对。能解释这三个数字的去向，比记住「背压」一词更有用。

## 换一个你一直没想通的问题

不必从第一章开始。每个实验只改一个条件，试完用一句话说出原因。

| 先猜一猜 | 打开实验后试什么 |
| --- | --- |
| 两个线程各做一次加法，为什么可能只加了一次？ | [让它们同时读同一个数](https://emberravager.github.io/learning-life/lab.html#shared-counter/2)，对比加锁前后的写入顺序。 |
| 请求超时了，服务端有没有可能已经办完了？ | [让回执丢失](https://emberravager.github.io/learning-life/lab.html#http-retry/3)，再比较两种重试方式。 |
| Agent 选好工具后，下一轮多知道了什么？ | [跟踪一次工具调用](https://emberravager.github.io/learning-life/lab.html#agent-loop/3)，增大工具返回的内容，观察上下文如何变化。 |
| 检索多拿几份材料，答案依据会更好吗？ | [调整 Top-K](https://emberravager.github.io/learning-life/lab.html#retrieval/2)，对照精确率和召回率。再做一次[指标练习](https://emberravager.github.io/learning-life/rag.html)。 |
| 上下文长度翻倍，KV Cache 会多占多少显存？ | [把长度从 4096 调到 8192](https://emberravager.github.io/learning-life/lab.html#kv-memory/2)，再看并发时的结果。 |
| 终点没变，机器人为什么要绕路？ | [给地图增加障碍](https://emberravager.github.io/learning-life/lab.html#pathfinding/2)，观察 A* 重新规划的路径。 |

键盘焦点在控件外时，按 `←` / `→` 切换步骤，按 `R` 重播，空格暂停或继续。链接会记住实验和步骤，分享时记得另外告诉对方你设置的参数。

## 想系统地学

- [AI 路线](https://emberravager.github.io/learning-life/lab.html#ai-roadmap) 把 21 个知识点串成一条实验路径。先猜数值会如何变化，再调整参数，最后找一个让原判断失效的条件。
- [CS107 学习手记](https://emberravager.github.io/learning-life/cs107.html#course-map) 按 8 个模块整理了 27 节课和 7 个实验。可以从一节课进入，也可以回到[知识档案](https://emberravager.github.io/learning-life/physical-ai.html)查前置知识。

> 实验采用简化模型，读数用来观察变量关系，不能直接当作生产性能数据。学习进度保存在当前浏览器，访问过某一步只表示看过。清理网站数据或更换设备后，原进度可能无法读取。

## 本地运行

使用 Node.js 22 和 npm，与仓库的 [CI](.github/workflows/ci.yml) 保持一致。

```bash
git clone https://github.com/EmberRavager/learning-life.git
cd learning-life
npm install
npm run dev
```

打开 Vite 输出的地址，保留路径 `/learning-life/`。部署到其他路径时，同步调整 [Vite 的 base 配置](vite.config.ts)。

## 增加一个实验或一篇笔记

| 要改的内容 | 从哪里开始 |
| --- | --- |
| 场景参数、状态变化和指标 | [基础实验](src/features/visual-lab/models.ts) · [AI 实验](src/features/visual-lab/aiLabs.ts) |
| SVG 场景与交互 | [Stage](src/features/visual-lab/Stage.tsx) · [实验页](src/pages/LabPage.tsx) |
| 课程、笔记和前置关系 | [数据目录](src/data/) · [数据入口](src/data/index.ts) |
| 校验与测试 | [数据检查脚本](scripts/validate-data.mjs) · [测试用例](tests/) |

站点使用 React、TypeScript、Vite 和 Zustand。当前内容维护在 `src/data/`，`legacy/` 只保留旧版快照。请勿用旧快照覆盖现有课程数据。

```bash
npm run data:validate
npm run typecheck
npm test
npm run build
npm run preview
```

<details>
<summary>修改进度存储前，请保留这些兼容约定</summary>

[进度](src/shared/state/progress.ts)沿用 `physical-ai-knowledge-map-v1` 和 `cs107-field-notes-v1`。[偏好设置](src/shared/state/preferences.ts)沿用 `emberLang` 和 `emberAudio`。实验访问记录单独使用 `ember-visual-lab-visited-v1`。改动读写逻辑时请测试旧数据，保持原有 JSON 结构可读。

</details>

由 [sleep](https://github.com/EmberRavager) 维护。
