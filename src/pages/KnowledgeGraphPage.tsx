
import { useMemo, useState } from "react";
import { PageHeading } from "../components/PageHeading";
import { allTopics, branches, parents, prerequisites } from "../data";
import { DomainTabs } from "../features/knowledge-graph/DomainTabs";
import { TopicGrid } from "../features/knowledge-graph/TopicGrid";
import { TopicInspector } from "../features/knowledge-graph/TopicInspector";
import { usePreferencesStore } from "../shared/state/preferences";
import { useProgressStore } from "../shared/state/progress";
import { t } from "../shared/utils/i18n";

export function KnowledgeGraphPage() {
  const language = usePreferencesStore((state) => state.language);
  const graph = useProgressStore((state) => state.graph);
  const [branchId, setBranchId] = useState("engineering");
  const [selectedId, setSelectedId] = useState("os-process-thread");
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

  const mastered = allTopics.filter((topic) => graph.statuses?.[topic.id] === "mastered").length;
  const prerequisiteTopics = selected ? (parents[selected.id] || []).map((id) => allTopics.find((topic) => topic.id === id)).filter((topic) => topic !== undefined) : [];
  const dependentTopics = selected ? prerequisites.filter((pair) => pair[0] === selected.id).map((pair) => allTopics.find((topic) => topic.id === pair[1])).filter((topic) => topic !== undefined) : [];

  const selectBranch = (id: string) => {
    const nextBranch = branches.find((item) => item.id === id);
    if (!nextBranch) return;
    setBranchId(id);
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
          <TopicGrid
            groups={visibleGroups}
            selectedId={selectedId}
            language={language}
            progress={graph}
            onSelect={setSelectedId}
          />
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
