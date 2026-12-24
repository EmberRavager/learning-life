# Live scene motion implementation plan
Goal: make existing 16 lessons show actual animated changes rather than instantaneous diagrams.
- Motion model: stable IDs, interpolated positions / server capacity / load / token counts, entering and exiting nodes and edges, tweened metrics, smooth camera, exact final state; test endpoints, interruption, nonnumeric values and all lessons.
- Stage: separate user platform/crowd, queue tiles, server racks, database disks and other glyphs; packet counts and direction derived from scene data. Manual pause/replay, focus inspection and zoom.
- Page: progressive numeric HUD, selectable playback speed, automatic lesson playback (opt-in), step transitions with reduced-motion support. Keep routes and progress keys.
- Validate full suite and build; compare an actual live transition visually at desktop and narrow widths, not only static screenshots. No new runtime dependencies.
