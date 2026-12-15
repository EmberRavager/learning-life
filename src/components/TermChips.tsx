
interface TermChipsProps {
  terms?: string[];
  compact?: boolean;
}

export function TermChips({ terms = [], compact = false }: TermChipsProps) {
  if (!terms.length) return null;
  return (
    <div className={"term-chips" + (compact ? " term-chips--compact" : "")}>
      {terms.map((term) => <span className="term-chip" key={term}>{term}</span>)}
    </div>
  );
}
