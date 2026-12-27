# Learn Life

**拖动一个参数，看看系统会发生什么。** 这里有 35 个交互实验，从请求排队、数据库事务，到大模型推理和机器人控制。

[打开网站](https://emberravager.github.io/learning-life/) · [AI 学习路线 · 21 站](https://emberravager.github.io/learning-life/lab.html#ai-roadmap) · [知识图谱](https://emberravager.github.io/learning-life/physical-ai.html) · [学习手记](https://emberravager.github.io/learning-life/cs107.html) · [博客](https://emberravager.github.io/learning-life/blog.html)

## 第一个实验，找回消失的 4 个任务

打开 [并发排队实验的第 4 步](https://emberravager.github.io/learning-life/lab.html#worker-queue/4)。把「峰值输入」设为 16。现在有 4 个 Worker，每个一轮最多处理 3 个任务。

这一轮能完成 12 个，队列里还有 4 个。**点下一步，积压变成了 0。系统变快了吗？**

<details>
<summary>对照「完成」和「上游等待」两个读数</summary>

| 步骤 | 容量 | 完成 | 队列积压 | 上游等待 |
| --- | ---: | ---: | ---: | ---: |
| [流量增加](https://emberravager.github.io/learning-life/lab.html#worker-queue/2) | 6 | 6 | 10 | 0 |
| [纵向扩容](https://emberravager.github.io/learning-life/lab.html#worker-queue/3) | 10 | 10 | 6 | 0 |
| [横向扩容](https://emberravager.github.io/learning-life/lab.html#worker-queue/4) | 12 | 12 | 4 | 0 |
| [背压](https://emberravager.github.io/learning-life/lab.html#worker-queue/5) | 12 | 12 | 0 | 4 |

最后两步的吞吐量相同。背压限制了进入队列的任务数，剩下 4 个在上游等待。只看内部队列长度，会漏掉这部分等待时间。

把输入从 16 调到 20，再预测这两个读数。计算过程见 [`buildQueue` 和排队场景](src/features/visual-lab/models.ts)。

</details>

## 选一个想弄明白的问题

| 我想知道 | 从这里动手 |
| --- | --- |
| 两个线程各加一次，为什么可能只加了一次？ | [共享计数器与互斥锁](https://emberravager.github.io/learning-life/lab.html#shared-counter/1) |
| 请求超时了，服务端到底有没有执行？ | [HTTP 超时与幂等重试](https://emberravager.github.io/learning-life/lab.html#http-retry/1) |
| 一条工具输出如何影响 Agent 的下一步？ | [跟踪一次 Agent Loop](https://emberravager.github.io/learning-life/lab.html#agent-loop/3) |
| 多取几条检索结果，精确率和召回率会怎么变？ | [RAG 检索实验](https://emberravager.github.io/learning-life/lab.html#retrieval/1) · [指标练习](https://emberravager.github.io/learning-life/rag.html) |
| 上下文越长，KV Cache 会多占多少显存？ | [调整上下文长度](https://emberravager.github.io/learning-life/lab.html#kv-memory/1) |
| 目标位置不变，前面多一堵墙会怎样？ | [A* 路径规划](https://emberravager.github.io/learning-life/lab.html#pathfinding/1) |

键盘焦点在控件外时，按 `←` / `→` 切换步骤，按 `R` 重播，空格暂停或继续。复制地址栏链接就能分享当前实验和步骤。需要对方看到相同的参数时，请把参数值也带上。

## 想系统地学

- [AI 路线](https://emberravager.github.io/learning-life/lab.html#ai-roadmap) 把 21 个知识点串成一条实验路径。先猜数值会如何变化，再调整参数，最后找一个让原判断失效的条件。
- [CS107 学习手记](https://emberravager.github.io/learning-life/cs107.html#course-map) 按 8 个模块整理了 27 节课和 7 个实验。可以从一节课进入，也可以回到[知识图谱](https://emberravager.github.io/learning-life/physical-ai.html)查前置知识。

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
