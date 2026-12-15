
import type { Branch, Language } from "../../types";
import { branchTitle } from "../../data";

interface DomainTabsProps {
  branches: Branch[];
  activeId: string;
  language: Language;
  onSelect: (id: string) => void;
}

export function DomainTabs({ branches, activeId, language, onSelect }: DomainTabsProps) {
  return (
    <div className="domain-tabs" role="tablist" aria-label="Knowledge domains">
      {branches.map((branch, index) => (
        <button type="button" role="tab" aria-selected={activeId === branch.id}
          className={activeId === branch.id ? "domain-tab is-selected" : "domain-tab"}
          key={branch.id} onClick={() => onSelect(branch.id)}>
          <small>0{index + 1}</small>
          <span>{branchTitle(branch, language)}</span>
          <b>{branch.groups.reduce((sum, group) => sum + group.nodes.length, 0)}</b>
        </button>
      ))}
    </div>
  );
}
