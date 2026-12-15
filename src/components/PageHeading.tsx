
import type { ReactNode } from "react";

interface PageHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  aside?: ReactNode;
}

export function PageHeading({ eyebrow, title, description, aside }: PageHeadingProps) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {aside && <div className="page-heading__aside">{aside}</div>}
    </div>
  );
}
