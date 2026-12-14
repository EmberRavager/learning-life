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
