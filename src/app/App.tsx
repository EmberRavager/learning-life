
import { useEffect, type ReactNode } from "react";
import { SiteLayout } from "../components/SiteLayout";
import { ErrorBoundary } from "./ErrorBoundary";
import { HomePage } from "../pages/HomePage";
import { KnowledgeGraphPage } from "../pages/KnowledgeGraphPage";
import { StudyPage } from "../pages/StudyPage";
import { BlogPage } from "../pages/BlogPage";
import { LabPage } from "../pages/LabPage";
import { RagPage } from "../pages/RagPage";
import { usePreferencesStore } from "../shared/state/preferences";

export function App() {
  const page = document.body.dataset.page || "home";
  const language = usePreferencesStore((state) => state.language);
  let content: ReactNode;

  useEffect(() => {
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
  }, [language]);

  switch (page) {
    case "lab":
      content = <LabPage />;
      break;
    case "map":
      content = <KnowledgeGraphPage />;
      break;
    case "course":
      content = <StudyPage />;
      break;
    case "blog":
      content = <BlogPage />;
      break;
    case "rag":
      content = <RagPage />;
      break;
    default:
      content = <HomePage />;
  }

  return (
    <ErrorBoundary>
      <SiteLayout page={page}>{content}</SiteLayout>
    </ErrorBoundary>
  );
}
