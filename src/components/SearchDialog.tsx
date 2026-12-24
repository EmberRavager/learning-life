
import { useMemo, useState } from "react";
import { buildSearchIndex, searchEntries } from "../shared/utils/search";
import { usePreferencesStore } from "../shared/state/preferences";
import { t } from "../shared/utils/i18n";

interface SearchDialogProps {
  open: boolean;
  onClose: () => void;
}

export function SearchDialog({ open, onClose }: SearchDialogProps) {
  const language = usePreferencesStore((state) => state.language);
  const [query, setQuery] = useState("");
  const entries = useMemo(() => buildSearchIndex(language), [language]);
  const results = useMemo(() => searchEntries(query, entries), [query, entries]);

  if (!open) return null;

  return (
    <div className="search-overlay" role="presentation" onMouseDown={onClose}>
      <section
        className="search-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={t("search", language)}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="search-dialog__input">
          <span aria-hidden="true">⌕</span>
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("searchPlaceholder", language)}
            aria-label={t("search", language)}
          />
          <button type="button" onClick={onClose}>{t("close", language)} <kbd>Esc</kbd></button>
        </div>
        <div className="search-results">
          {results.length ? results.map((entry) => (
            <a href={entry.href} className="search-result" key={entry.kind + entry.href + entry.title} onClick={onClose}>
              <span className="search-result__kind">{entry.kind}</span>
              <span className="search-result__body">
                <strong>{entry.title}</strong>
                <small>{entry.detail}</small>
              </span>
              <span aria-hidden="true">↗</span>
            </a>
          )) : (
            <div className="search-empty">{query ? t("noResults", language) : t("searchHint", language)}</div>
          )}
        </div>
      </section>
    </div>
  );
}
