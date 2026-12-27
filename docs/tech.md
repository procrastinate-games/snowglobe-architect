# Tech stack
## Engine / runtime
Three.js, ES modules, WebGL 2 and DOM buttons.
## Libraries / frameworks
Three.js with merged colored geometry. Vite with a relative base. No external runtime assets.
## Tooling
Node 24, npm ci, npm test, npm run build, Playwright against Chromium for browser QA.
## Project layout
src/core for orchestration, state and events, gameplay for projections, level for models, systems for audio and input, ui for localized rendering.
## Conventions
All storage starts with pg:snowglobe-architect:. English first, Russian by explicit choice. Publisher v8 stamps and embeds the game.
## Out-of-scope dependencies
No physics engine, account service or payments.
