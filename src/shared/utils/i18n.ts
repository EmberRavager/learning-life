
import type { Language } from "../../types";

const messages: Record<Language, Record<string, string>> = {
  zh: {
    home: "首页", graph: "知识图谱", study: "学习手记", blog: "个人博客",
    about: "关于", search: "搜索", close: "关闭", language: "EN",
    openGraph: "探索知识图谱", openStudy: "进入学习手记", openBlog: "阅读博客",
    topics: "知识点", domains: "知识领域", progress: "学习进度",
    mastered: "已掌握", learning: "学习中", review: "需巩固", todo: "待学习", experience: "有工程经验", later: "后续深入",
    keywords: "关键词速记", notes: "我的理解", practice: "分项练习",
    reviewQuestion: "课后自测", explanation: "查看解析", markMastered: "点亮主题",
    undoMastered: "已掌握 · 撤销", prerequisites: "先修知识", related: "关联主题",
    courseIndex: "课程索引", allTopics: "全部知识点", noResults: "没有找到匹配内容",
    savedLocally: "笔记和进度保存在当前浏览器", allDomains: "全部领域",
    searchPlaceholder: "搜索知识点、术语、课程或博客…", searchHint: "输入关键词，按 Enter 打开",
    course: "课程", lessons: "课程讲次", labs: "编程实验", complete: "标记完成",
    completed: "已完成", reset: "恢复初始排序", relevant: "相关", ranking: "排序",
    precision: "查准率 Precision", recall: "召回率 Recall", reciprocalRank: "倒数排名 RR",
    readMore: "继续阅读", back: "返回", deliverable: "交付物", acceptance: "验收标准"
  },
  en: {
    home: "Home", graph: "Knowledge graph", study: "Study notes", blog: "Blog",
    about: "About", search: "Search", close: "Close", language: "中文",
    openGraph: "Explore the atlas", openStudy: "Open study notes", openBlog: "Read the blog",
    topics: "Topics", domains: "Domains", progress: "Learning progress",
    mastered: "Mastered", learning: "Learning", review: "Review", todo: "To study", experience: "Work experience", later: "Later",
    keywords: "Key terms", notes: "My notes", practice: "Practice",
    reviewQuestion: "Review question", explanation: "Show explanation", markMastered: "Mark mastered",
    undoMastered: "Mastered · Undo", prerequisites: "Prerequisites", related: "Related topics",
    courseIndex: "Course index", allTopics: "All topics", noResults: "No matching content",
    savedLocally: "Notes and progress are saved in this browser", allDomains: "All domains",
    searchPlaceholder: "Search topics, terms, courses or posts…", searchHint: "Type a keyword and press Enter",
    course: "Course", lessons: "Lessons", labs: "Labs", complete: "Mark complete",
    completed: "Completed", reset: "Reset ranking", relevant: "Relevant", ranking: "Ranking",
    precision: "Precision", recall: "Recall", reciprocalRank: "Reciprocal rank",
    readMore: "Continue reading", back: "Back", deliverable: "Deliverable", acceptance: "Acceptance"
  }
};

export function t(key: string, language: Language): string {
  return messages[language][key] || key;
}
