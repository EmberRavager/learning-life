import { useEffect, useState } from "react";
import { usePreferencesStore } from "../shared/state/preferences";
import { t } from "../shared/utils/i18n";
import { SearchDialog } from "./SearchDialog";

interface HeaderProps {
  activePage: string;
}

export function Header({ activePage }: HeaderProps) {
  const language = usePreferencesStore((state) => state.language);
  const toggleLanguage = usePreferencesStore((state) => state.toggleLanguage);
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const sync = () => setHash(location.hash);
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const tab = activePage === "home" ? (hash === "#research" ? "research" : "home") : activePage;
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const links = [
    ["./#map", language === "zh" ? "技能树" : "Skill tree", "home"],
    ["lab.html", language === "zh" ? "互动实验" : "Lab", "lab"],

    ["./#research", language === "zh" ? "前沿研究" : "Research", "research"],
    ["cs107.html", t("study", language), "course"],
    ["blog.html", t("blog", language), "blog"],
  ];

  return (
    <>
      <header className="site-header">
        <div className="site-header__inner">
          <a className="brand" href="./" aria-label={language === "zh" ? "sleep 首页" : "sleep home"}>
            <span className="brand-mark">
              <i />
              <i />
              <i />
            </span>
            <span>sleep</span>
          </a>
          <nav className="main-nav" aria-label="Main navigation">
            {links.map(([href, label, key]) => (
              <a href={href} key={key} className={tab === key ? "is-active" : ""}>
                {label}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <button
              type="button"
              className="icon-button"
              onClick={() => setSearchOpen(true)}
              aria-label={t("search", language)}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="10" cy="10" r="7" />
                <path d="m15 15 6 6" />
              </svg>
              <span>{language === "zh" ? "搜索" : "Search"}</span>
              <kbd>
                {typeof navigator !== "undefined" && navigator.platform.includes("Mac")
                  ? "⌘ K"
                  : "Ctrl K"}
              </kbd>
            </button>
            <button type="button" className="language-button" onClick={toggleLanguage}>
              {t("language", language)}
            </button>
            <a
              className="github-link"
              href="https://github.com/EmberRavager/learning-life"
              target="_blank"
              rel="noreferrer"
            >
              GitHub ↗
            </a>
          </div>
        </div>
      </header>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
