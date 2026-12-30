import { AnimatePresence, motion } from "motion/react";

import { useEffect, useMemo, useState, useRef } from "react";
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
  const results = useMemo(
    () => (query.trim() ? searchEntries(query, entries) : entries.slice(0, 6)),
    [query, entries],
  );

  const dialog = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.querySelector("input")?.focus();
    return () => {
      document.body.style.overflow = prev;
      before?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="search-overlay"
          role="presentation"
          onMouseDown={onClose}
        >
          <motion.section
            ref={dialog}
            initial={{ scale: 0.96, y: -12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.97, y: -6 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            onKeyDown={(e) => {
              const items = Array.from(dialog.current!.querySelectorAll<HTMLElement>("input,button,a"));
              const links = items.slice(2);
              const i = links.indexOf(document.activeElement as HTMLElement);
              if (e.nativeEvent.isComposing) return;
              if (e.key === "Tab") {
                e.preventDefault();
                const j = items.indexOf(document.activeElement as HTMLElement);
                items[(j + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
              } else if (links.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
                e.preventDefault();
                links[
                  e.key === "ArrowDown" ? (i + 1) % links.length : i <= 0 ? links.length - 1 : i - 1
                ].focus();
              } else if (e.key === "Enter" && document.activeElement === items[0]) links[0]?.click();
            }}
            className="search-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={t("search", language)}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="search-dialog__input">
              <span aria-hidden="true">⌕</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("searchPlaceholder", language)}
                aria-label={t("search", language)}
              />
              <button type="button" onClick={onClose}>
                {t("close", language)} <kbd>Esc</kbd>
              </button>
            </div>
            <div className="search-results">
              {results.length ? (
                results.map((entry) => (
                  <a
                    href={entry.href}
                    className="search-result"
                    key={entry.kind + entry.href + entry.title}
                    onClick={onClose}
                  >
                    <span className="search-result__kind">{entry.kind}</span>
                    <span className="search-result__body">
                      <strong>{entry.title}</strong>
                      <small>{entry.detail}</small>
                    </span>
                    <span aria-hidden="true">↗</span>
                  </a>
                ))
              ) : (
                <div className="search-empty">
                  {query ? t("noResults", language) : t("searchHint", language)}
                </div>
              )}
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
