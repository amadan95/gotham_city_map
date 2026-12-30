# Gotham City in Clay

Open [Gotham City in Clay.html](Gotham%20City%20in%20Clay.html) directly in a WebGL 2 browser. The single file contains the city, ten faceted clay characters, local search, fonts and all three interactive tours. If the file is already open, reload it. No server, accounts or external assets are required.

This is an unofficial atlas of an imagined city. Rebuilt Gotham is the city you explore. Rewind, Same city, different worlds, and existing edition links still open the earlier settings and models. All footprints and distances belong to this atlas.

Nate Parrott’s [Clay Map](https://map.nateparrott.com/) inspired the interaction and zoom. [Eliot R. Brown’s mapmaking account](https://www.eliotrbrown.com/wp/gotham-city-map/) informed the islands and crossings. [DC’s history of Gotham](https://www.dc.com/blog/2022/10/10/a-brief-history-of-gotham-city), *Gates of Gotham*, *Detective Comics* #457 and both *Year One* stories informed the place notes. See the [illustrated references](SOURCES.md) for the six film and game settings.

## Rebuilt Gotham

Rebuilt Gotham brings the districts closer by shortening selected channels and approaches. Park Row keeps its narrow brick plots and sidewalks. Midtown keeps its high Art Deco towers, and Old Gotham opens onto a harbor framed by bridges and industrial roofs. The opening view looks across Park Row and the Diamond District. Press **F** to see the full city.

Search for **Park Row Workshops**, **Merchants’ Exchange**, **New Rotterdam Landing**, **Park Row Courthouse**, and **Wayne railway**. The Arkham campus also has separate pins for its mansion, intake, infirmary, penitentiary, gardens, and gatehouse. Search cards carry the sources for each atlas interpretation.

Try [the entire city](shots/geography/wide-city.jpg), [the bridge approach](shots/geography/wide-bridge.jpg), [Park Row](shots/density/avenue.jpg) and [the theater entrance](shots/geography/wide-street.jpg) at successively closer scales. In the atlas, search for **Monarch Street** and select **Park Row**. The highlighted stretch runs past the theater and clinic. Search for **Somerset Airfield** to fly across the islands, then press **F** to see both places in context.

## Explore

| Control | Action |
| --- | --- |
| Drag or arrow keys | Pan across the map. Drag to release a vehicle you are following. |
| Wheel, pinch, double tap, + or − | Zoom through districts, blocks and storefronts. |
| Rebuilt Gotham | Return to Rebuilt Gotham from a legacy edition link. Rewind shows the Clock during its historical sequence. |
| Layers button or M | Toggle a straight-down map with equal horizontal and vertical ground scale. |
| Fit or F | Frame the entire inhabited coast of the current interpretation. |
| Scale bar | Tap two points to measure straight-line ground distance. Tap again to start over. Escape or the distance control closes the ruler. |
| Compass or N | Reset north. For free rotation, enable orbit in Settings and use a right drag or two-finger rotation. |
| Search or / | Find a place, street, district, transit service or event. Try Crime Alley, Monarch Street, Wayne railway or Midnight screening. Type at least three letters for street suggestions. |
| Place card | Read about the place and copy a link to its location. |
| Vehicle | Follow an individual train or ferry. The rail card shows the full length of its loop. |
| Sun and cloud | Change the light and weather. |
| Space and Escape | Pause the simulation or exit a tour. A reduced-motion preference starts the map paused. |

Event balloons have been removed. The local screening, concert and tall ship can still be found through Search and Watch. Share links preserve the edition, optional place or street section, camera, orientation, straight-down setting, lighting and weather. A link to a local file works on a computer with that file at the same path.

## Watch

[**Fly across the expanded city**](gotham-survey.mp4) in a 36-second widescreen film. Follow the South Channel crossing to Park Row, Gotham Central and Wayne Tower. A ground scale in the lower right follows the camera from the archipelago to the marquee.

- **Play tour** follows the train to the Monarch Theatre, then rewinds to the bridge works and the 1609 landing. [Square film](gotham-rewind.mp4) and [portrait film](gotham-rewind-portrait.mp4) run for 38.3 seconds each.
- **Street patrol** plays six incidents in 42 seconds. Choose the lightning button on a phone or tap a moving figure to enter the tour. [Meet the cast](shots/street-patrol.png). Individual portraits are in [shots/cast](shots/cast/).
- **Same city, different worlds** is in Settings. [Watch the 48-second film](gotham-worlds.mp4) for the airship, the Narrows railway, the ferry canyon, the winter blockade, the island campus, the prison walls, the three rain-soaked islands and the future skyline.

In free exploration, a new incident starts every seven seconds in views from 1961 onward and in the screen interpretations. It yields to place inspections, vehicle follow, local events, the straight-down map, distance measurement and the historical tour. Use **Settings → Street incidents** to turn the appearances off. Drag, pinch, press Escape or choose Stop to interrupt a tour.

| Incident | Offender | Rescue |
| --- | --- | --- |
| Laughing gas scare at Park Row | The Joker releases violet and green mist. | Batman clears the street. |
| Jewel heist at Wayne Tower | Harley Quinn lifts a gem from its stand. | Batgirl retrieves it. |
| Vault break-in at County Courthouse | The Penguin takes the gold. | Batman secures the vault. |
| Power cut at Clock Tower | The Riddler trips the lighting circuit. | Robin restores the lamps. |
| Frozen water main at City Hall | Mr. Freeze encases the hydrant in ice. | Batgirl thaws the main. |
| Barricade breach at GCPD | Bane breaks through the barrier. | Commissioner Gordon secures the street. |

## Geography and motion

The authored grid still identifies places, streets, and camera positions in existing links. Rebuilt Gotham selectively shortens distances on that grid as it renders the new layout. The scale and ruler measure the displayed geography. Monarch Theatre keeps its 66 × 57 m shell, and its distance from Wayne Tower is now about 1.70 km.

Copper, Jade, and Wayne run on separate levels. Their schedules and stops follow the original animation clock. The new Wayne service brings the rail connection from *Batman Begins* into Rebuilt Gotham. Traffic, pedestrians, and vent steam pause together. Street Patrol keeps its six incident sequences with larger low-poly figures and closer framing.

## Run locally

For development, use Node 24 and npm from the project directory.

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

Open [the atlas](http://127.0.0.1:5173/), [Rewind](http://127.0.0.1:5173/?tour=rewind), [Street patrol](http://127.0.0.1:5173/?tour=patrol) or [Same city, different worlds](http://127.0.0.1:5173/?tour=worlds).

## Build and verify

```sh
npm run typecheck
npm test
npm run build
npm run verify
node tools/scale.mjs
node tools/navigation.mjs
node tools/density.mjs opening diamond avenue theater street
node tools/screen.mjs
node tools/smoke.mjs
node tools/replay.mjs
```

The build regenerates the standalone file and an HTTP deployment in `dist/`. Browser checks launch installed Chrome through Playwright Core on loopback servers. Use `node tools/perf.mjs` with the development server on port 5173 for three-second performance samples. [Verification notes](VERIFICATION.md) include screenshots and test scope.

## Record

```sh
node tools/films.mjs
node tools/survey.mjs
node tools/cast.mjs
```

The films command captures the four tour videos at 30 fps and checks the decoded H.264 output. The survey command renders the separate 1920 × 1080 flight with the same renderer and data. Add `--sample` to the survey command to inspect its 15 camera checkpoints. Use `node tools/films.mjs --sample` for selected frames. Individual exports use `npm run capture`, with optional `-- --portrait`, `-- --worlds` or `-- --patrol`. Chrome and FFmpeg with libx264 are required for capture. The Apple Silicon FFmpeg and FFprobe binaries are optional npm dependencies. Elsewhere install the tools on PATH or set `FFMPEG` and `FFPROBE` to their executable paths.

## Project files

- `src/data.ts`, `src/places.ts` and `src/geography.ts` define views, sites, coastlines, labels, local distances, measurement and fit.
- `src/scale.ts`, `src/rebuilt-grid.ts`, and `src/navigation.ts` handle the regional and local units, the compact map, camera flights, and searchable street sections.
- `src/districts.ts`, `src/fabric.ts` and `src/streetlife.ts` generate clipped streets, reserved lots, buildings and detailed intersections. The renderer caches close-up features in 480 m cells.
- `src/landscape.ts` and `src/workingwaterfront.ts` build the park, woods, estates, islands, amusement pier, docks and chemical port.
- `src/clay.ts` and `src/finish.ts` handle instancing, light, shadow, pigments, contact darkening, focus and transitions.
- `src/models.ts`, `src/landmarks.ts`, `src/editions.ts` and `src/neighborhood.ts` define miniature architecture, signs, streets and terrain.
- `src/world.ts` and `src/transit.ts` assemble each city and advance its traffic, machinery and atmosphere.
- `src/cast.ts` and `src/patrol.ts` draw and articulate the figures, props and effects using the clay renderer. Close-ups and the transparent portraits use these same models.
- `src/main.ts`, `src/ink.ts`, `src/ui.ts` and `src/tour.ts` manage interaction, projection, tours and deterministic capture.

See [references and design choices](SOURCES.md) and the original [creative brief](GOTHAM_CODEX_PROMPT.md).
