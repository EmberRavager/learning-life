
import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";

interface SiteLayoutProps {
  page: string;
  children: ReactNode;
}

export function SiteLayout({ page, children }: SiteLayoutProps) {
  return (
    <div className="app-shell">
      <Header activePage={page} />
      <main id="main-content">{children}</main>
      <Footer />
    </div>
  );
}
