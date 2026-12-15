
import type { TopicGroup, Language, GraphProgress } from "../../types";
import { topicDescription, topicTitle } from "../../data";
import { StatusBadge } from "../../components/StatusBadge";

interface TopicGridProps {
  groups: TopicGroup[];
  selectedId: string;
  language: Language;
  progress: GraphProgress;
  onSelect: (id: string) => void;
}

export function TopicGrid({ groups, selectedId, language, progress, onSelect }: TopicGridProps) {
  return (
    <div className="atlas-groups">
      {groups.map((group) => (
        <section className="atlas-group" key={group.title}>
          <div className="atlas-group__heading">
            <h3>{language === "en" ? (group.en || group.title) : group.title}</h3>
            <span>{group.nodes.length.toString().padStart(2, "0")} TOPICS</span>
          </div>
          <div className="topic-grid">
            {group.nodes.map((topic) => {
              const isMastered = progress.statuses?.[topic.id] === "mastered";
              return (
                <button type="button"
                  className={"topic-card" + (selectedId === topic.id ? " is-active" : "") + (isMastered ? " is-mastered" : "")}
                  key={topic.id} onClick={() => onSelect(topic.id)}>
                  <span className="topic-card__top"><i /><StatusBadge status={isMastered ? "mastered" : topic.status} /></span>
                  <strong>{topicTitle(topic, language)}</strong>
                  <small>{topic.terms?.slice(0, 3).join(" · ") || topicDescription(topic, language)}</small>
                </button>
              );
            })}
          </div>
        </section>
      ))}
      {!groups.length && <div className="empty-state">没有匹配的知识点。</div>}
    </div>
  );
}
