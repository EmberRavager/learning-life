
import { SiteLayout } from "../components/SiteLayout";
import { ErrorBoundary } from "./ErrorBoundary";
import { HomePage } from "../pages/HomePage";
import { KnowledgeGraphPage } from "../pages/KnowledgeGraphPage";
import { StudyPage } from "../pages/StudyPage";
import { BlogPage } from "../pages/BlogPage";
import { RagPage } from "../pages/RagPage";

export function App() {
  const page = document.body.dataset.page || "home";
  let content: React.ReactNode;

  switch (page) {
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
