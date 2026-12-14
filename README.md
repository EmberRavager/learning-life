# Ember · 学习与实验

[个人主页](https://emberravager.github.io/learning-life/) · [知识图谱](https://emberravager.github.io/learning-life/physical-ai.html) · [RAG 检索实验](https://emberravager.github.io/learning-life/rag.html)

首页的方向计数来自当前浏览器中标为「已掌握」的知识点。点击图谱节点可点亮，再点一次恢复之前的状态。首页球体是示意图，具体先修关系见图谱。更改图谱内容时同步更新 art.js 的 groups 和 search.js 的索引。

## CS107 · 把机器看明白

课程入口为 cs107.html，旧版首页的课程与实验锚点会自动跳转。

一个独立制作的 CS107 中文自学辅助站。课程按 Stanford CS107 官方公开主题组织，使用原创中文讲解、原创示例代码与原创练习。

## 内容
- 27 个学习单元：Unix/C、Bits & Bytes、C Strings、Pointers、Stack/Heap、void*、函数指针、x86-64、堆分配器、优化与缓存。
- 8 个模块、7 个原创编程实验。
- 每个单元包含直觉解释、关键概念、原理说明、代码验证、理解检查和 Agent 工程连接。
- 学习进度和笔记保存在当前浏览器 localStorage，可导出 JSON；不会自动跨设备同步。

## Physical AI 知识图谱
- 新增 `physical-ai.html`：个人 Physical AI / Robot Agent 知识树，标注已有工程经验、待巩固、当前学习、待学习与后续进阶。
- 支持知识点搜索、状态筛选、展开/收起、学习状态更新与 JSON 进度导出；进度保存在当前浏览器 localStorage，不自动跨设备同步。
- 页面地址：`https://emberravager.github.io/learning-life/physical-ai.html`

## 本地运行
直接打开 `index.html`，或执行 `python3 -m http.server 8000` 后访问 `http://localhost:8000`。

## GitHub Pages
首次部署前，在仓库 Settings → Pages → Build and deployment → Source 中选择 **GitHub Actions**。之后推送到 `main` 会自动部署。

## 官方来源
- [Stanford CS107 官方课程主页](https://web.stanford.edu/class/cs107/)
- [官方 Syllabus](https://web.stanford.edu/class/cs107/syllabus)
- [官方 Resources](https://web.stanford.edu/class/cs107/resources/)
- [Computer Systems: A Programmer’s Perspective](https://csapp.cs.cmu.edu/3e/home.html)

## 版权与独立性
本项目与 Stanford University 无隶属关系，也不是 Stanford 官方课程材料。讲解、示例代码和练习为独立原创整理；不复制或重新分发 Stanford 受版权保护的讲义、视频、作业或其他课程材料。官方原始资料请通过上方链接访问。