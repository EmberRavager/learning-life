# Interactive Learning Studio Implementation Plan

> Implement sequentially with real tests and browser QA.

**Goal:** make the existing Learning Life a visual learning studio.
**Architecture:** pure deterministic lab functions define step scenes, shared SVG renderer and React controls present them; existing curriculum untouched.
**Tech Stack:** React, TypeScript, SVG, CSS, Vitest, Vite.
**Spec:** docs/superpowers/specs/2026-12-24-interactive-learning-design.md

## Steps
- [x] Test lab registry, queue model, caching arithmetic, retry semantics, RAG metrics, gradient descent, pathfinding and deep-link selection before adding the implementation.
- [x] Implement lab definitions and pure step builders; every metric derives from illustrative parameters.
- [x] Test navigation, controls, keyboard/replay and persistence isolation; implement responsive Lab UI and SVG stage.
- [x] Upgrade site chrome and homepage; link lab entry to original note pages without changing JSON or storage.
- [x] Run all project tests/typecheck/build, inspect real rendered desktop + mobile, verify prior routes and note progress; prepare branch delivery.

Expanded from 10 initial labs to 16 based on coverage of the existing curriculum: 68 stages across systems, databases, agents, AI infrastructure, ML, robotics and Physical AI. All original data files are unchanged.
