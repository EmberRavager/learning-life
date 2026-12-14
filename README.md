# Ember

[主页](https://emberravager.github.io/learning-life/) · [知识图谱](https://emberravager.github.io/learning-life/physical-ai.html) · [学习手记](https://emberravager.github.io/learning-life/cs107.html) · [个人博客](https://emberravager.github.io/learning-life/blog.html)

纯静态个人站，直接运行 `python3 -m http.server 8000` 即可预览。推送到 main 后由 GitHub Actions 发布。

## 发布文章

编辑 posts.js，把新条目放在数组开头。首页展示前三篇，博客展示所有文章，搜索自动索引标题。id 使用唯一的英文短名。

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

- art.js 绘制首页风景与指针交互。home.js 提供导航、搜索、语言切换和博客。
- search.js 保存知识图谱与原有课程数据。map.js 渲染知识树、路线和项目。course.js 渲染课程和实验。
- 主界面支持中英文。CS107 教学正文、习题与个人文章使用原文。
- 掌握状态、笔记与进度保存在当前浏览器。沿用 physical-ai-knowledge-map-v1 和 cs107-field-notes-v1，可在对应页面导出。公开访客不会看到本机笔记。
- 课程为独立中文自学材料，与 Stanford University 无隶属关系。参阅 [CS107 官方课程](https://web.stanford.edu/class/cs107/)。

## 知识星球

- [AI Infra 星球视图](https://emberravager.github.io/learning-life/physical-ai.html#planet:infra)支持拖动、旋转、缩放、暂停、选择领域和点击节点。键盘用户可以通过领域选择器和节点列表访问相同内容。
- 首页与图谱共用 art.js 的三维坐标、程序化地表、星环和可交互标签。infra.js 提供 18 个双语节点、先修关系和 4 道练习。map.js 管理星球、树状视图、学习记录和 KV 实验。
- 一个掌握项计 100 XP，每 5 项升级。取消掌握会同步下调。挑战结果单独保存在当前浏览器的 infraTrials 中。
- [KV Cache 实验](https://emberravager.github.io/learning-life/physical-ai.html#kv-cache)按完整上下文的稠密 KV 存储计算，不代表实际显存峰值。可阅读 [Transformers 缓存策略](https://huggingface.co/docs/transformers/en/kv_cache)。

