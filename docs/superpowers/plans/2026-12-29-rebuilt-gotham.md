# Rebuilt Gotham Implementation Plan

> Follow the approved design and verify each change through the atlas.

**Goal** Build one compact, lively clay atlas around Rebuilt Gotham.

**Architecture** Keep authored addresses and animation paths intact. Map them onto a compact physical grid for rendering and distance measurement. Consolidate landmarks in the place catalogue and keep the legacy editions available to their existing tours.

**Tech stack** TypeScript, Three.js, Vite, Node tests, and Playwright.

**Design** [A denser Rebuilt Gotham](https://chatgpt.com/space/page_9ead04644ac08191bdefeaed28371642)

## Constraints

Preserve tour order, motion timing, contact poses, named landmark links, and the standalone build. Size characters modestly on the map and enlarge close-up framing.

## Tasks

- [x] Add and test the invertible compact grid in `src/rebuilt-grid.ts`. Use it in `src/clay.ts` for geometry, camera and picking and in `src/geography.ts` for measurement. Check local scale and shorter district links.
- [x] Bring distinct sites into `src/places.ts` and render their models in `src/world.ts`. Filter everyday discovery in `src/main.ts` while keeping tour controls and direct legacy links usable. Check source credits, reservations and route continuity.
- [x] Give Rebuilt Gotham a warmer clay finish and close street detail. Add ambient motion driven by the existing simulation clock. Refine silhouettes in `src/cast.ts` and tune scale and framing in `src/patrol.ts`. Check held props and feet in patrol frames.
- [x] Verify the linked places, desktop and mobile tours, reduced motion, project tests, and standalone HTML. Use the existing browser harness and take before-and-after measurements.


## Verification

TypeScript and all 48 Node tests passed. Chrome verified landmark and route search, legacy links, map controls, reduced motion, and scale and projection on desktop and phone. Sampled Rewind, all eight adaptation chapters, and all six Street Patrol incidents on both viewports. The offline HTML opened in Chrome with networking disabled.
