# ADR 0001 — Two views of one model
## Status
Accepted
## Date
2026-12-27
## Context
A phone needs to show the scene and a deterministic matching miniature.
## Decision
Use JavaScript, Three.js orthographic cameras, precomputed postcard and tray views of the original painted geometry, and DOM targets projected onto the globe.
## Consequences
### Positive
The miniature shares the geometry of the playable scene. Large targets need no dragging.
### Negative
WebGL 2 is required. Keep projected targets separate at small sizes.
## Alternatives considered
A flat sprite scene would require multiple art sets for rotation.
## Related
See docs/gameplan.md.
