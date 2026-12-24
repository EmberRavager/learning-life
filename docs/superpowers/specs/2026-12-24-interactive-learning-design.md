# Learning Life: interactive study studio

Goal: turn the existing learning site into a state-driven visual learning studio inspired by Designed to Scale, not a copied theme or source code.

- Keep existing React/TypeScript/Vite, all canonical JSON, historical entry URLs, progress keys, search and notes.
- Introduce a central Lab with a course tree, interactive isometric SVG models, a step navigator, explanatory panel, live computed metrics, pause/replay, free variables, and responsive layout.
- Start with representative system/agent/ML labs using original toy scenarios. Labels distinguish teaching simulations from measured production results. Link relevant existing notes; unsupported concepts remain readable and are not marked as interactive.
- Restyle existing pages into a readable warm paper / graphite / teal system rather than replacing the personal knowledge site.
- Make animation purposeful and accessible; reduced-motion, keyboard, mobile layout, existing language control, English lab titles and Chinese-first explanations.
- Avoid heavy rendering frameworks, external assets, migrations of the existing progress store, and false claims about course coverage.

Approaches: (1) skin-only redesign does not teach concepts; (2) rewrite all curriculum into animations at once risks breaking knowledge and progress; (3) modular lab renderer connected to original curriculum supports incremental expansion. Choose 3 with a unified visual system.
