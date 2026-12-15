# Ember

[主页](https://emberravager.github.io/learning-life/) · [知识图谱](https://emberravager.github.io/learning-life/physical-ai.html) · [学习手记](https://emberravager.github.io/learning-life/cs107.html) · [个人博客](https://emberravager.github.io/learning-life/blog.html)

纯静态个人站，直接运行 `python3 -m http.server 8000` 即可预览。推送到 main 后由 GitHub Actions 发布。

## 发布文章

编辑 posts.js，把新条目放在数组开头。首页提供博客入口，博客展示所有文章，搜索自动索引标题。id 使用唯一的英文短名。

```js
const posts = [
  {
    id: "my-first-note",
    title: "文章标题",
    date: "2026-12-14",
    body: ["第一段", "第二段"]
  }
]
```

## 页面和数据

- motion.js 提供首页粒子、指针视差、阅读进度与可选音效。home.js 提供导航、搜索、语言切换和博客。
- search.js 保存知识图谱与原有课程数据。map.js 渲染知识树、路线和项目。course.js 渲染课程和实验。
- 主界面支持中英文。CS107 教学正文、习题与个人文章使用原文。
- 掌握状态、笔记与进度保存在当前浏览器。沿用 physical-ai-knowledge-map-v1 和 cs107-field-notes-v1，可在对应页面导出。公开访客不会看到本机笔记。
- 课程为独立中文自学材料，与 Stanford University 无隶属关系。参阅 [CS107 官方课程](https://web.stanford.edu/class/cs107/)。

## 知识星球

- [AI Infra 星球视图](https://emberravager.github.io/learning-life/physical-ai.html#planet:infra)支持拖动、旋转、缩放、暂停、选择领域和点击节点。键盘用户可以通过领域选择器和节点列表访问相同内容。
- 图谱采用 art.js 的三维坐标、程序化地表、星环和可交互标签。infra.js 提供 18 个双语节点和 4 道练习。map.js 管理星球、树状视图、学习记录和 KV 实验。
- 一个掌握项计 100 XP，每 5 项升级。取消掌握会同步下调。挑战结果单独保存在当前浏览器的 infraTrials 中。
- [KV Cache 实验](https://emberravager.github.io/learning-life/physical-ai.html#kv-cache)按完整上下文的稠密 KV 存储计算，不代表实际显存峰值。可阅读 [Transformers 缓存策略](https://huggingface.co/docs/transformers/en/kv_cache)。

## 视觉与交互

首页以 Ember 原创机器人形象为主视觉，三张入口卡片对应知识图谱、学习手记和博客。AI Infra 从图谱的领域选择器或搜索进入。红色用于主操作，薄荷色标记进度与掌握反馈。音效默认关闭，可通过导航栏启用。系统开启减少动态效果时，星球默认暂停，粒子和视差关闭。

标题字标基于 Anton 字形轮廓，授权见 Anton-LICENSE.txt。站内图片以本地 WebP 加载，不依赖第三方图床。

## 发布后检查

1. 打开首页，检查插画、三个栏目入口、搜索和语言切换。
2. 打开知识图谱，选中 AI Infra，查看 KV Cache，确认调整上下文长度时估算值随之变化。
3. 在学习路线打开一个节点，关闭后检查阶段选择是否保持。项目实践勾选一个里程碑后刷新，确认计数保留。
4. 打开 CS107，验证选择题的重试与解析、笔记保存以及恢复上次阅读位置。

GitHub Pages 发布任务如果在同一个 run 中重复上传了同名产物，可通过 GitHub Actions 的 Run workflow 发起一次新的工作流运行。

## 总图和学习手记

overview.js 展示 8 个领域的主题与先修关系。skills.js 提供 Agent 工程领域及双语练习。notes.js 按主题 ID 保存中文讲解、自测和 Agent 工程练习提示。study.js 负责阅读、分项练习和个人笔记。已有练习按位置存储，新增练习请追加到对应行末。\n\n- 模块 01 新增 Python 对象生命周期、引用计数、循环 GC、RSS 与内存分配器；模块 03 新增应用缓存 TTL、惰性过期、主动清理、容量上限与 LRU。应用缓存、CPU Cache 和模型 KV Cache 分开建模。

- 总图入口为 physical-ai.html，星球入口为 physical-ai.html#planet。
- cs107.html#note:async 打开异步与并发，末尾添加 :0 可定位第一项练习。
- cs107.html#course-map 保留原计算机系统课程。
- 练习勾选和主题掌握分别记录，笔记保存在当前浏览器。

## 按目标生成路线

- path.js 统一维护直接先修关系与章节。physical-ai.html#roadmap:agent-runtime 只展示学习 Agent Runtime 所需的分支。完整路线为 physical-ai.html#roadmap:all。
- 节点点亮是个人标记。阶段验收另需每个主题至少一项练习和一次自测确认。可以预览后续阶段。
- 修改依赖后执行 `node check-path.cjs`，校验中英文数据、目标覆盖、循环、排序及练习和手记关联。
- blog.html#learning-with-ai 是独立学习方法文章。posts.js 中的 article 字段只用于可信的静态 HTML。

## 课程索引

cs107.html#courses 汇总课程。courses.js 保存各版课程的原始链接与学习建议。按公开课表区分对应讲次和相关课程，CS329Z 有视频时按视频标题标示讲次。notes.js 用独立字段保存讲解、自测与演算，正文可直接使用数学符号。发布前运行 node check-path.cjs。
