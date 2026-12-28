
import { useMemo, useState } from "react";
import { PageHeading } from "../components/PageHeading";
import { aiRoadmap, allTopics, branches, parents, prerequisites, topicById } from "../data";
import { DomainTabs } from "../features/knowledge-graph/DomainTabs";
import { TopicGrid } from "../features/knowledge-graph/TopicGrid";
import { roadmapLabFor, labHash } from "../features/visual-lab/models";
import { TopicInspector } from "../features/knowledge-graph/TopicInspector";
import { usePreferencesStore } from "../shared/state/preferences";
import { useProgressStore } from "../shared/state/progress";
import { t } from "../shared/utils/i18n";

export function KnowledgeGraphPage() {
  const language = usePreferencesStore((state) => state.language);
  const graph = useProgressStore((state) => state.graph);
  const [branchId, setBranchId] = useState(() => window.location.hash === "#ai-roadmap" ? "agent" : "engineering");
  const [selectedId, setSelectedId] = useState(() => window.location.hash === "#ai-roadmap" ? aiRoadmap[0].id : "os-process-thread");
  const [query, setQuery] = useState("");

  const branch = branches.find((item) => item.id === branchId) || branches[0];
  const selected = allTopics.find((topic) => topic.id === selectedId);
  const visibleGroups = useMemo(() => branch.groups.map((group) => ({
    ...group,
    nodes: group.nodes.filter((topic) => {
      const haystack = [topic.title, topic.desc, ...(topic.terms || [])].join(" ").toLowerCase();
      return haystack.includes(query.toLowerCase());
    })
  })).filter((group) => group.nodes.length), [branch, query]);

  const roadmapMatches = aiRoadmap.map((item, index) => ({ item, index })).filter(({item}) => [item.title, item.english, topicById.get(item.id)?.desc, ...(topicById.get(item.id)?.terms || [])].join(" ").toLowerCase().includes(query.toLowerCase()));
  const ordinaryGroups = visibleGroups.filter(group => group.title !== "大模型核心知识");
  const mastered = allTopics.filter((topic) => graph.statuses?.[topic.id] === "mastered").length;
  const prerequisiteTopics = selected ? (parents[selected.id] || []).map((id) => allTopics.find((topic) => topic.id === id)).filter((topic) => topic !== undefined) : [];
  const dependentTopics = selected ? prerequisites.filter((pair) => pair[0] === selected.id).map((pair) => allTopics.find((topic) => topic.id === pair[1])).filter((topic) => topic !== undefined) : [];

  const selectBranch = (id: string) => {
    const nextBranch = branches.find((item) => item.id === id);
    if (!nextBranch) return;
    setBranchId(id);
    setQuery("");
    if (id === "agent") { setSelectedId(aiRoadmap[0].id); return; }
    const firstTopic = nextBranch.groups.flatMap((group) => group.nodes)[0];
    setSelectedId(firstTopic?.id || "");
  };

  return (
    <div className="wrap page-wrap">
      <PageHeading
        eyebrow="KNOWLEDGE ATLAS / 01"
        title={language === "zh" ? "知识图谱" : "Knowledge atlas"}
        description={language === "zh" ? "知识不是孤立的卡片。查看领域、主题、先修关系和自己的学习状态。" : "Explore domains, topics, prerequisites and your learning state."}
        aside={<div className="atlas-progress"><strong>{mastered}/{allTopics.length}</strong><span>{t("mastered", language)}</span></div>}
      />
      <DomainTabs branches={branches} activeId={branch.id} language={language} onSelect={selectBranch} />
      <div className="atlas-layout">
        <section className="atlas-main">
          <div className="atlas-toolbar">
            <div><small>DOMAIN / {branch.num || branch.id}</small><h2>{branch.title}</h2></div>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索知识点或关键词" aria-label="搜索知识点或关键词" />
          </div>
          {branch.id === "agent" && (
            <section className="ai-roadmap" aria-label="AI 核心学习路线">
              <div className="ai-roadmap__header">
                <div><small>01–21 / LLM ROADMAP</small><h3>{language === "zh" ? "大模型核心 21 站" : "21 essential LLM stations"}</h3><p>{language === "zh" ? "按顺序学习，也可以直接跳到感兴趣的一站。" : "Follow the sequence or jump to any station."}</p></div>
                <span>{aiRoadmap.filter(item => graph.statuses?.[item.id] === "mastered").length}/{aiRoadmap.length} {t("mastered", language)}</span>
              </div>
              <div className="ai-roadmap__grid">
                {roadmapMatches.map(({item,index}) => (
                  <div key={item.id} className="ai-roadmap__entry">
                  <button type="button" data-roadmap-station={index+1} aria-pressed={selectedId === item.id} className={"ai-roadmap__card" + (selectedId === item.id ? " is-active" : "")} onClick={() => setSelectedId(item.id)}>
                    <span className="ai-roadmap__number">{String(index+1).padStart(2,"0")}</span>
                    <span><strong>{language === "zh" ? item.title : item.english}</strong><small>{item.group}</small></span>
                    <span className="ai-roadmap__state">{graph.statuses?.[item.id] === "mastered" ? "✓" : "↗"}</span>
                  </button>
                  <div className="ai-roadmap__actions"><a className="ai-roadmap__open" href={"cs107.html#note:" + item.id}>{language === "zh" ? "学习手记" : "Read"} ↗</a><a className="ai-roadmap__open" href={"lab.html"+labHash(roadmapLabFor(item.id)!.id,0,"ai-roadmap")}>{language === "zh" ? "互动实验" : "Experiment"} ▶</a></div>
                  </div>
                ))}
              </div>
              <small className="ai-roadmap__source">学习顺序参考：<a href="https://namiai.tech/map/" target="_blank" rel="noreferrer">纳米AI · 大模型学习路线图 ↗</a>；本站手记为独立整理。</small>
            </section>
          )}
          {(branch.id !== "agent" || ordinaryGroups.length > 0 || roadmapMatches.length === 0) && <TopicGrid
            groups={ordinaryGroups}
            selectedId={selectedId}
            language={language}
            progress={graph}
            onSelect={setSelectedId}
          />}
        </section>
        <TopicInspector
          topic={selected}
          status={selected ? graph.statuses?.[selected.id] : undefined}
          prerequisites={prerequisiteTopics}
          dependents={dependentTopics}
          language={language}
          onSelect={setSelectedId}
        />
      </div>
    </div>
  );
}
