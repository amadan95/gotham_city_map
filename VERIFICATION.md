# Verification

## Build and browser

The atlas ran in Google Chrome on macOS using ANGLE Metal on an Apple M5 Pro. Most checks used a 1440 × 900 desktop and a 390 × 844 touch viewport at 2× device scale. Landmark close-ups used 1120 × 780. The mobile results come from Chrome emulation on the Mac. Performance on physical phones and other browsers remains unmeasured.

A clean install from the lockfile in a separate directory, TypeScript, all 42 Node tests and the production build passed. Vite emitted its size advisory for a 718.39 kB application script including Three.js, 223.03 kB gzipped. The 810 KiB standalone HTML embeds the script, CSS, fonts and license notices. In an offline Chrome context, the file restored the saved rainy Panessa Studios camera and then a Monarch Street link across a reload. There were no HTTP requests or console errors.

| Check | Observations |
| --- | --- |
| `npm run verify` | All 16 views opened without a console error or missing asset. Ten rapid clock changes settled on the final request. Returning to Rebuilt Gotham restored the initial 310 WebGL geometries. Reduced motion started paused. |
| Interaction | Desktop and emulated touch checks covered Crime Alley search, train follow, dragging to release, two rewinds, browser history, Arkham comparisons, shared links, weather, tour interruption and keyboard panning. Midnight screening still has a Watch action and there are no balloon targets. |
| `node tools/navigation.mjs` | Selected Monarch Street in Park Row, reloaded the highlighted street, flew to Somerset Airfield and back, and found Quayside. The long trip averaged 60 fps on each layout. Desktop and phone p95 frame intervals were 19.8 ms and 18.6 ms. The slowest frames took 37.9 and 29.6 ms. |
| `node tools/smoke.mjs` | Both the offline file and HTTP production build passed patrol playback, pause and exit, saved plan view, Crime Alley search, reload and rewind to 1609. |
| `node tools/replay.mjs` | Rewind visited modern Gotham, the bridge works and the Dutch landing at 60.01 fps overall. End choices, replay, stop and manual control passed. |
| `node tools/screen.mjs` | Reviewed 20 landmark close-ups. Both layouts opened patrol by selecting a figure, played five crimes, pursuits and resolutions, and exited cleanly. Incidents disappeared when switched off and in 1609. |

## City size and density

Rebuilt Gotham contains **34,634 ordinary buildings** across **4,083 occupied blocks** in **27 districts**. Landmarks and freestanding props are excluded from the building count. The 1,248 named road segments total 1,405.29 km of centerlines, with 509 distinct street names. The generator marks 2,090 intersections for close-up street furniture. Individual blocks retain deterministic IDs within the comparable grids.

`tools/growth.test.mjs` counts parcels, checks the physical theater shell and carriage sizes, and verifies the road and bridge connections. It checks parcel separation, dry corners and district assignment in the modern city, the bridge era, Begins, City and Knight. A straight line from Wayne Tower to the Monarch crosses 41 building footprints in 18 blocks. The ruler measures straight-line distance. Walking routes vary.

| View | Examples |
| --- | --- |
| Neighborhoods | [Park Row](shots/density/avenue.jpg) · [Chinatown](shots/density/chinatown.jpg) · [Old Gotham](shots/density/oldtown.jpg) · [Diamond District](shots/density/diamond.jpg) |
| Waterfront | [Amusement Mile](shots/density/pier.jpg) · [Tricorner shipyard](shots/density/yards.jpg) · [ACE island](shots/density/refinery.jpg) |
| Search | [District choices](shots/navigation/desktop-search.jpg) · [Selected street](shots/navigation/desktop-street.jpg) · [Flight](shots/navigation/phone-flight.jpg) · [Airfield](shots/navigation/phone-airfield.jpg) |

## Geographic scale

The 1,000 × 1,200 planning grid represents 12 × 14.4 km. The mainland continues west of the planning rectangle. Each unit equals twelve metres in both directions. The local sculpture conversion preserves the 66 × 57 m theater shell and 20.8 m train carriage. The coordinates are an artistic interpretation of a fictional city. Prop sizes and travel times are stylized. Use **M** to compare distances on a flat map, **F** to fit the coast and the scale bar to measure two ground points.

- `node tools/scale.mjs` projected the two ends of the visible scale bar back onto the ground. The displayed and measured lengths agreed within 0.2% at the opening, city, plan, bridge, theater block, close street, Wayne Tower in Knight, stadium and glasshouse views on desktop and emulated phone.
- Equal north and west distances projected to equal lengths on the plan. The two-point test measured the 1,905.89 m separation of Wayne Tower and the Monarch Theatre on both layouts. The interface rounds the result to 1.91 km.
- The model tests fit the inhabited shoreline and landmark bounds in all 16 views, in both camera modes, at 1440 × 900, 1024 × 768, 390 × 844 and 844 × 390. The browser test also checked the coast inside the available display area at full-city scale.
- Inspected the [desktop](shots/geography/wide-distance.jpg) and [phone](shots/geography/mobile-distance.jpg) ruler views after reserving space for both handles, the segment and the readout. The two landmark labels and the measurement remain distinct. Three tests in `tools/ruler.test.mjs` also cover label placement and restoration.

| Desktop | Emulated phone |
| --- | --- |
| [Full city](shots/geography/wide-city.jpg) · [Plan](shots/geography/wide-plan.jpg) | [Full city](shots/geography/mobile-city.jpg) · [Plan](shots/geography/mobile-plan.jpg) |
| [Bridge](shots/geography/wide-bridge.jpg) · [Monarch block](shots/geography/wide-block.jpg) · [Street](shots/geography/wide-street.jpg) | [Bridge](shots/geography/mobile-bridge.jpg) · [Monarch block](shots/geography/mobile-block.jpg) · [Street](shots/geography/mobile-street.jpg) |

## Rail safety

Copper, Jade and Wayne use closed loops. Trains on each line move in one direction. Each carriage follows the curve independently. The three rail deck elevations are 43.2 m, 19.8 m and 66.6 m in model metres.

`tools/rail.test.mjs` checks for reversing, retracing and self-crossing, including the closing seam. The test samples two complete timetables at 60 Hz with station stops. Its lower bound on separation allows for both four-car trains, couplers and the maximum distance they can close between samples. All values below are in the original regional grid units, with 12 m per unit. The animation compresses travel time.

| Line | Trains | Time sampled | Closest centers | Clearance lower bound |
| --- | ---: | ---: | ---: | ---: |
| Copper | 12 | 262.45 s | 96.86 | 88.67 |
| Jade | 10 | 216.44 s | 88.32 | 80.14 |
| Wayne | 1 | 140.43 s | Single train | — |

Road traffic follows local circuits. The train tests cover the rail timetable. Separate tests cover connected crossing endpoints, road circuits, bridge opening, station dwell, absence of commuter service in early and isolated views, and clearance of both flying lanes above the roofs.

## Frame sampling

`node tools/perf.mjs` sampled animation callbacks for three seconds per settled scene. The emulated phone rendered a 624-pixel-wide WebGL buffer below its higher-resolution text layer. Timing reflects the host GPU and display cadence.

| Scene | Desktop fps | Emulated phone fps | Desktop p95 frame interval | Emulated p95 |
| --- | ---: | ---: | ---: | ---: |
| Rebuilt Gotham | 60.11 | 60.08 | 17.4 ms | 17.2 ms |
| Monarch Theatre | 60.21 | 60.19 | 17.7 ms | 17.3 ms |
| New Rotterdam | 60.17 | 60.22 | 17.7 ms | 17.2 ms |

## Exports and visual inspection

`node tools/films.mjs` rendered the four tour exports and `node tools/survey.mjs` rendered the additional widescreen flight. All five are silent H.264 in yuv420p at 30 fps. The decoder read all 5,868 frames. Downsampled luminance checks found no blank frames or consecutive identical frames. Browser inspection covered both waves, clock selections, the ferry and landing, alternate settings, patrol incidents, the widescreen camera path and ending frames. The closing choice overlay appears only during interactive playback.

| Film | Resolution | Frames | Seconds |
| --- | --- | ---: | ---: |
| [Expanded city flight](gotham-survey.mp4) | 1920 × 1080 | 1,080 | 36 |
| [Rewind](gotham-rewind.mp4) | 1080 × 1080 | 1,149 | 38.3 |
| [Portrait rewind](gotham-rewind-portrait.mp4) | 1080 × 1920 | 1,149 | 38.3 |
| [Same city, different worlds](gotham-worlds.mp4) | 1080 × 1080 | 1,440 | 48 |
| [Street patrol](gotham-patrol.mp4) | 1080 × 1080 | 1,050 | 35 |

[South Channel](shots/survey/196.jpg) · [Park Row](shots/survey/339.jpg) · [Monarch Theatre](shots/survey/472.jpg) · [Gotham Central](shots/survey/680.jpg) · [Wayne Tower](shots/survey/839.jpg)

[First wave](shots/frames/rewind-0522.jpg) · [Steam ferry](shots/frames/rewind-0659.jpg) · [Second wave](shots/frames/rewind-0895.jpg) · [Landing](shots/frames/rewind-1020.jpg) · [Final hold](shots/frames/rewind-1148.jpg)

[Clay cast](shots/street-patrol.png) · [Patrol](shots/frames/patrol-0113.jpg) · [Wayne Tower](shots/landmarks/knight-wayne.jpg) · [Wonder Tower](shots/landmarks/city-wonder.jpg) · [Glasshouse](shots/landmarks/asylum-glass.jpg) · [Stadium](shots/landmarks/rises-stadium.jpg) · [Narrows](shots/landmarks/begins-arkham.jpg) · [River towers](shots/landmarks/dark-knight-marina.jpg)

See [research and artistic decisions](SOURCES.md) for the architecture, invented parcel histories and the unavailable X clip. Rewind uses the timing in the supplied storyboard. The optional patrol features eight original figures.
