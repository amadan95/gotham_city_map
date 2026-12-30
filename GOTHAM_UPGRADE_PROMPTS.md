# Gotham City in Clay — Definitive Upgrade Prompt Playbook

A sequenced, token-efficient set of **9 standalone prompts** optimized for **Astra 6.3 (persistent / autonomous execution)**.  
Instead of one giant prompt that bloats context, each prompt runs in its own **fresh thread**, targets an explicit file set, and ends with a strict build + targeted visual verification gate.

> **Core vision:** Elevate **`modern`** into the **Single Definitive Gotham**—blending the best architecture, districts, islands, atmosphere, and lore from comics, films, TV/animation, and the *Arkham* games into one cohesive clay-miniature map—with **per-building source attribution**, **source filter chips**, **10 faceted low-poly characters**, an **interactive Batcave cutaway**, and **Photo/Wallpaper mode**. Existing alternate edition IDs stay intact behind the scenes so existing tests keep passing.

---

## Execution Matrix & Run Order

| # | Milestone | Recommended Reasoning | Thread Mode | Attach Images? | Can Run Parallel? | Commit Message Suggestion |
| --- | --- | --- | --- | --- | --- | --- |
| **1** | Diverse Building Fabric & District Eras | **High** | Fresh thread (persistent OK) | No | Sequential (first) | `feat: diversify building fabric and district contrast` |
| **2** | Definitive `modern` Landmarks, Cliffs & Alive Motion *(split Batch A / B)* | **High** *(each batch)* or **Max** *(single pass)* | Fresh thread (persistent OK) | No | After #1 | `feat: merge definitive landmarks and living motion into modern` |
| **3** | Click-to-Inspect Source Badges & Search | **Medium** | Fresh thread | No | After #2 | `feat: add structured source badges and search attribution` |
| **4** | 10 Faceted Low-Poly Heroes & Villains | **High** | Fresh thread (persistent OK) | **YES — all 10 character PNGs ONLY here** | Anytime *(separate worktree if parallel)* | `feat: replace patrol cast with 10 faceted low-poly characters` |
| **5** | Source Filter Chips on `modern` | **Medium** | Fresh thread | No | After #3 | `feat: add source filter chips to modern view` |
| **6** | Heroes & Villains on Home Turf | **Medium–High** | Fresh thread | No | After #4 *(and #2 for exact landmark spots)* | `feat: place idle heroes and villains on home turf` |
| **7** | Batcave Cutaway + Photo/Wallpaper Mode | **High** | Fresh thread (persistent OK) | No | After #2 *(after #3 is nice-to-have)* | `feat: add interactive Batcave cutaway and photo mode` |
| **8** | Live “Gotham Night” Simulation & Batmobile / Batwing Dispatch | **High** | Fresh thread (persistent OK) | No | After #4, #6, #7 | `feat: add live Gotham Night events and Bat-vehicle dispatch` |
| **9** | Street-Level / Rooftop Immersion Cam | **High** | Fresh thread (persistent OK) | No | After #1, #2 *(best after #6)* | `feat: add street-level and rooftop immersion camera` |

---

## Astra 6.3 Persistent-Mode Best Practices

Follow these rules for every run to keep token cost low and visual quality high:

1. **One milestone per fresh thread.** Commit (or create a clean git checkpoint) before launching the next prompt so a visual tweak never puts earlier milestones at risk.
2. **Paste the Shared Execution Preamble** at the top of a thread if you want even stricter guardrails (already baked into each prompt below).
3. **Scope images strictly to Prompt 4.** Image tokens are re-sent on every turn; keep the 10 character PNGs out of Prompts 1–3 and 5–9.
4. **Use targeted screenshot commands—never `node tools/films.mjs` mid-way.** `tools/density.mjs` accepts specific shot names as arguments, letting the agent inspect only what changed. Save `node tools/films.mjs` for one final pass after Prompt 9.
5. **Preserve existing invariants.** Never delete the 16 edition IDs, break `npm test`, remove `GOTHAM_CODEX_PROMPT.md`, or commit external copyrighted assets/logos/extracted game meshes.

### Concept Visual Targets (Visual Reference Only)

All 7 matte sculpted-clay concept renders are saved in [`concepts/`](concepts/) for quick visual comparison (do **not** bundle them into `src/` or `dist/`, and avoid attaching them to code threads unless specifically comparing visual direction).

#### 1. Single Definitive Multi-Era Gotham (Wide Aerial — Prompts 1 & 2)
![Definitive Gotham Aerial](concepts/01-definitive-gotham-aerial.jpg)
*Old Gotham bluffs (cathedral, City Hall, GCPD Bat-Signal), Arkham Island with helicopter beam, Midtown/Diamond District (Wayne Tower, Gazette globe, Royal Hotel, Gotham Square Garden, River Towers, double-deck bridge), Gotham Stadium, drifting airship, elevated viaducts, Steel Mill & ACE Chemicals. (Minor AI-render quirk: a green train shares the foreground copper viaduct.)*

#### 2. Blue-Hour City Overview (Prompts 1 & 2)
![Blue-Hour Overview](concepts/02-blue-hour-overview.jpg)
*Balanced blue-hour density contrast across Old Gotham, Midtown skyline, Robinson Park glasshouse, Copper/Jade elevated trains, anchored casino ship, industrial piers, and suspension bridge.*

#### 3. Midtown, Diamond District & Park Row Close-Up (Prompts 1 & 2)
![Midtown and Park Row](concepts/03-midtown-park-row.jpg)
*Varied Art Deco setbacks, Wayne Tower limestone plaza, bronze-and-ivory globe tower, terracotta hotel terrace, cyan-lit research tower, vaulted Gotham Central train shed, Monarch Theatre marquee, corner clinic, and mismatched Victorian tenements.*

#### 4. Waterfront, Harbor & Industrial South (Prompt 2)
![Harbor and Industrial South](concepts/04-harbor-industrial-south.jpg)
*Standalone cyan-finned Iceberg Lounge beside the blue-domed museum, gleaming `Final Offer` riverboat casino, mint-mist ACE Chemicals, orange-lit sawtooth Steel Mill, gantry-crane shipyard, walled four-tower Blackgate island, and drifting airship.*

#### 5. Elevated Harbor Bluffs, Arkham Island & Robinson Park Conservatory (Prompt 2)
![Arkham Bluffs and Conservatory](concepts/05-arkham-bluffs-conservatory.jpg)
*Real coastal verticality and rocky cliffs under Arkham Island (graveyard, glasshouse, guard beam), elevated Robinson Park with winding paths and glowing verdigris conservatory, sweeping Harbor Lighthouse, Iceberg Lounge, `Final Offer`, GothCorp frost plaza, and Pioneers’ Bridge.*

#### 6. Old Gotham, GCPD & Home-Turf Heroes/Villains (Prompts 4 & 6)
![Old Gotham Home Turf](concepts/06-old-gotham-home-turf.jpg)
*L- and U-shaped Victorian tenements with mansard roofs, fire escapes, and water tanks—with Commissioner Gordon at the GCPD Bat-Signal, Batman perched overlooking Old Gotham, Batgirl on the Clock Tower balcony, and the Joker under a streetlamp near Monarch Theatre, Crime Alley, and Thompkins Clinic.*

#### 7. Wayne Manor & Interactive Batcave Cutaway (Prompt 7)
![Wayne Manor and Batcave Cutaway](concepts/07-wayne-manor-batcave-cutaway.jpg)
*Sculpted dark-slate bluff cut away beneath Wayne Manor’s conservatory and drive to reveal the glowing cyan Batcomputer catwalk, giant bronze penny, shadowed T-Rex silhouette, waterfall veil, and curved subterranean boat/vehicle tunnel exiting into the harbor.*

---

## Master Iconic Landmarks & Campus Guide *(Movies · TV · Comics · Games)*

Use this reference guide alongside **Prompt 2** so **Gotham City**, **Arkham Island**, **Blackgate Island**, **Wayne Manor**, and **Gotham Harbor** each read as authentic, multi-building landmarks rather than single isolated boxes. All geometry must be **original matte sculpted clay** (no franchise logos, copied level meshes, or copyrighted textures).

### A. Gotham City Proper (By District & Era)

| District / Era Feel | Iconic Landmark / Feature | Media Inspiration | Key Visual Silhouette / Moving or Lit Detail |
| --- | --- | --- | --- |
| **Diamond District & Midtown** *(Art Deco + Modern Glass)* | **Wayne Tower** | Comics, *BTAS*, *Nolan*, *Arkham Knight* | Stepped brass-ribbed Art Deco spire, verdigris crown, formal tree-lined plaza, lit upper terrace |
| | **Gotham Gazette / Globe Tower** | *Batman (1989)*, Comics | Limestone stepped tower crowned by a backlit bronze-and-ivory sculpted globe |
| | **Gotham Royal Hotel** | *Arkham Origins*, Comics | Twin-wing terracotta/limestone luxury hotel, arched colonnade, string-lit rooftop terrace |
| | **Shreck’s Department Store** | *Batman Returns (1992)* | Ornate Expressionist grand department store, stepped bronze marquee & glowing showcase windows |
| | **Stagg Enterprises** | *Arkham Knight*, Comics | Cantilevered modern glass-and-steel research tower with blinking aviation beacon |
| | **GothCorp** | *BTAS*, Comics | Sleek cryo/biotech corporate tower with restrained cool-cyan lab bands & rooftop vents |
| | **Gotham Bank** | *The Dark Knight (2008)* | Grand stone wings framing recessed vault entrance & portico columns |
| | **Stock Exchange** | *The Dark Knight Rises (2012)* | Classical colonnaded financial hall & stepped marble plaza |
| | **River Towers** | *The Dark Knight (2008)* | Twin cylindrical scalloped concrete towers beside widened river canyon |
| **Uptown, Heights & Amusement Mile** | **Gotham Square Garden / Knightsdome** | *The Batman (2022)*, Comics | Monumental circular ribbed-dome indoor arena, glowing marquee ring & entry plaza |
| | **Gotham Stadium** | *The Dark Knight Rises (2012)* | Intact open bowl w/ lit green pitch, warm floodlights, scoreboard & hovering camera blimp |
| | **Gotham University** | Comics, *BTAS* | Copper-roofed quad, stone gates, athletics oval & domed observatory |
| | **Panessa Studios** | *Arkham Knight* | Arched Hollywood-style soundstages, glowing roof sign & classic water tower |
| | **Amusement Mile Pier** | Comics, *BTAS*, *Arkham City* | Spinning lit Ferris wheel, compact wooden roller-coaster loop, scalloped booths & carnival bulbs |
| **Old Gotham & Civic Core** *(Victorian · 1890s)* | **Gotham Cathedral** | *Batman (1989)*, Comics | Soaring twin needle spires, rose window, flying buttresses & gargoyle ledges |
| | **City Hall** | *Gates of Gotham*, *The Batman (2022)* | Grand Beaux-Arts limestone hall, verdigris dome, formal plaza & fountains |
| | **Solomon Wayne Courthouse** | Comics, *Arkham City* | Broad stone steps, classical portico, flanking Gothic side turrets & glowing clock gable |
| | **GCPD Headquarters** | Comics, *BTAS*, *Arkham*, *Gotham* | Stepped soot-stone precinct, rooftop tank, helipad, parked squad cars & sweeping **Bat-Signal** |
| | **Clock Tower / The Belfry** | Comics, *Arkham Knight*, *Gotham Knights* | Freestanding Gothic clock tower w/ lit dials, balcony perch & arched stone base |
| | **Gotham Opera House** | *BTAS*, Comics | Curved grand copper-roofed theater hall w/ glowing arcade lamps |
| | **Flugelheim Museum** | *Batman (1989)* | Eccentric Beaux-Arts museum wing w/ arched skylights & warm evening façade glow |
| | **Wonder Tower** *(spire nod)* | *Arkham City* | Slender high observation spire rising behind Old Gotham’s walled edge w/ rotating red beacon |
| | **Gotham Armory** | Comics | Squat crenellated stone fortress block w/ heavy iron gates & floodlit courtyard |
| **Park Row, East End & Chinatown** *(1940s–80s Noir)* | **Monarch Theatre** | Comics, *BTAS*, *Arkham City* | Striped glowing marquee canopy, ticket booth, blade sign lighting letter-by-letter |
| | **Crime Alley** | *Detective Comics #457*, *BTAS* | Narrow cobblestone gap beside Monarch exit, flickering warm lamp & tiny memorial candle glow |
| | **Thompkins Clinic** | *Detective Comics #457*, *BTAS* | Modest corner brick clinic w/ glowing red cross & warm service-stair lamp |
| | **Mercy Hospital / Gotham Orphanage** | *The Batman (2022)*, Comics | Gothic pitched-slate complex, walled courtyard & glowing chapel/ward windows |
| | **Elliot Memorial Hospital** | Comics (*Hush*) | Classic stepped brick hospital wings, rooftop helipad & bright ambulance portico |
| | **Chinatown Market Lanes** | Comics, *Arkham Knight* | Overhead glowing red lantern strings, pagoda-style striped awnings & steaming street carts |
| **Bowery, Otisburg, Crown Point & The Narrows** | **The Iceberg Lounge** | *The Batman (2022)*, *BTAS*, *Arkham* | Standalone arctic club w/ sculpted cyan/ice-glass roof fins & warm dockside string lights |
| | **Gotham Museum of Antiquities** | *Arkham City* | Blue-domed classical museum hall & sweeping steps adjoining the park/Bowery |
| | **The Narrows** | *Batman Begins (2005)* | Dense stacked-roof inset island, overhead steam pipes, laundry lines & amber haze |
| | **Crown Point** | *The Batman (2022)*, *The Penguin (HBO)* | Gritty low-lying flooded waterfront tenement edge w/ concrete seawall & patched roofs |
| | **Sirens Club / Waterfront Lounge** | *Gotham (TV)*, Comics | Neon-trimmed corner club w/ glowing blade sign & warm alley awning |
| **Burnley, Tricorner & Industrial Shore** | **ACE / Axis Chemicals** | *Batman (1989)*, *BTAS*, *Arkham Knight* | Ivory twin stacks, pipe bridges, round vats & restrained mint-green mist plumes |
| | **Sionis Steel Mill** | *Arkham City*, *Arkham Origins* | Sawtooth brick furnace halls, crane gantry, twin stacks & warm orange ember sparks |
| | **Powers Industrial / Kord Annex** | *Batman Beyond*, Comics | Modernized steel-and-glass R&D annex & tank farm |
| | **Tricorner & Dixon Docks** | Comics, *Gotham Knights* | Dry docks, lattice gantry cranes, stacked shipping containers, tugs, barges & working lift bridge |
| | **Gotham Central Station** | Comics, *Atlas* | Vaulted iron-and-glass train shed connecting Copper/Jade lines & elevated platforms |
| **Bridges & Major Crossings** | **Pioneers’ Bridge** | *Arkham Origins* | Monumental twin masonry suspension towers, catenary cables & warm deck lamps |
| | **Sprang Bridge** | Comics | Historic iron-arch/suspension crossing linking uptown & central island |
| | **Bascule / Lift Bridge** | Comics, *Atlas* | Working opening span w/ warning lights & queued traffic for tall ships |
| **Parks** | **Robinson Park & Conservatory** | Comics, *BTAS* | Reservoir pond, winding paths, stone footbridges, bandshell & glowing verdigris ribbed glasshouse |

### B. Arkham Island — Full Multi-Building Campus *(Arkham Asylum · BTAS · Nolan · Gotham · Comics)*

Elevate Arkham Island on **steep sculpted rocky cliffs** across dark water so it reads like a dramatic, haunted fortress campus:
- **Intensive Treatment Center (North):** heavy stone intake wing, barred vehicle transfer bay, rooftop vents & warning beacon.
- **Arkham Mansion (Center):** historic Gothic flagship with tall clock spire, steep slate gables, grand front steps & Warden’s office glow.
- **Medical Facility (West):** hospital wing with glowing red cross, skylight roof, ambulance dock & courtyard wall.
- **Penitentiary (East/West):** maximum-security cell block tiers, barred gates, enclosed concrete exercise yard & floodlights.
- **Botanical Gardens (South-East):** massive ribbed green glasshouse dome + twin arched side conservatories w/ misty glowing emerald interior.
- **Island Grounds & Perimeter Details:**
  - **Main Iron Gatehouse & Ferry Dock** (arched stone entry, wrought-iron bars, lit landing pier)
  - **Amadeus Arkham Courtyard Statue & Fountain**
  - **Hilltop Graveyard** (tilted headstones, low stone wall, wrought-iron gate, drifting ground mist)
  - **Corner Guard Towers** w/ circling warm searchlights
  - **Coastal Cliff Service Grates** (nod to underground caves / Killer Croc’s lair / remote Batcave outpost)

### C. Blackgate Island — Full Maximum-Security Prison *(Arkham Origins · Blackgate · TDKR · Comics)*

Give Blackgate its own rugged **rocky harbor island** with unmistakable Alcatraz-style layered security:
- **Main Cell Blocks:** multi-tiered brutalist concrete wings with recessed barred windows & enclosed skybridge/catwalk connectors.
- **Administration Sector:** central warden tower, armored sally-port gate & razor-topped concrete perimeter wall.
- **Industrial / Power Sector:** brick boiler house, twin short stacks, elevated steel water tank & generator shed.
- **Exercise Yard & Floodlit Courtyard:** high chain-link/stone enclosure with tall corner mast lights.
- **4+ Corner Guard Towers:** elevated square/octagonal watch posts with sweeping amber harbor spotlights.
- **Guarded Ferry Landing & Seawall:** single heavily lit pier, patrol-boat slip, red warning beacons & rocky coastal breakwaters.
- **Seawall Drainage Grates:** subtle recessed cliff tunnels hinting at sub-level smuggling/infiltration routes.

### D. Wayne Manor Estate, Harbor & Outlying Locations

- **Wayne Manor Estate (Bristol Bluff):** Gothic limestone manor, slate gables, twin brick chimneys, glowing study window, **glass conservatory**, **winding gated approach drive**, **walled formal garden / hedge maze**, **Wayne Family Cemetery & Mausoleum** *(Thomas & Martha nod)*, and **cliffside waterfall** concealing the **Batcave tunnel exit**.
- **Gotham Harbor Icons:**
  - **Lady of Gotham:** colossal oxidized-verdigris statue (torch/scales silhouette) standing on her own rocky pedestal island in the southern bay *(Comics / Batman Forever vibe)*.
  - **Final Offer:** gleaming anchored riverboat casino ship with twin dark funnels, stacked lit decks, festive bulb strings & gentle bobbing *(Arkham Origins)*.
  - **Harbor Lighthouse:** striped stone lighthouse on a rocky headland with slowly sweeping golden beacon.
  - **Channel Buoys, Breakwaters & Tug/Ferry Wakes** framing an uninterrupted shipping lane.
- **West Mainland & Outskirts:**
  - **Somerset Airfield:** striped runway, control tower, hangars, beacon lights & parked miniature aircraft.
  - **Somerset Power:** twin ivory boiler flues & riverside substation.
  - **Slaughter Swamp** *(outer foggy marsh rim)*: gnarled dead trees, dark tidal pools, mist & weathered wooden shack *(Solomon Grundy comics nod)*.

---

## Prompt 1 — Diverse Building Fabric, District Eras & Breathing Room

*Fresh thread · Reasoning: **High** · Images: **None***

```markdown
# Milestone 1: Transform `modern` into a Varied, Multi-Era Single City Fabric

## Execution Rules
- Work autonomously through implementation, verification, visual inspection, and fixes until all gates pass.
- Edit ONLY the scoped files below. Keep diffs minimal, clean, and deterministic.
- Do NOT touch `src/cast.ts`, `src/patrol.ts`, `src/landmarks.ts`, `tools/films.mjs`, or `GOTHAM_CODEX_PROMPT.md`.
- Preserve all 16 view IDs, URL state restore, search, and existing test suites.

## Vision
Make **`modern`** the single definitive Gotham where users experience different eras and adaptations simply by panning across districts—not by swapping separate maps:
- **Old Gotham / Cathedral Hill:** Victorian stone, gas lamps, steep gables, corner turrets, crooked lanes
- **Park Row / East End / Bowery:** 1940s–80s neon-noir brick rows, fire escapes, rooftop water tanks, rusted el-tracks
- **Chinatown:** tight shopfronts, curved/striped awnings, glowing red lantern strings across narrow alleys
- **Midtown / Diamond District:** soaring Art Deco setbacks, brass fins, limestone plazas + modern glass slabs
- **Burnley / Tricorner:** spacious sawtooth steel mills, brick warehouses, pipe bridges, cranes, yards
- **Somerset / Bristol / North Ridge / Quarry Hill:** sparse, wooded ridge estates with generous breathing room
- **Founders’ influence (South edge):** layered modern glass rising above older brick & visible red steel girders

## Scope
- Primary files to edit: `src/fabric.ts`, `src/districts.ts`
- Read-only reference: `src/places.ts`, `src/data.ts`

## Required Changes
1. **Expand `Fabric.add()` massing families** from ~3 basic prisms to **9–10 genuinely distinct silhouettes** using existing clay primitives:
   - L-shaped and U-shaped courtyard apartments/blocks
   - Mansard-roofed Victorian brownstones & stepped-height rowhouses
   - Corner buildings with cylindrical/octagonal turrets & conical spires
   - Multi-stepped Art Deco mid-rises with vertical fins & recessed terraces
   - Sawtooth industrial sheds & brick warehouses with loading bays
   - Glass-and-stone modern slabs with podium bases & rooftop mechanical penthouses
   - Layered modern-over-old girder infill blocks (subtle Founders’ feel near Burnley/Old Gotham waterfront)
   - Compact civic/academic mini-quads & corner pocket plazas
   - Corner market blocks with canopies, water tanks, fire escapes & Chinatown lantern strings
2. **Create strong visual contrast & breathing room in `src/districts.ts`:**
   - Stop carpeting the entire mainland rim with uniform matching boxes. Cluster Somerset/Bristol/Quarry Hill/North Ridge around roads with open woods, yards, and rocky shore margins.
   - Cluster tall towers intentionally along the Diamond District / Midtown ridge descending smoothly toward Robinson Park and the rivers.
   - Tone down the overly bright orange-tan overview road grid contrast slightly so building silhouettes lead from wide zoom.
   - Keep all existing landmark `reserves()`, bridge ramps, and parcel seed determinism intact.
3. **Maintain performance & aesthetic:** preserve tile caching, instancing, and culling in `src/fabric.ts`. Keep matte sculpted-clay roughness (0.8–0.95); no glossy plastic.

## Verification Gate (Required Before Stopping)
1. Run:
   - `npm run typecheck`
   - `npm test`
   - `npm run build`
2. Capture ONLY these targeted views:
   - `node tools/density.mjs opening full diamond avenue oldtown chinatown mainland`
3. Visually inspect every generated JPEG in `shots/density/`. Fix any overlapping lots, clipped roads, floating details, or areas that still read as uniform extruded boxes, then re-verify.
4. Report exact files edited, commands run, test results, and any remaining visual caveats. Stop once clean.
```

---

## Prompt 2 — Definitive `modern` Landmarks, Cliffs & Alive Motion

*Fresh thread after committing Prompt 1 · Reasoning: **High** (per batch) or **Max** (single pass) · Images: **None***

> **Tip for token efficiency:** Instruct Astra 6.3 to checkpoint after each batch (**Batch A → B → C**) or run them as 3 quick sequential threads using the **Master Iconic Landmarks & Campus Guide** table above.

```markdown
# Milestone 2: Merge the Definitive Landmarks, Campuses & Living Atmosphere into `modern`

## Execution Rules
- Work autonomously through implementation, verification, visual inspection, and fixes until all gates pass.
- Work in order: **Batch A (Gotham City Landmarks)** → checkpoint → **Batch B (Arkham, Blackgate, Wayne Manor & Harbor Campuses)** → checkpoint → **Batch C (Elevation & Living Atmosphere)**.
- Follow the **Master Iconic Landmarks & Campus Guide** in `GOTHAM_UPGRADE_PROMPTS.md` for exact media inspirations and silhouettes.
- Build **original matte sculpted-clay geometry only**—no franchise logos, extracted assets, or copied level maps.
- Leave all other 15 view IDs intact so existing tests keep passing.
- Do NOT touch `src/cast.ts`, `src/patrol.ts`, `tools/films.mjs`, or `GOTHAM_CODEX_PROMPT.md`.

## Scope
- Primary files to edit: `src/landmarks.ts`, `src/editions.ts`, `src/places.ts`, `src/districts.ts` (reserves/plazas only), `src/world.ts`, `src/landscape.ts` (if adding bluffs/cliffs/swamp), `SOURCES.md`

## Batch A — Gotham City Proper (Add & Promote Landmarks on `modern`)
Every landmark needs a reserved footprint, clean plaza/curb grounding, contact darkening, and **>= 1 moving or light-catching detail**:
1. **Gotham Gazette / Globe Tower** (Diamond District / Midtown) — backlit bronze-and-ivory globe.
2. **Gotham Royal Hotel** (Diamond District) — twin-wing hotel w/ arched colonnade & string-lit rooftop terrace.
3. **Shreck’s Department Store** (Midtown / Diamond) — ornate Expressionist façade & glowing stepped marquee.
4. **Gotham Square Garden / Knightsdome** (Midtown / Uptown) — ribbed-dome indoor arena w/ glowing marquee ring.
5. **The Iceberg Lounge** (Bowery / Waterfront) — standalone arctic club w/ cyan ice-glass roof fins & warm dock bulbs.
6. **GothCorp** (Midtown / Burnley edge) — cool-cyan cryo/biotech tower w/ rooftop condenser vents.
7. **Stagg Enterprises** (Diamond / West End) — cantilevered research tower w/ blinking aviation beacon.
8. **Gotham Bank & Stock Exchange** (Diamond / Old Gotham) — stone colonnaded halls & stepped plazas.
9. **Gotham Museum of Antiquities** & **Flugelheim wing** (Bowery / Park edge) — promote blue-domed hall from `city`.
10. **Gotham Opera House** (Old Gotham / Uptown) — copper-roofed grand hall w/ warm arcade lamps.
11. **Sionis Steel Mill** (Burnley) — promote from `city` (sawtooth roofs, pipe bridges, twin stacks, orange sparks).
12. **Panessa Studios** (Uptown / North Point) — promote from `knight` (arched soundstages, roof sign, water tower).
13. **Robinson Park Conservatory** (Robinson Park) — delicate glowing verdigris ribbed glasshouse.
14. **Gotham Stadium** (Uptown / North shore) — promote intact from `rises` (lit green pitch, floodlights, scoreboard).
15. **River Towers** (Midtown river canyon) — promote twin scalloped towers from `dark-knight`.
16. **Mercy Hospital / Orphanage** & **Elliot Memorial Hospital** (Park Row / East End) — Gothic slate complex + stepped brick hospital w/ helipad.
17. **Amusement Mile upgrades** — spinning Ferris wheel, compact wooden roller-coaster loop & festive bunting.
18. **Chinatown, The Narrows, Crown Point, Wonder Tower spire & Gotham Armory nods** — overhead Chinatown lantern strings, compact stacked-roof Narrows pipe-bridge pocket, flooded Crown Point seawall edge, slender Wonder Tower spire beacon, and crenellated Armory block (add cleanly wherever they don't crowd streets/trains).
19. **Bridges upgrade:** monumental twin masonry towers & catenary cables on **Pioneers’ Bridge**, distinct arch/truss detailing on **Sprang Bridge**, working **bascule/lift bridge** gates.

## Batch B — Multi-Building Campuses (Arkham, Blackgate, Wayne Manor & Harbor)
Upgrade these outlying locations into unmistakable, rich **multi-building complexes**:
1. **Arkham Island Campus** *(elevated on steep rocky cliffs)*:
   - **Intensive Treatment Center** (North intake wing + beacon)
   - **Arkham Mansion** (central clock spire + Gothic gables)
   - **Medical Facility** (West hospital wing + red cross)
   - **Penitentiary** (East/West cell block tiers + walled yard)
   - **Botanical Gardens** (South-East ribbed glowing green glasshouse dome + side wings)
   - **Iron Gatehouse & Ferry Dock**, **Amadeus Arkham courtyard fountain**, **hilltop graveyard** w/ headstones & mist, **perimeter guard towers** w/ circling lights, and **coastal cliff service grates** (Killer Croc / underground cave nod).
2. **Blackgate Island Prison Complex** *(elevated on rocky harbor island)*:
   - **Multi-tiered Cell Blocks** connected by catwalk/skybridge
   - **Administration Warden Tower & Armored Sally-Port Gate**
   - **Industrial / Power Sector** (boiler house, short stacks, water tank, generator shed)
   - **Enclosed Exercise Yard** w/ floodlight masts
   - **4+ Corner Guard Towers** w/ sweeping amber searchlights
   - **Guarded Ferry Landing, Patrol Slip, Warning Beacons, Breakwaters & Seawall Drainage Grates**.
3. **Wayne Manor Estate (Bristol Bluff):**
   - Winding gated drive, **walled formal garden / hedge maze**, **glass conservatory**, **Wayne Family Cemetery / Mausoleum**, glowing study window, and **cliffside waterfall** marking the future Batcave exit.
4. **Gotham Harbor & Outskirts:**
   - **Lady of Gotham** (colossal oxidized-verdigris torch/scales statue on her own rocky pedestal island)
   - **Final Offer** (anchored gleaming riverboat casino ship, twin funnels, lit decks, gentle bobbing)
   - **Harbor Lighthouse** (striped stone tower on rocky point w/ sweeping golden beam)
   - **Slaughter Swamp** (foggy marsh pocket on outer rim w/ gnarled dead trees & weathered shack)
   - **Somerset Airfield** polish (beacon runway, control tower, hangars, parked planes).

## Batch C — Elevation & Living Atmosphere
- Add sculpted rocky coastal cliffs / stepped bluffs beneath **Wayne Manor**, **Arkham Island**, **Blackgate Island**, **Lady of Gotham**, and **Old Gotham**.
- Add a **drifting airship** with a soft downward searchlight cone in `modern` *(BTAS)*.
- Add a subtle **Bat-Signal** beam angling into low mist from the GCPD rooftop lens, plus a tiny orbiting **police helicopter** spotlight.
- Add restrained **steam plumes** (ACE Chemicals, Steel Mill, Narrows, Chinatown vents), **harbor wakes** (ferry/tugs), **Crime Alley** micro-scene (flickering warm lamp, tiny memorial candle glow beside Monarch exit), and warm-vs-cool clustered window lighting.
- Keep all 16 view IDs, search, URL restore, distance ruler, and the three tours (`rewind`, `patrol`, `worlds`) working.

## Verification Gate (Required Before Stopping)
1. Run:
   - `npm run typecheck`
   - `npm test`
   - `npm run build`
2. Capture ONLY these targeted views:
   - `node tools/density.mjs opening full diamond theater bowery civic waterfront works arkham manor blackgate airport`
3. Visually inspect those JPEGs in `shots/density/`. Confirm:
   - `Final Offer` floats cleanly on water; `Lady of Gotham` and `Harbor Lighthouse` sit solidly on rocks.
   - `Arkham Island` and `Blackgate Island` each read as distinct multi-building campuses on rocky cliffs.
   - No landmark clips roads, rails, or bridges, and overview zooms stay readable.
4. Update `SOURCES.md` with every added/promoted landmark and its inspiration. Provide a concise final summary.
```

---

## Prompt 3 — Click-to-Inspect Source Badges & Search Attribution

*Fresh thread after committing Prompt 2 · Reasoning: **Medium** · Images: **None***

```markdown
# Milestone 3: Rich Source Attribution on Every Building, Landmark & District Click

## Execution Rules
- Work autonomously until all verification gates pass.
- Edit ONLY the scoped files below. Keep UI styling consistent with existing cream (day) / midnight (blue hour & night) frosted clay aesthetics.
- Do NOT touch `src/cast.ts`, `src/patrol.ts`, `src/landmarks.ts`, or `tools/films.mjs`.

## Vision
Since **`modern`** merges the best of Gotham from comics, films, TV/animation, and the *Arkham* games into one unified map, clicking **any** landmark, notable building, district, or street in `modern` should immediately show **which source(s) inspired it** and separate canon lore from original atlas placement/sculpt detail.

## Scope
- Primary files to edit: `src/places.ts`, `src/main.ts` (place card around lines 399–416; street/district card around lines 342–343), `src/style.css`, `src/ui.ts`
- Read-only reference: `src/data.ts`, `SOURCES.md`

## Required Changes
1. **Enrich `Place` metadata in `src/places.ts`** while preserving backwards compatibility with the existing `source` string and tests:
   - Add `sources`: array of concise labeled origins:
     `{ label: string; kind: 'comic' | 'film' | 'tv' | 'game' | 'atlas'; year?: string }[]`
   - Add `eraStyle`: short architectural/era cue (e.g., `Victorian · 1890s`, `Art Deco · 1930s`, `Neo-Gothic Industrial`)
   - Add `modelNote`: clear 1-line note distinguishing canonical lore from this model's sculpted/placement choices
   - Populate accurate notes and multi-source credits for **every landmark and every named district** in `modern` (Wayne Tower, Monarch, Crime Alley, Thompkins Clinic, GCPD, City Hall, Courthouse, Cathedral, Clock Tower, Arkham Asylum, Wayne Manor, ACE Chemicals, Steel Mill, Iceberg Lounge, Final Offer, Gotham Gazette/Globe, Gotham Royal Hotel, Gotham Square Garden, GothCorp, Stagg Enterprises, Museum, Panessa Studios, Robinson Park Conservatory, Gotham Stadium, River Towers, Mercy Hospital/Orphanage, Pioneers’ Bridge, Harbor Lighthouse, Blackgate, Tricorner, Amusement Mile, The Narrows, etc.).
2. **Upgrade click cards in `src/main.ts` & `src/style.css`:**
   - Render compact color-coded **source pills/badges** by medium (`Comic`, `Film`, `TV / Animation`, `Game`, `Atlas Original`).
   - Display `eraStyle` and a crisp `Lore vs. Model` line.
   - Keep `Compare this place` and `Copy map link` cleanly aligned, accessible (44 px min touch targets, strong day/night contrast, zero horizontal overflow on 390×844 mobile).
3. **Clickable district/street fallback:** clicking a district area or notable block without a landmark ID shows its **era feel**, **architectural style**, and **media inspirations**.
4. **Search by source name:** allow searching `"Arkham City"`, `"Arkham Origins"`, `"The Batman"`, `"BTAS"`, `"Batman Begins"`, `"1989"`, etc. to surface matching `modern` landmarks.
5. **Update `src/ui.ts` About panel copy** to reflect the unified Definitive Gotham concept (one map blending eras & adaptations, with per-building source credits).

## Verification Gate
1. Run `npm run typecheck`, `npm test`, `npm run build`, and `node tools/smoke.mjs`.
2. Confirm clicking landmarks, districts, and searching by source (`"The Batman"`, `"Arkham Origins"`, `"BTAS"`) displays accurate source badges with zero console errors at both 1440×900 and 390×844.
3. Summarize changes and test results.
```

---

## Prompt 4 — Replace Cast with the 10 Faceted Low-Poly Heroes & Villains

*Fresh thread · Reasoning: **High** · Images: **ATTACH ALL 10 CHARACTER PNGs HERE (4 Heroes + 6 Villains)***

> **Checklist before sending:** Attach all 10 PNGs directly to this thread:
> - Heroes (4): **Batman**, **Batgirl**, **Robin**, **Commissioner Gordon**
> - Villains (6): **The Joker**, **Harley Quinn**, **The Penguin**, **The Riddler**, **Mr. Freeze**, **Bane**

```markdown
# Milestone 4: Replace the Street Patrol Cast with 10 Faceted Low-Poly Characters

## Execution Rules
- Work autonomously until all portraits, contact sheet, typecheck, tests, and build pass with zero console errors.
- Inspect all 10 attached reference images closely to match silhouette, body proportions, color palette, and signature props.
- Do NOT touch `src/fabric.ts`, `src/districts.ts`, `src/landmarks.ts`, or `tools/films.mjs`.

## Scope
- Primary files to edit: `src/cast.ts`, `src/patrol.ts`, `tools/cast.mjs`, `README.md`, `SOURCES.md`

## Visual Direction
Replace the 8 placeholder characters (`Slipstream`, `Brassbolt`, `Dawnwing`, `Gilt`, `Cindercrag`, `Shortwave`, `Shard`, `Inksprout`) with these **10 faceted low-poly characters**:
- Crisp **faceted low-poly / flat-shaded clay** feel (matte roughness with restrained metallic/emissive accents where shown in references; tune `actorFS` in `src/patrol.ts` so facets stay sharp in both blue-hour and daylight).
- Full articulation (`bob`, `run`, `reach`, `lift`, `hit`, `clock`, cape/coat sway) and grounded contact shadows.

## Roster (10 Characters)

### Heroes (indices 0–3)
0. **Batman** — Broad armored build; dark grey/charcoal segmented plates; dark bat chest emblem; chunky gold utility belt; spiked forearm gauntlets; subtle cyan boot vents; pointed cowl with white eyes & jaw; flowing scalloped dark cape.
1. **Batgirl** — Athletic build; matte-black armored suit; bold gold bat chest emblem & belt; gold/bronze finned gauntlets & knee-high boots; pointed cowl with reddish-brown hair flowing behind; scalloped black cape.
2. **Robin** — Lean agile build; dark hooded cowl & black domino mask; crimson armored chest/shoulders with gold R emblem; gold utility belt; olive-green gauntlets & greaves; black cape with yellow-gold inner lining; bo staff.
3. **Commissioner Gordon** — Tan trench coat with chest strap & cuffed sleeves; brown fedora; glasses & white moustache; charcoal pinstriped vest & trousers; red tie; brass hip badge & brown leather gloves.

### Villains (indices 4–9)
4. **The Joker** — Tall lean build; spiked bright-green hair; pale face & red grin; purple pinstriped swallowtail coat & trousers (with knee patch); mustard-yellow vest; green bow tie & lapel flower; gold pocket chain; purple gloves & spats shoes.
5. **Harley Quinn** — Agile build; blonde pigtails with black/crimson dipped tips; black & red corset with studded straps & layered ruffled skirt; asymmetrical red/dark-blue diamond harlequin tights; mismatched black/red lace-up boots; red-and-white striped baseball bat.
6. **The Penguin** — Short stout build; tall black top hat & monocle; heavy dark fur-collared overcoat; burgundy brocade vest & white cravat; bandaged left hand; penguin-head umbrella cane.
7. **The Riddler** — Slim lanky build; green bowler hat with purple band & green domino mask; bright green question-mark jacket; purple bow tie & suspenders; dark green plaid trousers; lace-up boots; hooked-chain gadget pistol.
8. **Mr. Freeze** — Bulky dark-slate cryogenic exo-suit; clear-cyan domed helmet over pale blue face & glowing red goggles; glowing cyan chest/limb tubes; reinforced gauntlets & heavy clamped boots; cryo freeze beam/prop.
9. **Bane** — Oversized muscular build (`big = true`); black-and-tan mask; iron collar & backpack Venom tank with thick curved hoses (subtle green glow bands); glowing cyan belt buckle; heavy armored forearm braces; crimson/rust trousers with ankle shackles & bare feet.

## Update Street Patrol (`src/patrol.ts`)
Expand `episodes` from 5 to **6 incidents** (7 s each) pairing the new cast with matching `modern` Gotham locations & VFX:
1. **The Joker** vs. **Batman** — Laughing gas scare near Park Row / Monarch Theatre (violet-green mist)
2. **Harley Quinn** vs. **Batgirl** — Jewel heist near Diamond District / Wayne Tower
3. **The Penguin** vs. **Batman** — Vault break-in / contraband drop near Old Gotham / Courthouse (or Iceberg Lounge)
4. **The Riddler** vs. **Robin** — Power cut / signal tamper near Gotham Central / Clock Tower
5. **Mr. Freeze** vs. **Batgirl** — Frozen water main near Civic Square / City Hall (cyan frost)
6. **Bane** vs. **Commissioner Gordon** — Barricade breach near GCPD / Old Gotham (green Venom glow)

## Required Code Fixes
- Update ALL hardcoded `id < 3` / `hero` / `cast.length` checks across `src/cast.ts`, `src/patrol.ts`, and `tools/cast.mjs`.
- **Important:** In `tools/cast.mjs` around **lines 52–54**, the contact sheet (`shots/street-patrol.png`) hardcodes 3 heroes on row 0 (`i < 3`) and 5 villains on row 1 (`(i - 5) * 393`). Update that layout math for **4 heroes evenly spaced on row 0** and **6 villains evenly spaced on row 1** with clean margins and no overlap.

## Verification Gate
1. Remove obsolete placeholder PNGs in `shots/cast/`.
2. Run `node tools/cast.mjs` to regenerate all 10 transparent PNG portraits + `shots/street-patrol.png`.
3. Run `npm run typecheck`, `npm test`, and `npm run build`.
4. Visually inspect `shots/street-patrol.png` and individual portraits in `shots/cast/` to confirm every hero & villain is crisp, grounded, and instantly recognizable. Update cast names/counts in `README.md` and `SOURCES.md`.
```

---

## Prompt 5 — Source Filter Chips on `modern`

*Fresh thread after committing Prompt 3 · Reasoning: **Medium** · Images: **None***

```markdown
# Milestone 5: Interactive Source Filter Chips on `modern`

## Execution Rules
- Work autonomously until all verification gates pass.
- Edit ONLY the scoped files below. Keep UI lightweight and uncluttered.
- Do NOT touch `src/cast.ts`, `src/patrol.ts`, `src/landmarks.ts`, or `tools/films.mjs`.

## Scope
- Primary files to edit: `src/main.ts`, `src/style.css`, `src/ui.ts`, `src/places.ts`
- Reference only: `src/clay.ts` (only if needed for gentle highlight/ring glow uniforms)

## Required Changes
1. **Compact Filter Bar (`src/ui.ts`, `src/style.css`):**
   - Place a sleek, horizontally scrollable row of pill chips right below the search capsule (shown only on `modern`; 44 px min touch targets on mobile; matching day/night frosted pill theme).
   - Chips: `All`, `Comics`, `BTAS`, `Films`, `Arkham`, `Atlas Original`.
   - Default to `All` so the opening view stays clean.
2. **Matching & Soft Highlight (`src/main.ts`, `src/places.ts`):**
   - Reuse the structured `sources` metadata on each `Place` from Milestone 3 (`Films` matches 1989 / Nolan / *The Batman*; `BTAS` matches *BTAS* / *Beyond*; `Arkham` matches *Asylum* / *City* / *Origins* / *Knight*).
   - When a chip is active:
     - Softly spotlight/pulse matching landmarks with crisp ground-ring glows and keep their labels bright and prioritized.
     - Gently lower opacity/contrast of non-matching landmark labels (do NOT hide city geometry).
     - Show a compact count badge (e.g., `9 places`) beside the active chip.
3. **URL Sync & Reset:**
   - Persist active filter in URL query string (e.g., `?src=arkham`) so share links restore it.
   - Clicking the active chip or pressing `Escape` (when no card is open) resets to `All`.
   - Temporarily hide/reset the filter during interactive tours (`rewind`, `patrol`, `worlds`).

## Verification Gate
1. Run `npm run typecheck`, `npm test`, `npm run build`, and `node tools/smoke.mjs`.
2. Verify switching between `All`, `Comics`, `BTAS`, `Films`, and `Arkham` highlights the right `modern` landmarks with zero console errors, no label collisions, and clean layout at 1440×900 and 390×844.
```

---

## Prompt 6 — Heroes & Villains Inhabiting Home Turf

*Fresh thread after committing Prompt 4 (and Prompt 2) · Reasoning: **Medium–High** · Images: **None***

```markdown
# Milestone 6: Place the 10 Faceted Heroes & Villains on Their Home Turf

## Execution Rules
- Work autonomously until all checks and visual close-up verifications pass.
- Edit ONLY the scoped files below. Reuse existing `actor()` geometry and contact shadows.
- Do NOT touch `src/fabric.ts`, `src/districts.ts`, `src/landmarks.ts`, or `tools/films.mjs`.

## Scope
- Primary files to edit: `src/patrol.ts`, `src/cast.ts`, `src/places.ts`, `src/main.ts`

## Required Changes
1. **Home-Turf Idle Spawns (`src/patrol.ts`):**
   On `modern` during free exploration (when `Settings → Street incidents` is enabled), place each character at their iconic location with a calm idle animation (`clock` sway, breathing, cape/coat drift, subtle prop motion):
   - **Batman** — perched on a roof edge/ledge near **Gotham Cathedral** or **Wayne Tower** terrace overlooking Old Gotham
   - **Commissioner Gordon** — beside the rooftop searchlight beacon at **GCPD**
   - **Batgirl** — on the **Clock Tower** balcony/ledge
   - **Robin** — near the **Gotham Central / Robinson Park** bridge approach, staff at ready
   - **The Joker** — near **ACE Chemicals** or **Monarch Theatre / Amusement Mile**
   - **Harley Quinn** — outside **Park Row / Amusement Mile** pier entrance with bat on shoulder
   - **The Penguin** — on the dockside plaza outside **The Iceberg Lounge** (or **Final Offer** gangway)
   - **The Riddler** — near **Gotham Museum** steps or **Clock Tower** alley
   - **Mr. Freeze** — near **GothCorp** entrance or **Robinson Park Conservatory** edge (subtle cool cyan frost glow)
   - **Bane** — guarding **Sionis Steel Mill** yard or **Blackgate** landing
   *(Read exact coordinates and heights from `places('modern')` and landmark dimensions so every figure is firmly grounded—never floating or sunk into masonry.)*
2. **Smooth Handoff With Patrol Incidents:**
   - Only hide the specific hero & villain currently active in a street-patrol incident, returning them cleanly to home turf when it finishes.
   - Scale idle figures tastefully so they read as delightful miniature discoveries at zoom 14.5+ without cluttering the z12 overview.
3. **Interactive Click-to-Inspect:**
   - Tapping any home-turf character smoothly zooms in and opens a compact character card (name, role, home turf landmark, short lore note, source badges, and a button to launch their patrol vignette).
4. **Settings & Performance:**
   - Honor `Settings → Street incidents` (hide idle cast when off) and `reduced-motion`.

## Verification Gate
1. Run `npm run typecheck`, `npm test`, and `npm run build`.
2. Inspect close-up screenshots of at least 4 spots (Gordon at GCPD roof, Batman at Cathedral/Wayne, Penguin at Iceberg/Museum, Joker at ACE/Amusement Mile) confirming solid grounding, readable scale, and zero clipping.
3. Verify tapping a character opens their card and closing resumes exploration with zero console errors.
```

---

## Prompt 7 — Interactive Batcave Cutaway + Postcard / Wallpaper Mode

*Fresh thread after committing Prompt 2 · Reasoning: **High** · Images: **None***

```markdown
# Milestone 7: Interactive Batcave Cutaway & Postcard / Wallpaper Capture Mode

## Execution Rules
- Work autonomously until both features pass typecheck, tests, build, and live Chrome visual verification.
- Keep everything 100% offline/self-contained inside the single-file standalone HTML build (`npm run build`).
- Do NOT touch `src/cast.ts`, `src/patrol.ts`, or `tools/films.mjs`.

## Scope
- Primary files to edit: `src/landmarks.ts`, `src/world.ts`, `src/places.ts`, `src/main.ts`, `src/ui.ts`, `src/style.css`

## Feature 1: Interactive Batcave Cutaway (under Wayne Manor)
1. **Subterranean sculpted-clay Batcave assembly (`src/landmarks.ts` / `src/world.ts`):**
   - Dark-slate sculpted cavern walls & recessed rocky rim beneath the **Wayne Manor** bluff.
   - Glowing cyan multi-screen **Batcomputer** platform on a dark catwalk.
   - Original low-poly clay nods: **giant penny disc**, **T-Rex silhouette**, cascading **waterfall veil** concealing the cave mouth, and a **subterranean vehicle/boat tunnel** curving toward the harbor channel with subtle water reflections.
   - Contrasting underground lighting (cool cyan console glow + faint amber maintenance lamps).
2. **Smooth Reveal / Close Interaction:**
   - Add a **"Reveal Batcave"** / **"Close Batcave"** button inside the **Wayne Manor** place card, plus a subtle clickable waterfall marker near the bluff at zoom 14.5+.
   - Toggling smoothly lifts/fades the Manor ridge cap (~600 ms eased transition) and pitches the camera to frame the lit interior cleanly (zero z-fighting or floating remnants).
   - Pressing `Escape`, clicking Close, or zooming far out smoothly restores the ridge.
   - Add a searchable **`batcave`** entry in `src/places.ts` with grounded lore & multi-source badges (*Comics*, *BTAS*, *Nolan Trilogy*, *The Batman 2022*).

## Feature 2: Postcard / Wallpaper Capture Mode
1. **Entry point:** Add a compact camera icon / **`Photo mode`** button inside top controls and Settings that hides all standard HUD elements (search, cards, compass, tours).
2. **Minimal floating bottom bar:**
   - Toggles: **Lighting** (Day / Golden / Blue / Night), **Weather** (Clear / Rain / Fog / Snow), **Labels** (On/Off), **Miniature Blur** (On/Off), **Watermark** (`Gotham City in Clay`, On/Off)
   - Aspect framing guide: **Full screen**, **16:9 Wallpaper**, **9:16 Phone**
   - **Save PNG** button: forces an immediate clean frame render (handling `preserveDrawingBuffer` or render-before-`toBlob` safely) and triggers a local PNG download at crisp resolution.
   - **Exit** button (and `Escape`) restores the normal HUD cleanly.

## Verification Gate
1. Run `npm run typecheck`, `npm test`, and `npm run build`.
2. Verify in headless Chrome / browser:
   - Search `"Batcave"` → jumps to Wayne Manor → **Reveal Batcave** opens cleanly with zero z-fighting or console errors → **Close Batcave** restores the ridge.
   - Enter **Photo mode** → toggle lighting/weather/labels → **Save PNG** yields a valid, non-blank PNG → **Exit** restores HUD completely.
3. Report files edited, checks passed, and screenshots inspected.
```

---

## Prompt 8 — Live Escalating “Gotham Night” Simulation & Bat-Vehicle Dispatch

*Fresh thread after committing Prompts 4, 6 & 7 · Reasoning: **High** · Images: **None***

```markdown
# Milestone 8: Live Escalating “Gotham Night” Simulation & Batmobile / Batwing Dispatch

## Execution Rules
- Work autonomously through implementation, typecheck, tests, build, and live browser verification.
- Reuse the existing 10 faceted heroes/villains (`src/cast.ts`), Batcave exit (`src/landmarks.ts` / `src/world.ts`), and `modern` landmarks.
- Keep everything deterministic/seeded and respectful of `Settings → Street incidents` and `reduced-motion`.
- Do NOT touch `src/fabric.ts`, `src/districts.ts`, or `tools/films.mjs`.

## Scope
- Primary files to edit: `src/patrol.ts`, `src/world.ts`, `src/transit.ts`, `src/main.ts`, `src/ui.ts`, `src/style.css`
- Reference only: `src/cast.ts`, `src/places.ts`, `src/landmarks.ts`

## Vision
Turn **`modern`** into a living, breathing **“Gotham Night” ant-farm** where escalating villain incidents unfold organically across the city, heroes physically race out to respond in the **Batmobile / Batwing** (with GCPD backup), and users can either watch passively or play Oracle by dispatching a hero themselves.

## Required Changes
1. **Mini Sculpted Bat-Vehicles (`src/transit.ts` / `src/world.ts`):**
   - **Batmobile:** sleek matte-charcoal armored clay silhouette with subtle warm amber headlights and red tail-light streak. Spawns from the **Wayne Manor / Batcave cliffside tunnel**, drives real road routes across **Pioneers’ Bridge** into Midtown/Old Gotham, then returns.
   - **Batwing:** dark angular wing silhouette banking smoothly at elevated rooftop height between Wayne Tower, Cathedral, and Gotham Square Garden.
   - **Batboat (optional if clean):** fast dark launch slicing a white V-wake through the southern harbor toward Blackgate / *Final Offer*.
   - Make vehicles **tappable to Follow** with the same smooth camera follow & drag-to-release already used for trains/ferries.
2. **Escalating Night Simulation Loop (`src/patrol.ts`):**
   - Add an optional **Live Gotham Night** toggle (enabled on `modern` alongside `Street incidents`, paused when user disables incidents or enables reduced motion).
   - Every ~45–75 seconds (or immediately when triggered from an alert card), kick off a **district-scale incident** with subtle localized atmosphere:
     - **The Joker:** drifting violet-green gas haze near **Amusement Mile / ACE Chemicals / Monarch**
     - **Mr. Freeze:** expanding soft cyan ice/frost ring around **GothCorp / Civic Square / river edge**
     - **Bane:** flashing orange barricade & flare glow on **Pioneers’ Bridge / Steel Mill**
     - **The Penguin:** dark smuggling boat + dock flares near **Iceberg Lounge / *Final Offer***
     - **The Riddler:** pulsing green `?` disruption nodes around **Gotham Central / Clock Tower**
     - **Harley Quinn:** jewel-store alarm pulse in **Diamond District / Wayne Tower**
   - Fire up the **GCPD Bat-Signal** toward the active zone, send 1–2 tiny police cruisers with pulsing red/blue bars, and dispatch the hero via **Batmobile** (ground) or **Batwing** (air/rooftop/island).
   - Once the hero arrives, play a brief resolution beat, clear the localized haze/frost/barricade cleanly, and return everyone to home turf.
3. **Optional Oracle Dispatch Alert UI (`src/main.ts`, `src/ui.ts`, `src/style.css`):**
   - Show a compact, non-intrusive toast pill in the corner when a new incident begins (e.g., `Alert · GothCorp · Mr. Freeze`).
   - Clicking lets the user **Watch Live** or pick **which hero to dispatch** (*Batman*, *Batgirl*, *Robin*, or *Gordon*).
   - Keep a tiny collapsible **Night Log** (last ~6 resolved incidents with landmark + source badge).
   - Automatically yield to tours (`rewind`, `patrol`, `worlds`), Photo mode, Batcave cutaway, and distance ruler.

## Verification Gate
1. Run `npm run typecheck`, `npm test`, and `npm run build`.
2. Verify in Chrome:
   - Trigger/watch at least 2 live incidents (1 ground w/ Batmobile crossing roads/bridge properly, 1 air w/ Batwing staying clear of skyscrapers).
   - Confirm localized VFX (ice/gas/flares) clear completely after resolution, tapping a vehicle follows/releases cleanly, and disabling `Street incidents` hides alerts/dispatches with zero console errors.
   - Check 1440×900 desktop and 390×844 mobile alert layout.
```

---

## Prompt 9 — Street-Level / Rooftop Immersion Cam

*Fresh thread after committing Prompts 1 & 2 (best after Prompt 6) · Reasoning: **High** · Images: **None***

```markdown
# Milestone 9: Street-Level & Rooftop Immersion Camera (“Step Inside the Diorama”)

## Execution Rules
- Work autonomously through camera math, input handling, fog/near-plane polish, verification, and visual inspection.
- Keep normal aerial map exploration completely intact—Immersion Cam is a cleanly entered/exited mode.
- Do NOT touch `src/cast.ts`, `src/patrol.ts`, `src/landmarks.ts`, or `tools/films.mjs`.

## Scope
- Primary files to edit: `src/main.ts`, `src/clay.ts` (if adjusting near clipping / atmospheric fog / pitch limits), `src/places.ts`, `src/ui.ts`, `src/style.css`

## Vision
Shrink the viewer down *inside* the sculpted clay Gotham—standing on **Crime Alley’s cobblestones** looking up at the glowing Monarch marquee, or on **GCPD’s roof** right beside the Bat-Signal gazing across the canyon toward Wayne Tower—with effortless rooftop-to-rooftop hopping.

## Required Changes
1. **Smooth Immersion Camera Mode (`src/main.ts`, `src/clay.ts`):**
   - Allow an explicit **first-person / low-angle miniature mode** with low pitch (near-horizontal looking slightly up), slightly wider FOV (e.g., ~42–48° blended smoothly from the aerial 24° FOV), gentle near-plane tuning so close clay walls don’t clip harshly, and soft atmospheric depth fog so distant islands fade like painted cinema backdrops.
   - Disable aerial tilt-shift blur while inside Immersion Cam so foreground buildings & streetlamps stay razor-sharp.
2. **Curated Iconic Viewpoints (One-Click Entry):**
   Add **6 handcrafted street/rooftop presets** inside a sleek compact **Viewpoints** chip/menu (and a **`Step Inside`** button inside eligible place cards):
   - **Crime Alley** — cobblestone street looking toward Monarch marquee & Thompkins Clinic lamp
   - **GCPD Rooftop** — beside the Bat-Signal looking up into the beam & across toward Wayne Tower
   - **Wayne Tower Terrace** — sweeping view across Diamond District, Gazette Globe & elevated trains
   - **Clock Tower Balcony** — overlooking Old Gotham spires & crooked streets
   - **Pioneers’ Bridge Approach** — dramatic eye-level view across the twin masonry towers & harbor
   - **Arkham Gate** — peering across the rocky cliffs toward the lit mansion & glowing glasshouse
3. **Simple Controls (Desktop + Mobile):**
   - Drag (or touch-drag) to look around 360° smoothly (clamped vertical look so you can’t flip upside down).
   - `WASD` / Arrow keys (plus tiny optional mobile hop/prev/next buttons) to glide gently along the rooftop/street height or hop smoothly to the next iconic viewpoint.
   - **`Exit to Map`** button (and `Escape`) smoothly zooms right back out to the matching aerial view at the exact same location and bearing.
4. **Safety & Polish:**
   - Keep **trains, boats, airship, helicopter, Bat-Signal, steam, and home-turf characters** animated while inside Immersion Cam!
   - Hide aerial district labels that would float awkwardly sideways in eye-level view (keep a minimal quiet location title only).
   - Automatically exit Immersion Cam before starting tours (`rewind`, `patrol`, `worlds`), Photo mode, or straight-down Map mode.

## Verification Gate
1. Run `npm run typecheck`, `npm test`, and `npm run build`.
2. Capture and visually inspect screenshots inside Chrome of at least **Crime Alley**, **GCPD Rooftop**, **Wayne Tower Terrace**, and **Arkham Gate** at 1440×900 (plus 1 check at 390×844 mobile). Fix any camera sitting inside solid walls, harsh near-plane clipping, upside-down pitch, or unreadable horizon fog.
3. Verify `Exit to Map` / `Escape` restores normal 24° FOV, tilt-shift, labels, and controls with zero console errors.
```

---

## Final Local Pass (After All 9 Commits)

Run these once locally after you’ve reviewed and committed every milestone:

```sh
npm run verify
node tools/smoke.mjs
node tools/films.mjs
```

- `npm run verify` runs the full suite of browser checks.
- `node tools/smoke.mjs` confirms clean reload, URL state restore, and zero console errors.
- `node tools/films.mjs` re-renders all four silent H.264 walkthrough videos (`gotham-rewind.mp4`, `gotham-rewind-portrait.mp4`, `gotham-patrol.mp4`, `gotham-worlds.mp4`) **once** with every enhancement included.
