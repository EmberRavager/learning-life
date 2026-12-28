
import { labs, roadmapLabFor, labHash } from "../visual-lab/models";
import type { Language, Topic } from "../../types";
import { topicTitle, topicDescription } from "../../data";
import { StatusBadge } from "../../components/StatusBadge";
import { TermChips } from "../../components/TermChips";
import { t } from "../../shared/utils/i18n";

interface TopicInspectorProps {
  topic?: Topic;
  status?: string;
  prerequisites: Topic[];
  dependents: Topic[];
  language: Language;
  onSelect: (id: string) => void;
}

export function TopicInspector({ topic, status, prerequisites, dependents, language, onSelect }: TopicInspectorProps) {
  if (!topic) return <aside className="topic-inspector"><div className="empty-state">选择一个知识点查看详情。</div></aside>;

  return (
    <aside className="topic-inspector">
      <small>TOPIC INSPECTOR / {topic.id}</small>
      <h2>{topicTitle(topic, language)}</h2>
      <p>{topicDescription(topic, language)}</p>
      <StatusBadge status={status || topic.status} />
      <h3>{t("keywords", language)}</h3>
      <TermChips terms={topic.terms} />
      <div className="inspector-links">
        <h3>{t("prerequisites", language)}</h3>
        {prerequisites.length ? prerequisites.map((item) => (
          <button type="button" key={item.id} onClick={() => onSelect(item.id)}>{topicTitle(item, language)} ↗</button>
        )) : <span>—</span>}
      </div>
      <div className="inspector-links">
        <h3>后续关联</h3>
        {dependents.length ? dependents.slice(0, 6).map((item) => (
          <button type="button" key={item.id} onClick={() => onSelect(item.id)}>{topicTitle(item, language)} ↗</button>
        )) : <span>—</span>}
      </div>
      {labs.filter(lab=>lab.topics.includes(topic.id)).map(lab=><a key={lab.id} className="note-lab-link" href={"lab.html"+labHash(lab.id,0,roadmapLabFor(topic.id)?.id===lab.id?"ai-roadmap":"all")}><span>◇ INTERACTIVE LAB</span><strong>{lab.title}</strong><small>打开交互实验 ↗</small></a>)}
      <a className="button button--primary button--full" href={"cs107.html#note:" + topic.id}>打开学习手记 ↗</a>
    </aside>
  );
}
