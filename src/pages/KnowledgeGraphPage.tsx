
import { useMemo, useState } from "react";
import { PageHeading } from "../components/PageHeading";
import { StatusBadge } from "../components/StatusBadge";
import { TermChips } from "../components/TermChips";
import { allTopics, branches, parents, prerequisites, topicDescription, topicTitle } from "../data";
import { usePreferencesStore } from "../shared/state/preferences";
import { useProgressStore } from "../shared/state/progress";
import { t } from "../shared/utils/i18n";

export function KnowledgeGraphPage() {
  const language = usePreferencesStore((state) => state.language);
  const graph = useProgressStore((state) => state.graph);
  const [branchId, setBranchId] = useState("engineering");
  const initialBranch = branches.find((branch) => branch.id === "engineering");
  const initialGroup = initialBranch?.groups.find((group) => group.title === "计算机系统与操作系统") || initialBranch?.groups[0];
  const [groupTitle, setGroupTitle] = useState(initialGroup?.title || "");
  const [selectedId, setSelectedId] = useState("os-process-thread");
  const [query, setQuery] = useState("");

  const branch = branches.find((item) => item.id === branchId) || branches[0];
  const selected = allTopics.find((topic) => topic.id === selectedId);
  const groups = branch.groups;
  const visibleGroups = useMemo(() => groups.map((group) => ({
    ...group,
    nodes: group.nodes.filter((topic) => {
      const haystack = [topic.title, topic.desc, ...(topic.terms || [])].join(" ").toLowerCase();
      return haystack.includes(query.toLowerCase());
    })
  })).filter((group) => group.nodes.length), [groups, query]);
  const mastered = allTopics.filter((topic) => graph.statuses?.[topic.id] === "mastered").length;
  const required = selected ? (parents[selected.id] || []) : [];
  const next = selected ? prerequisites.filter((pair) => pair[0] === selected.id).map((pair) => pair[1]) : [];

  const selectBranch = (id: string) => {
    const nextBranch = branches.find((item) => item.id === id);
    if (!nextBranch) return;
    setBranchId(id);
    const group = nextBranch.groups.find((item) => item.nodes.length) || nextBranch.groups[0];
    setGroupTitle(group?.title || "");
    setSelectedId(group?.nodes[0]?.id || "");
  };

  return (
    <div className="wrap page-wrap">
      <PageHeading
        eyebrow="KNOWLEDGE ATLAS / 01"
        title={language === "zh" ? "知识图谱" : "Knowledge atlas"}
        description={language === "zh" ? "知识不是孤立的卡片。查看领域、主题、先修关系和自己的学习状态。" : "Explore domains, topics, prerequisites and your learning state."}
        aside={<div className="atlas-progress"><strong>{mastered}/{allTopics.length}</strong><span>{t("mastered", language)}</span></div>}
      />

      <div className="domain-tabs" role="tablist" aria-label={t("domains", language)}>
        {branches.map((item, index) => (
          <button
            type="button"
            role="tab"
            aria-selected={branch.id === item.id}
            className={branch.id === item.id ? "domain-tab is-selected" : "domain-tab"}
            key={item.id}
            onClick={() => selectBranch(item.id)}
          >
            <small>0{index + 1}</small>
            <span>{language === "en" ? item.title : item.title}</span>
            <b>{item.groups.reduce((sum, group) => sum + group.nodes.length, 0)}</b>
          </button>
        ))}
      </div>

      <div className="atlas-layout">
        <section className="atlas-main">
          <div className="atlas-toolbar">
            <div><small>DOMAIN / {branch.num || branch.id}</small><h2>{branch.title}</h2></div>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索知识点或关键词" aria-label="搜索知识点或关键词" />
          </div>
          <div className="atlas-groups">
            {visibleGroups.map((group) => (
              <section className="atlas-group" key={group.title}>
                <div className="atlas-group__heading">
                  <h3>{language === "en" ? (group.en || group.title) : group.title}</h3>
                  <span>{group.nodes.length.toString().padStart(2, "0")} TOPICS</span>
                </div>
                <div className="topic-grid">
                  {group.nodes.map((topic) => {
                    const isMastered = graph.statuses?.[topic.id] === "mastered";
                    const active = selectedId === topic.id;
                    return (
                      <button
                        type="button"
                        className={"topic-card" + (active ? " is-active" : "") + (isMastered ? " is-mastered" : "")}
                        key={topic.id}
                        onClick={() => { setSelectedId(topic.id); setGroupTitle(group.title); }}
                      >
                        <span className="topic-card__top"><i />{isMastered ? "✓ MASTERED" : topic.status || "TODO"}</span>
                        <strong>{topicTitle(topic, language)}</strong>
                        <small>{topic.terms?.slice(0, 3).join(" · ") || topicDescription(topic, language)}</small>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}
            {!visibleGroups.length && <div className="empty-state">{t("noResults", language)}</div>}
          </div>
        </section>

        <aside className="topic-inspector">
          {selected ? (
            <>
              <small>TOPIC INSPECTOR / {selected.id}</small>
              <h2>{topicTitle(selected, language)}</h2>
              <p>{topicDescription(selected, language)}</p>
              <StatusBadge status={graph.statuses?.[selected.id] || selected.status} />
              <h3>{t("keywords", language)}</h3>
              <TermChips terms={selected.terms} />
              <div className="inspector-links">
                <h3>{t("prerequisites", language)}</h3>
                {required.length ? required.map((id) => {
                  const topic = allTopics.find((item) => item.id === id);
                  return topic ? <button type="button" key={id} onClick={() => setSelectedId(id)}>{topic.title} ↗</button> : null;
                }) : <span>—</span>}
              </div>
              <div className="inspector-links">
                <h3>后续关联</h3>
                {next.length ? next.slice(0, 6).map((id) => {
                  const topic = allTopics.find((item) => item.id === id);
                  return topic ? <button type="button" key={id} onClick={() => setSelectedId(id)}>{topic.title} ↗</button> : null;
                }) : <span>—</span>}
              </div>
              <a className="button button--primary button--full" href={"cs107.html#note:" + selected.id}>打开学习手记 ↗</a>
            </>
          ) : <div className="empty-state">选择一个知识点查看详情。</div>}
        </aside>
      </div>
    </div>
  );
}
