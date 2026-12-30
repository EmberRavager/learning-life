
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
    ["./", language === "zh" ? "能力树" : "Curriculum", "home"],
    ["lab.html", language === "zh" ? "互动实验" : "Lab", "lab"],
    ["./#research", language === "zh" ? "前沿研究" : "Research", "research"],
    ["cs107.html", t("study", language), "course"],
    ["blog.html", t("blog", language), "blog"]
  ];

  return (
    <>
      <header className="site-header">
        <div className="site-header__inner">
          <a className="brand" href="./" aria-label={language === "zh" ? "sleep 首页" : "sleep home"}>
            <span className="brand-mark"><i /><i /><i /></span>
            <span>sleep</span>
          </a>
          <nav className="main-nav" aria-label="Main navigation">
            {links.map(([href, label, key]) => (
              <a href={href} key={key} className={activePage === key ? "is-active" : ""}>{label}</a>
            ))}
            <a href="./#about">{t("about", language)}</a>
          </nav>
          <div className="header-actions">
            <button type="button" className="icon-button" onClick={() => setSearchOpen(true)} aria-label={t("search", language)}>⌕</button>
            <button type="button" className="language-button" onClick={toggleLanguage}>{t("language", language)}</button>
            <a className="github-link" href="https://github.com/EmberRavager/learning-life" target="_blank" rel="noreferrer">GitHub ↗</a>
          </div>
        </div>
      </header>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
