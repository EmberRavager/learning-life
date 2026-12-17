
# Ember · Learn Life

A personal learning and knowledge platform, rebuilt with React, TypeScript and Vite.

[Home](https://emberravager.github.io/learning-life/) · [Knowledge graph](https://emberravager.github.io/learning-life/physical-ai.html) · [Study notes](https://emberravager.github.io/learning-life/cs107.html) · [Blog](https://emberravager.github.io/learning-life/blog.html)

## Stack

- React + TypeScript for component-based UI and typed domain models.
- Vite for local development and static multi-page builds.
- Zustand for application state.
- JSON snapshots for curriculum, notes, prerequisites, course references and posts.
- Vitest for data integrity and utility tests.
- GitHub Pages for static deployment.

## Local development

```bash
npm install
npm run dev
```

## Validation and build

```bash
npm run data:validate
npm run typecheck
npm test
npm run build
npm run preview
```

## Architecture

```text
src/
  app/                  Application bootstrap and error boundary
  components/           Shared site shell and UI components
  data/                 Normalized curriculum and study content
  features/
    knowledge-graph/    Knowledge graph feature
    study-notes/        Notes, course catalog and practice
  pages/                Home, graph, study, blog and RAG pages
  shared/
    state/              Browser-compatible progress and preference stores
    utils/              Search, i18n and evaluation metrics
  styles/               Tokens, global, layout, component and page styles
scripts/                Content integrity validation
tests/                  Unit and data-integrity tests
legacy/                 Read-only snapshot of the previous static implementation
```

## Progress compatibility

The refactor deliberately preserves the existing browser storage keys and raw JSON shapes:

- `physical-ai-knowledge-map-v1`
- `cs107-field-notes-v1`
- `emberLang`
- `emberAudio`

No migration step clears these keys. The new stores read and write the same formats so existing learning progress remains available.

## Content updates

Edit the JSON files under `src/data/`; they are the canonical, actively maintained learning content. The original static data and implementation are preserved under `legacy/` for provenance and rollback. Do not regenerate `src/data/` from `legacy/`, because the current learning notes and knowledge graph have evolved beyond that original snapshot. Run `npm run data:validate` after content changes.
