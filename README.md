# Snowglobe Architect

A little winter composition puzzle for [Games to Procrastinate To](https://procrastinate.games/).

## Play

Match the postcard from left to right. Pick a toy, tap the corresponding numbered spot and tap again to turn it. A vertical double arrow leaves two possible headings, so turn the globe to see the other projection. Check both views after your last change. Start the snow when the two counters are full. Finish six postcards within 150 seconds of active puzzling. Earn 100 points per card and a point for each remaining whole second on the final card.

Press 1–5 to choose a toy in tray order and A–E for the numbered spots in order. V turns the globe, Z undoes, and Escape pauses or resumes. Tab and Enter operate all buttons. On touchscreens, tap the toys or their numbered circles. Select a placed toy from the tray to move it. Replacing a toy sends it back to the tray.

## Develop and verify

Use Node 24, npm and WebGL 2. Run `npm ci`, `npm test` and `npm run build`. Run `npm run dev` during development. For a production preview, run `npm run preview`. Open the URL that Vite prints.

`npm run test:browser` serves the build locally and plays it in headless Chromium. Set CHROME to the browser executable if it differs from /usr/bin/chromium. Screenshots go to test-results. After a build, `node tests/cover.mjs` uses that browser and ImageMagick convert to capture the text-free cover. Rebuild to include the new cover.

## Credits and storage

All toy meshes, scenery, artwork and UI icons were made for this game. The cover is a capture of the actual game. Snowlight is an original Sound-generated instrumental edited to loop with short edge fades and encoded as MP3 using FFmpeg. Interface clicks are synthesized with Web Audio. No external runtime assets.

Three.js is MIT-licensed. Lora and Nunito are under SIL OFL 1.1 and bundled via Fontsource. The license texts ship in public/licenses. Vite and Playwright Core are development tools. No license grant for the original game art, audio or source is implied by these third-party notices.

The browser stores only best, locale and mute under pg:snowglobe-architect:. No account is needed. The platform supplies the authorized cloud-save loader, metadata and sitemap at build time through Game Publisher v8.

For a single-file local build, run `npm run offline` immediately after `npm run build`. Open test-results/Snowglobe-Architect.html in a WebGL 2 browser. This local copy embeds all assets and license notices and does not include the portal cloud-save integration.
