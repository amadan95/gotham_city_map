import '@fontsource/fredoka/latin-500.css'
import '@fontsource/fredoka/latin-600.css'
import './style.css'
export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const paths: Record<string, string> = {
  camera: 'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  search: 'M16 16l5 5 M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0',
  clock: 'M3 5v5h5 M3.5 10a9 9 0 1 1 1 7 M12 7v5l3 2',
  settings: 'M3 7h5m4 0h9M3 17h10m4 0h4 M12 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  plan: 'M3 8l9-5 9 5-9 5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5',
  fit: 'M3 9V4h5M16 4h5v5M21 15v5h-5M8 20H3v-5 M9 12h6M12 9v6',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  bolt: 'M13 2L4 14H11L10 22L20 9H13Z',
  play: 'M7 5v14l12-7Z',
  stop: 'M6 6h12v12H6Z',
  close: 'M6 6l12 12M18 6L6 18',
  compass: 'M12 2l7 18-7-4-7 4Z',
  share: 'M12 16V3m-5 5 5-5 5 5M5 12v9h14v-9',
}
export function icon(n: string) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24">' +
    (n === 'weather'
      ? '<circle fill="#ffc259" stroke="none" cx="9" cy="9" r="7"/><path stroke="none" fill="#b6dbee" d="M8 20a4 4 0 1 1 0-8 6 6 0 0 1 12 1 3.5 3.5 0 1 1 0 7Z"/>'
      : '<path d="' + paths[n] + '"/>') +
    '</svg>'
  )
}
const btn = (id: string, name: string, s = id) =>
  `<button id="${id}" title="${name}" aria-label="${name}">${icon(s)}</button>`
export function init() {
  document.body.insertAdjacentHTML(
    'beforeend',
    `<canvas id="ink"></canvas>
 <header><label>${icon('search')}<input type="search" autocomplete="off" id="search" placeholder="Search Gotham City" aria-label="Search places, sources, routes and events"></label>
 ${btn('clock', 'City history and adaptations')}${btn('weather', 'Atmosphere')}${btn('settings', 'Map settings')}${btn('camera', 'Photo mode')}<nav id="sources"  aria-label="Filter landmarks by source" hidden></nav></header>
 <button id="alert" data-do="log" aria-live="polite" hidden></button>
 <section id="gcpd-scanner" aria-label="GCPD scanner" hidden>
   <strong>GCPD scanner</strong><p id="scanner-status" role="status">No active calls</p>
   <button data-do="scanner-locate" id="scanner-locate" disabled>Go to scene</button>
   <button data-do="scanner-return" id="scanner-return" hidden>Return to map view</button>
   <button data-do="scanner-off" aria-label="Turn off GCPD scanner">Close</button>
 </section>
 <button id="fall" aria-label="Reveal Batcave at waterfall" hidden>⌄</button><button id="shut" hidden>Close Batcave</button>
 <div id="guide"><span id="brand">Gotham City in Clay</span></div><div id="studio" hidden></div>
 <section id="panel" hidden></section><article id="card" hidden aria-live="polite"></article>
 <aside>${btn('compass', 'Reset north')}${btn('plan', 'Toggle straight-down map')}${btn('fit', 'Fit city')}${btn('plus', 'Zoom in')}${btn('minus', 'Zoom out')}</aside>
 <footer><button id="tour">${icon('play')} Play tour</button><button id="active"></button><button id="city-guide" aria-label="City guide" hidden>City guide</button><button id="patrol" title="Watch street patrol" aria-label="Watch street patrol">${icon('bolt')}<span>Street patrol</span></button></footer>
 <div id="case" hidden><small id="case-area"></small><strong id="case-title"></strong></div>
 <button id="scale" title="Measure distance between two map points" aria-label="Measure distance between two points" aria-pressed="false"><span id="distance"></span><span id="distance-ticks"></span></button>
 <button id="measure" title="Exit measuring" hidden></button>
 <div id="credit">Gotham City in Clay · <button id="about">About</button></div>
 <div id="pointer" hidden><svg viewBox="0 0 24 28"><path fill="#fff9ed" stroke="#2c2434" stroke-width="1.6" d="M2 2L21 15L13 16L17 24L12 26L8 18L2 23Z"/></svg></div>`,
  )
}
export const closeBtn = () => btn('close', 'Close')
export const action = (a: string, name: string, cls = '') =>
  `<button data-do="${a}" class="${cls}">${name}</button>`
export const about = `<h2>Gotham City in Clay</h2><p>Explore Greater Gotham from Amusement Mile to Blackgate. Open City guide to browse the 87 landmarks, take a train or visit four views. As you zoom in, the major landmarks rise first, followed by the surrounding blocks. Gold diamonds mark the main sights.</p><p>This unofficial atlas interprets a north-up city map. The buildings and routes are imagined. Choose the edition at the bottom of the map to visit Three Islands or the earlier versions.</p><p> Rebuilt Gotham brings comics, films, television, animation and the Arkham games together on one map.</p><p>Tap a landmark for its sources, or tap a block to explore its district’s architectural influences. Lore describes the stories. Model explains the sculpted details and imagined locations. Atlas Original marks designs created for this map.</p><p>Search for a title, year or abbreviation such as Arkham Origins, 1989 or BTAS. Rewind and Same city, different worlds visit the other editions.</p>
<p>Map interaction inspired by <a href="https://map.nateparrott.com/">Nate Parrott’s Clay Map</a>. Geography informed by <a href="https://www.eliotrbrown.com/wp/gotham-city-map/">Eliot R. Brown</a> and <a href="https://www.smithsonianmag.com/arts-culture/cartographer-gotham-city-180951594/">Smithsonian</a>. Early history follows <a href="https://www.dc.com/blog/2022/10/10/a-brief-history-of-gotham-city">DC’s account</a>.</p><p>Place notes draw on Gates of Gotham, Detective Comics #457, both Year One titles, No Man’s Land, the animated series, films and Arkham games. Hidden floors interpret The Court of Owls.</p>
<p>Rebuilt Gotham brings the districts closer together while keeping the scale of key streets and landmarks. Tap the scale to measure ground distance. Use the layers button for a straight-down map. Street patrol introduces ten faceted clay figures. Figures and moving symbols are enlarged for visibility.</p><small>Drag to explore · Scroll or pinch to zoom · Arrow keys to pan · F for fit · M for map view · N for north · Space to pause · Esc to close</small>`
