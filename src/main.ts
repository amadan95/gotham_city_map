import { discoveries, discoverySite, discoveryVisible } from './discoveries.ts'
import { CitySound } from './sound.ts'
import { recordClueCalls, visibleClues } from './clues.ts'
import { patrolSighting } from './sightings.ts'
import { scannerStatus } from './scanner.ts'
import { bankFront, incidentStage, recordBankCalls } from './incident-scenes.ts'
import { openCityHistory, type CityEvent } from './city-history.ts'
import { guideContent, scenes } from './gotham-guide.ts'
import { addressOf, citySign } from './gotham-sites.ts'
import { districtNames, coasts, lands, bridges, railPlans } from './gotham-map.ts'
import { entrancePose, signFor } from './landmark-signs.ts'
import {threeIslandsLayout as layout,blocks,islandBounds,walkDistance} from './three-islands-layout.ts'
import { walkingCamera, flight, streetHits, describeStreet } from './navigation.ts'
import { sculpt, extraZoom, maxZoom, parkRow } from './scale.ts'
import { regionalPose, fitCamera, harborPose, overheadPose, Measure, metresBetween, formatDistance } from './geography.ts'
import { cast } from './cast.ts'
import {
  GothamNight,
  type Incident,
  calls,
  homeAt,
  patrolTime,
  Patrol,
  patrolCamera,
  episodeCaption,
  episodes,
  seconds,
} from './patrol.ts'
import { editions, palette } from './editions.ts'
import { Engine, U, clamp, dist, ease, mix, type P } from './clay.ts'
import { type Id, ids, view, views, weather, skies, groups, opening, events, wild, old } from './data.ts'
import {
  filters,
  matchesFilter,
  type Filter,
  places,
  sourceMatch,
  type Origin,
  type Place,
} from './places.ts'
import { districtAt, reserves } from './districts.ts'
import { inside } from './data.ts'
import { World } from './world.ts'
import { Ink, type Options } from './ink.ts'
import { init, $, action, about, icon, closeBtn } from './ui.ts'
import { poseAt, worlds } from './tour.ts'
if (!document.createElement('canvas').getContext('webgl2')) {
  document.body.innerHTML =
    '<article><h2>Gotham City in Clay</h2>This atlas needs WebGL 2. Enable hardware acceleration or open this page in a current browser with 3D graphics enabled.</article>'
  throw Error('WebGL2 unavailable')
}
const e = new Engine(),
  patrol = new Patrol()
init()
const measure = new Measure()
class CityInk extends Ink {
  override beam(p: P, q: P, r: number, tint: string) {
    // Rotate the original GCPD beam with the roof lens, without changing
    // the animation clock used by rain, trains and the other lights.
    if (world.incident && r === 30) {
      const angle = world.signal(t)
      const point = (d: number, z: number) =>
        e.project(552.25 + d * Math.cos(angle), 812.25 + d * Math.sin(angle), z)
      p = point(0.875, 9.25)
      q = point(76, 49.25)
    }
    super.beam(p, q, r, tint)
  }
}
const ink = new CityInk(e),
  panel = $('panel'),
  card = $('card'),
  search = $<HTMLInputElement>('search'),
  pointer = $('pointer'),
  map = $('map')
const phone = () => innerWidth < 660
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const opt: Options = {
  plan: false,
  labels: true,
  transit: true,
  incidents: true,
  blur: true,
  orbit: false,
  pause: reduced,
  motion: !reduced,
  hidden: false,
}
const labels = {
  labels: 'Place names',
  transit: 'Transit',
  incidents: 'Street incidents',
  blur: 'Miniature focus',
  orbit: 'Rotate with right drag',
  motion: 'Motion',
  pause: 'Pause simulation',
  hidden: 'Hidden floors',
}
const still = document.createElement('canvas')
still.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none'
still.hidden = true
map.after(still)
const queryString = () => (location.hash.startsWith('#?') ? location.hash.slice(1) : location.search)
const params = new URLSearchParams(queryString()),
  capture = params.has('capture')
if (capture) {
  e.resize(devicePixelRatio)
  document.body.classList.add('recorded')
}
const all = new Map(ids.map((v) => [v, places(v)]))
const bar = $('sources')
const landmarks = all.get('modern')!.filter((p) => p.kind === 'site')
let source: Filter = 'all',
  highlighted = new Set<Place>()
function filterBy(value: string | null) {
  source = value && Object.hasOwn(filters, value) ? (value as Filter) : 'all'
  highlighted = new Set(landmarks.filter((p) => matchesFilter(p, source)))
  bar.innerHTML = Object.entries(filters)
    .map(
      ([key, text]) =>
        `<button data-do="source:${key}" aria-pressed="${source === key}">${text}${source === key && key !== 'all' ? `<span>${highlighted.size} places</span>` : ''}</button>`,
    )
    .join('')
  const button = bar.querySelector<HTMLElement>('[aria-pressed=true]')!
  bar.hidden = false
  bar.scrollLeft = button.offsetLeft - (bar.clientWidth - button.offsetWidth) / 2
}
// Reserve the brightest labels first, using the same collision boxes as the map.
function spotlight() {
  const g = ink.g,
    day = U.day.value > 0.55
  g.save()
  for (const p of highlighted) {
    const [x, y] = e.project(p.x, p.y)
    if (x < -100 || y < -100 || x > e.w + 100 || y > e.h + 100) continue
    const r = clamp((e.h * 6) / e.span, 8, 85) * (1 + (opt.motion ? 0.065 * Math.sin(t * 3) : 0))
    g.strokeStyle = day ? '#fffbcc' : '#ffd387'
    g.shadowColor = '#ff9224'
    g.shadowBlur = 7
    g.lineWidth = 2.2
    g.beginPath()
    g.ellipse(x, y, r, r * (0.72 + 0.28 * e.plan), 0, 0, Math.PI * 2)
    g.stroke()
  }
  g.shadowBlur = 0
  if (opt.labels)
    for (const p of [...highlighted, ...landmarks.filter((p) => !highlighted.has(p))]) {
      const hot = highlighted.has(p),
        size = phone() ? 13 : 14
      if (!hot && e.z < 12.7) continue
      const [x, y] = e.project(p.x, p.y + 2)
      g.font = '600 ' + size + 'px Fredoka'
      const w = g.measureText(p.name).width + 7
      for (const dy of [16, -22, 40]) {
        if (!ink.free(x, y + dy, w, 24, 5)) continue
        const box = { x, y: y + dy, w, h: 24, id: p.id }
        ink.avoid.push(box)
        ink.hits.unshift(box)
        g.globalAlpha = hot ? 1 : 0.46
        ink.text(p.name, x, y + dy, size, day ? (hot ? '#712708' : '#423435') : hot ? '#ffe3aa' : '#fff')
        break
      }
    }
  g.restore()
}

function idOf(p: URLSearchParams): Id {
  const v = p.get('view')
  if (ids.includes(v as Id)) return v as Id
  return ['x', 'y', 'place', 'street', 'tour', 'src'].some((key) => p.has(key)) ? 'modern' : 'greater-gotham'
}
const match = (v: Id, id: string) => all.get(v)!.find((p) => p.id === id)
let world = new World(idOf(params)),
  next: World | undefined
const regional = (v:Id) => v==='greater-gotham'
const atlasEdition = (v:Id) => regional(v)||v==='three-islands'
const entranceSign = (id:string) => regional(world.id) ? citySign(id) : signFor(id)
const warmed = new Map<Id, World>()
function attach(w: World) {
  e.scene.add(w.map.group, w.motion.group)
  if (w === world) {
    e.compact = w.id === 'modern'
    e.cameraCompaction = +e.compact
  }
}
function detach(w: World) {
  e.scene.remove(w.map.group, w.motion.group)
  w.dispose()
}
attach(world)
const city = capture ? undefined : openCityHistory()
const audio = new CitySound()
let lastCitySave = 0
let lastDispatchSecond = -1
let latestBankCall: CityEvent | undefined
let scannerEnabled = false
let scannerReturn: { id: Id; plan: boolean; pose: [number, number, number, number, number] } | undefined
const persistenceNotice = document.createElement('p')
persistenceNotice.setAttribute('role', 'status')
persistenceNotice.style.cssText = 'position:fixed;z-index:10;bottom:4rem;left:1rem;max-width:min(28rem,85vw);padding:.55rem .8rem;background:#242d3e;color:#fff;border-radius:.4rem'
persistenceNotice.textContent = 'Gotham can only remember this visit. Your browser has blocked saving city history.'
persistenceNotice.hidden = true
document.body.append(persistenceNotice)
const showStorageStatus = () => { persistenceNotice.hidden = !city?.storageFailed }
showStorageStatus()
function suspendCity() {
  if (!city || cityHidden) return
  cityHidden = true
  audio.quiet()
  city.suspend(Date.now())
  showStorageStatus()
}
function resumeCity() {
  if (!city || !cityHidden) return
  cityHidden = false
  city.resume(Date.now())
}
let cityHidden = false
document.addEventListener('visibilitychange', () => document.hidden ? suspendCity() : resumeCity())
window.addEventListener('pagehide', suspendCity)
window.addEventListener('pageshow', resumeCity)
if (document.hidden) suspendCity()
let t = 0,
  now = 0,
  last = 0,
  sky: number = 2,
  air: number = 0,
  selected = '',
  streetIndex = -1,
  follow = '',
  watch = '',
  watchStart = 0
let menu = '',
  returnFocus: HTMLElement | null = null,
  transition = 0,
  rate = 1,
  pending: Id | undefined,
  after = '',
  writing = 0
let tour = '',
  play = 0,
  sceneIndex = -1,
  cues = new Set<string>(),
  wasPaused = opt.pause
let beforeTour: Options | undefined
let fly: { walking?: boolean; at: (k: number) => number[]; to: number[]; start: number; duration: number } | undefined,
  velocity: P = [0, 0]
const state = () => [e.x, e.y, e.z, e.b, e.pitch]
function frame(a: number[]) {
  ;[e.x, e.y, e.z, e.b, e.pitch] = a
}
function go(x: number, y: number, z: number, b = e.b, pitch = 0, duration = 1.06) {
  velocity = [0, 0]
  follow = ''
  let to = [x, y, z, b, pitch]
  if (opt.motion && duration) fly = { ...flight(state(), to, e.w / e.h, duration), to, start: now }
  else {
    fly = undefined
    frame(to)
  }
}
let beforeOverview: { pose: number[]; place: string } | undefined
function frameOverview(duration = 0) {
  go(...(regional(world.id) ? regionalPose(e.w,e.h,true) : overheadPose(e.w,e.h)), duration)
}
function initialPose(id: Id): [number, number, number, number, number] {
  if (regional(id)) return regionalPose(e.w,e.h)
  return id === 'three-islands' ? harborPose(e.w, e.h) : [...opening(id, phone()), id === 'modern' ? -0.28 : 0, id === 'modern' ? 23 : 0]
}
function reset(id: Id) {
  go(...initialPose(id), 0)
}
function climate(v: Id, instant = false, dt = 0) {
  const grandHarbor = +atlasEdition(v)
  U.regional.value=+regional(v)
  if (grandHarbor) v = 'modern'
  if (instant) {
    sky = view(v)[5]
    air = view(v)[6]
  }
  const k = instant ? 1 : 1 - Math.exp(-dt * 1.65),
    day = [1, 0.81, v === 'modern' ? 0.35 : 0.21, 0.035][sky],
    warm = [0, 1, v === 'modern' ? 0.54 : 0.24, 0.04][sky]
  const tint = (
    {
      modern: [1.07, 1.015, 0.98],
      asylum: [0.82, 1.19, 0.99],
      city: [1.03, 1.03, 1.08],
      knight: [1.1, 1.12, 1.04],
      begins: [1.09, 0.91, 0.75],
      'dark-knight': [0.91, 1.02, 1.1],
      rises: [0.96, 0.99, 1.03],
    } as Record<string, number[]>
  )[v] ?? [1, 1, 1]
  const rgb = parseInt(palette[v]?.[3] ?? (v === 'modern' ? '263b4d' : '23445a'), 16)
  for (let i = 0; i < 3; i++) {
    U.tint.value.setComponent(i, mix(U.tint.value.getComponent(i), tint[i], k))
    U.harbor.value.setComponent(
      i,
      mix(U.harbor.value.getComponent(i), ((rgb >> ((2 - i) * 8)) & 255) / 255, k),
    )
  }
  const values = {
    grandHarbor,
    strength: v === 'modern' ? 0.54 : +!!palette[v],
    diorama: +(v === 'modern'),
    settle: v === 'city' ? 0.48 : v === 'rises' ? 0.83 : 1,
    day,
    warm,
    fog: air === 2 ? 1 : air === 3 ? 0.25 : 0,
    snow: +(air === 3),
    rain: +(air === 1),
    red: v === 'btas' ? 1 : v === 'beyond' ? 0.5 : 0,
  }
  for (let key of Object.keys(values) as (keyof typeof values)[])
    U[key].value = mix(U[key].value, values[key], k)
  document.body.classList.toggle('sun', U.day.value > 0.55)
}
let caveOpen = false,
  lift = 0,
  photo = false,
  mark = false,
  ratio = 0
let beforePhoto: { sky: number; air: number; labels: boolean; blur: boolean } | undefined
function caveToggle(open: boolean) {
  caveOpen = open
  opt.plan = false
  if (open) {
    go(761, phone() ? 133 : 125, phone() ? 15.83 : 17.22, -0.08, 9, 0.62)
    card.hidden = true
  } else {
    visit('manor', true, false)
    focusPlace(match('modern', 'manor')!)
  }
  save()
}
function photoMode(on: boolean) {
  if (on === photo) return
  dismiss()
  photo = on
  document.body.classList.toggle('photo', on)
  $('studio').hidden = !on
  if (on) {
    beforePhoto = { sky, air, labels: opt.labels, blur: opt.blur }
    measure.toggle(false)
    const select = (id: string, name: string, choices: string[], index: number) =>
      `<label>${name}<select aria-label="${name}" id="${id}">${choices.map((v, i) => `<option value="${i}" ${i === index ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`
    $('studio').innerHTML =
      select('light', 'Lighting', skies, sky) +
      select('air', 'Weather', weather, air) +
      select(
        'frame',
        'Frame',
        ['Full screen', '16:9 Wallpaper', '9:16 Phone'],
        ratio === 0 ? 0 : ratio > 1 ? 1 : 2,
      ) +
      ['Labels', 'Miniature blur', 'Watermark'].map((n, i) => action('studio:' + i, n)).join('') +
      action('png', 'Save PNG', 'primary') +
      action('leave', 'Exit')
    $<HTMLSelectElement>('light').onchange = function () {
      sky = +$<HTMLSelectElement>('light').value
      climate(world.id, false, 50)
    }
    $<HTMLSelectElement>('air').onchange = () => {
      air = +$<HTMLSelectElement>('air').value
      climate(world.id, false, 50)
    }
    $<HTMLSelectElement>('frame').onchange = () => {
      ratio = [0, 16 / 9, 9 / 16][+$<HTMLSelectElement>('frame').value]
      guide()
    }
    guide()
  } else if (beforePhoto) {
    ;({ sky, air } = beforePhoto)
    opt.labels = beforePhoto.labels
    opt.blur = beforePhoto.blur
    climate(world.id, false, 50)
    save()
  }
}
function crop(w: number, h: number) {
  const width = ratio ? Math.min(h * ratio, w) : w,
    height = ratio ? Math.min(w / ratio, h) : h
  return { x: (w - width) / 2, y: (h - height) / 2, width, height }
}
function guide() {
  const { x, y, width, height } = crop(innerWidth, innerHeight)
  $('guide').style.cssText = `top:${y}px;left:${x}px;width:${width}px;height:${height}px`
  $('brand').hidden = !mark
  ;[opt.labels, opt.blur, mark].forEach((v, i) =>
    document.querySelector(`[data-do="studio:${i}"]`)?.setAttribute('aria-pressed', String(v)),
  )
}
function postcard() {
  const out = document.createElement('canvas'),
    g = out.getContext('2d')!
  const pixel = e.gl.getPixelRatio()
  // Read both canvases synchronously before Chrome recycles the WebGL buffer.
  try {
    e.resize(Math.min(2.5, 4096 / Math.max(e.w, e.h)))
    draw(0)
    const canvas = e.gl.domElement
    const { x, y, width, height } = crop(canvas.width, canvas.height)
    out.width = Math.round(width)
    out.height = Math.round(height)
    g.drawImage(canvas, -x, -y)
    g.drawImage(ink.g.canvas, -x, -y, canvas.width, canvas.height)
    if (mark) {
      g.font = '600 ' + Math.round(out.width * 0.026) + 'px Fredoka'
      g.shadowBlur = 7
      g.shadowColor = '#101829'
      g.fillStyle = '#fff2da'
      g.textAlign = 'right'
      g.fillText('Gotham City in Clay', out.width * 0.965, out.height - out.width * 0.035)
    }
  } finally {
    e.resize(pixel)
  }
  out.toBlob((blob) => {
    if (!blob) return
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'Gotham City in Clay.png'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  })
}
function waterfall(dt: number) {
  if (caveOpen && !fly && e.z < 15.1) {
    clearCard()
    save()
  }
  lift = opt.motion ? clamp(lift + ((caveOpen ? 1 : -1) * dt) / 0.6) : +caveOpen
  world.reveal(ease(lift))
  const button = $('fall'),
    [x, y] = e.project(768.7, 141, 2.3)
  button.hidden =
    world.id !== 'modern' ||
    !!tour ||
    !!next ||
    photo ||
    !!menu ||
    measure.active ||
    caveOpen ||
    e.z < 14.5 ||
    x < 22 ||
    x > e.w - 22 ||
    y < 130 ||
    y > e.h - 28
  if (!button.hidden) button.style.transform = `translate(${x - 22}px,${y - 22}px)`
  $('shut').hidden = !caveOpen || photo
}

function save(push = false) {
  if (tour || capture || next || photo) return
  const [x, y, z, b, pitch] = fly?.to ?? state()
  let query = new URLSearchParams({
    view: world.id,
    x: x.toFixed(2),
    y: y.toFixed(2),
    z: z.toFixed(3),
    bearing: b.toFixed(3),
    pitch: pitch.toFixed(2),
    time: skies[sky].toLowerCase(),
    weather: weather[air].toLowerCase(),
  })
  if (world.id === 'modern' && source !== 'all') query.set('src', source)
  if (opt.plan) query.set('map', 'flat')
  if (pitch > 46) {
    query.set('aim', e.streetHeight.toFixed(3))
    query.set('floor', e.streetFloor.toFixed(3))
  }
  if (selected && !selected.startsWith('home:')) query.set('place', selected)
  const road = world.streets.names[streetIndex]
  if (road) {
    query.set('street', road.name)
    query.set('section', String(streetIndex))
  }
  history[push ? 'pushState' : 'replaceState'](null, '', (location.protocol === 'file:' ? '#?' : '?') + query)
}
function restore() {
  const p = new URLSearchParams(queryString()),
    id = idOf(p)
  if (next) {
    detach(next)
    next = undefined
  }
  still.hidden = true
  if (world.id !== id) {
    detach(world)
    world = new World(id)
    attach(world)
  }
  world.map.mat.uniforms.side.value = world.motion.mat.uniforms.side.value = 0
  filterBy(p.get('src'))
  beforeOverview = undefined
  opt.plan = p.get('map') === 'flat'
  e.plan = +opt.plan
  measure.toggle(false)
  reset(id)
  if (opt.plan && atlasEdition(id) && !p.has('x')) frameOverview()
  climate(id, true)
  const value = (k: string, n: number) => (p.has(k) && isFinite(Number(p.get(k))) ? Number(p.get(k)) : n)
  e.x = value('x', e.x)
  e.y = value('y', e.y)
  e.z = clamp(value('z', e.z), 10, maxZoom)
  e.b = value('bearing', e.b)
  e.pitch = clamp(value('pitch', e.pitch), -12, atlasEdition(world.id) ? 64 : 24)
  e.streetHeight = clamp(value('aim', 1.32), 0, 9)
  e.streetFloor = clamp(value('floor', .48), 0, 6)
  U.hist.value.fill(e.z)
  let s = skies.findIndex((x) => x.toLowerCase() === p.get('time')),
    a = weather.findIndex((x) => x.toLowerCase() === p.get('weather'))
  if (s >= 0) sky = s
  if (a >= 0) air = a
  climate(id, false, 50)
  dismiss()
  clearCard()
  if (p.has('place')) {
    const place = p.get('place')!
    visit(place, p.has('x'), false)
    if (e.pitch > 46 && entranceSign(place)) streetCard(place)
  }
  else if (p.has('street')) {
    const n = p.get('street')!
    const i = Number(p.get('section'))
    const index =
      world.streets.names[i]?.name === n
        ? i
        : streetHits(world, n.toLowerCase(), [e.x, e.y]).find((row) => row.name === n)?.index
    if (index !== undefined) openStreet(index, p.has('x'), false)
  }
}
function clearCard() {
  if(fly?.walking)fly=undefined
  caveOpen = false
  card.hidden = true
  card.innerHTML = ''
  selected = follow = ''
  streetIndex = -1
  U.selected.value.set(-500, -500)
}
function dismiss(focus = false) {
  panel.hidden = true
  panel.innerHTML = ''
  menu = ''
  if (focus && returnFocus && returnFocus !== search) returnFocus.focus()
  else search.blur()
}
function panelFor(name: string, html: string) {
  if (!menu) returnFocus = document.activeElement as HTMLElement
  menu = name
  panel.className = name
  panel.hidden = false
  panel.innerHTML = html
  panel.scrollTop = 0
}
function showClock() {

  let html = '<h2>Explore Gotham</h2>'
  for (let [i, g] of groups.entries()) {
    html += '<h3>' + g + '</h3>'
    for (let [id, title, date, note, group, , , color] of [...views].sort((a,b)=>+atlasEdition(b[0])-+atlasEdition(a[0])))
      if (group === i)
        html += action(
          'view:' + id,
          '<b style="background:#' +
            color +
            '"></b><span><em>' +
            date +
            '</em>' +
            title +
            '<small>' +
            note +
            '</small></span>',
          'row ' + ((next ?? world).id === id ? 'on' : ''),
        )
  }
  panelFor('clock', html)
}
const night = new GothamNight()
let lastRecordedPatrol: Incident | undefined
const alertButton = $('alert')
const vehicle = (id: string) => ['batmobile', 'batwing', 'batboat'].includes(id)
const available = () => night.enabled && opt.incidents && opt.motion && !reduced
const suspended = () =>
  world.id !== 'modern' || !!next || !!tour || measure.active || photo || caveOpen || lift > 0
function nightSettings() {
  if (world.id !== 'modern') return ''
  return (
    action('night', 'Live Gotham Night', 'row switch ' + (night.enabled ? 'checked' : '')) +
    (available()
      ? action('log', icon('bolt') + ' Night Log · Dispatch', 'row')
      : night.enabled
        ? '<small>Live calls pause when street incidents or motion are off, or reduced motion is on.</small>'
        : '')
  )
}
function logPanel() {
  const a = night.active
  const history = night.log
    .map((entry) =>
      action(
        'place:modern:' + entry.site,
        '<span>' +
          entry.landmark +
          '<small>' +
          entry.title +
          ' · ' +
          cast[entry.hero].name +
          '</small>' +
          badge(match('modern', entry.site)!.sources[0]) +
          '</span>',
        'row',
      ),
    )
    .join('')
  const choices = calls
    .map((call, i) =>
      action(
        'call:' + i,
        '<span>' +
          call.title +
          '<small>' +
          match('modern', call.site)!.name +
          ' · ' +
          cast[call.thief].name +
          '</small></span>',
        'row',
      ),
    )
    .join('')
  panelFor(
    'log',
    '<h2>Gotham Night</h2>' +
      (a
        ? '<small>' +
          a.landmark +
          ' · ' +
          cast[a.thief].name +
          '</small><h2>' +
          a.title +
          '</h2>' +
          action('live', icon('play') + ' Watch Live', 'primary') +
          action(
            'track',
            a.site === 'mill' || a.site === 'ace' || a.site === 'clock'
              ? 'Follow Batmobile'
              : 'Follow Batwing',
            'pill',
          ) +
          (a.site === 'offer' ? action('boat', 'Follow Batboat', 'pill') : '') +
          (a.time < 18
            ? '<h3>Dispatch a hero</h3>' +
              cast
                .slice(0, 4)
                .map((person, i) => action('hero:' + i, person.name, 'row ' + (a.hero === i ? 'on' : '')))
                .join('')
            : '<p>' + cast[a.hero].name + (a.time >= 25 ? ' is heading home.' : ' is on the scene.') + '</p>')
        : '<h3>Start an incident</h3>' + choices) +
      '<details><summary>Night Log · ' +
      night.log.length +
      '</summary>' +
      (history || '<p>No resolved incidents yet.</p>') +
      '</details>',
  )
}
function watchLive() {
  const a = night.active
  if (!a) return
  dismiss()
  clearCard()
  opt.pause = false
  go(a.x, a.y - 2, phone() ? 16.26 : 17.18, 0, 5)
}
function tickNight(dt: number) {
  const canRun = available() && !suspended()
  world.incident = canRun ? night.step(world, opt.pause || menu === 'log' ? 0 : dt) : undefined
  const a = world.incident
  if (city && a && a !== lastRecordedPatrol) {
    lastRecordedPatrol = a
    const startsAt = Math.max(0, city.elapsed - a.time)
    city.add({
      id: 'patrol-' + a.site + '-' + startsAt.toFixed(3),
      site: a.site,
      startsAt,
      endsAt: startsAt + 25,
      repairedAt: startsAt + 40,
      headline: 'Gotham Gazette · ' + a.title + ' at ' + a.landmark,
    })
  }
  if (vehicle(follow) && (!a || (!opt.pause && a.time >= 39.99))) clearCard()
  alertButton.hidden = !a || !!menu || !card.hidden
  if (a) {
    const label =
      (a.time >= 25 ? 'Resolved' : a.time >= 18 ? 'On scene' : 'Alert') +
      ' · ' +
      a.landmark +
      ' · ' +
      cast[a.time < 18 ? a.thief : a.hero].name
    if (alertButton.textContent !== label) alertButton.textContent = label
  }
}
function dispatchClick(a: string, b: string) {
  if (a === 'night') {
    night.enabled = !night.enabled
    showSettings()
    return
  }
  if (!available() || suspended()) return
  if (a === 'log') {
    logPanel()
    return
  }
  if (a === 'call') {
    night.launch(world, +b)
    watchLive()
    return
  }
  const call = night.active
  if (!call) return
  if (a === 'hero' && call.time < 18) call.hero = +b
  if (a === 'live' || a === 'hero') watchLive()
  if (a === 'boat') {
    ride('batboat')
    return
  }
  if (a === 'track') {
    opt.pause = false
    const id = ['mill', 'ace', 'clock'].includes(call.site) ? 'batmobile' : 'batwing'
    ride(id)
  }
}

function showSettings() {
  panelFor(
    'settings',
    '<h2>Map settings</h2>' +
      Object.entries(labels)
        .map(([k, l]) => action('opt:' + k, l, 'row switch ' + (opt[k as keyof Options] ? 'checked' : '')))
        .join('') +
      nightSettings() +
      action('soundscape', audio.state === 'unavailable' ? 'Soundscape unavailable' : 'Soundscape',
        'row switch ' + (audio.state === 'on' ? 'checked' : '')) +
      (atlasEdition(world.id) ? action('scanner', 'GCPD scanner', 'row switch ' + (scannerEnabled ? 'checked' : '')) : '') +
      action('photo', icon('camera') + ' Photo mode', 'row') +
      action('share', icon('share') + ' Copy map link', 'row') +
      action('alt', 'Same city, different worlds', 'row') +
      action('about', 'About this map', 'row'),
  )
  panel.querySelectorAll('.switch').forEach((b) => {
    b.setAttribute('role', 'switch')
    b.setAttribute('aria-checked', String(b.classList.contains('checked')))
  })
}
function atmosphere() {
  panelFor(
    'weather',
    '<h2>Atmosphere</h2><h3>Light</h3>' +
      skies.map((s, i) => action('sky:' + i, s, 'pill ' + (i === sky ? 'on' : ''))).join('') +
      '<h3>Weather</h3>' +
      weather.map((s, i) => action('air:' + i, s, 'pill ' + (i === air ? 'on' : ''))).join(''),
  )
}
const media = { comic: 'Comic', film: 'Film', tv: 'TV / Animation', game: 'Game', atlas: 'Atlas Original' }
const badge = (s: Origin) =>
  `<span class="origin ${s.kind}"><b>${media[s.kind]}</b>${s.kind === 'atlas' ? '' : ' ' + s.label}${s.year ? ' · ' + s.year : ''}</span>`
const original: Origin = { kind: 'atlas', label: 'Gotham City in Clay' }
function credits(p: Place | undefined, street?: string) {
  const sources = p?.sources.slice() ?? []
  if (street && !sources.some((s) => s.kind === 'atlas')) sources.push(original)
  const lore = street ? (p && p.lore ? p.name + ' influences the architecture. ' + p.lore : '') : p?.lore
  const model = street ? 'The atlas names and lays out this street. ' + street : p?.modelNote
  return `<div class="attribution"><div class="era">${p?.eraStyle ?? 'Urban streets · 20th century'}</div>
  <div class="origins">${sources.map(badge).join('')}</div>
  ${lore ? `<p><strong>${street ? 'District' : 'Lore'}</strong> ${lore}</p>` : ''}
  <p><strong>Model</strong> ${model}</p></div>`
}
function find() {
  let q = search.value.trim().toLowerCase(),
    rows: string[] = [],
    seen = new Set<string>()
  const bySource = q.length >= 3 && all.get('modern')!.some((p) => sourceMatch(p, q))
  for (const id of world.id === 'three-islands' && q.length >= 3
    ? ([world.id, 'modern'] as Id[])
    : [world.id]) {
    for (let p of all.get(id)!) {
      if (id !== world.id && (match(world.id, p.id) || p.kind !== 'site')) continue
      const event = events.find(
        (ev) =>
          world.id === id && ev.id === p.id && id === 'modern' && q && ev.name.toLowerCase().includes(q),
      )
      if (event && seen.has('event-' + event.id)) continue
      if (event) seen.add('event-' + event.id)
      const credit =
        bySource && (id === 'modern' || atlasEdition(id)) && !event ? sourceMatch(p, q) : undefined
      if (
        !event &&
        ((!credit && !(p.name + ' ' + p.aliases + ' ' + p.area).toLowerCase().includes(q)) || seen.has(p.id))
      )
        continue
      const name = event?.name ?? p.name,
        here = world.id === id
      const row = action(
        (event ? 'show:' : 'place:') + id + ':' + p.id,
        '<span>' +
          name +
          '<small>' +
          (here ? p.area : 'In ' + view(id)[1]) +
          '</small>' +
          (credit ? badge(credit) : '') +
          '</span>',
        'row',
      )
      if (here && (q ? (regional(id)?name.toLowerCase()===q:name.toLowerCase().startsWith(q)) : p.id === layout.walk.id)) rows.unshift(row)
      else rows.push(row)
      seen.add(p.id)
    }
  }
  if(world.district && !q) {
    const featured=['wayne','station','arkham','monarch','manor','gcpd','mile-wheel','goodwin','lady-gotham','blackgate','star-labs','academy']
    rows=featured.map(id=>match(world.id,id)!).map(p=>action('place:greater-gotham:'+p.id,'<span>'+p.name+'<small>'+p.area+'</small></span>','row'))
  }
  if (q.length >= 3) {
    const matches = streetHits(world, q, [e.x, e.y]).slice(0, 12)
    const roads = matches.map(({ index, name, area }) =>
      action('street:' + index, '<span>' + name + '<small>' + area + ' · Street</small></span>', 'row'),
    )
    if (roads.length) {
      const exact=world.district && world.sites.some(s=>s.name.toLowerCase()===q)
      const pos = !exact&&matches[0].name.toLowerCase() === q ? 0 : Math.min(6, rows.length)
      rows.splice(pos, 0, ...roads)
    }
  }
  panelFor(
    'search',
    (q ? '' : world.district?'<h3>Landmarks</h3>':'<h3>Explore nearby</h3>') +
      (rows.slice(0, bySource ? rows.length : 12).join('') || '<p>No matching place in this atlas.</p>'),
  )
}
function openStreet(index: number, keep = false, push = true) {
  const info = describeStreet(world, index)
  if (!info) return
  dismiss()
  search.value = ''
  clearCard()
  streetIndex = index
  const {
    mid: [x, y],
    name,
    area,
    note,
  } = info
  if (!keep) {
    const z = phone() ? 16.82 : 17.54
    go(x, y + (phone() ? 660 * 2 ** (13 - z) * 0.16 : 0), z, 0, 3)
  }
  card.hidden = false
  card.innerHTML =
    closeBtn() +
    '<small>' +
    area +
    ' · ' +
    view(world.id)[1] +
    '</small><h2>' +
    name +
    '</h2>' +
    (world.id === 'modern'
      ? credits(
          world.sites.find((p) => p.name === area),
          note,
        )
      : '<p>' + note + '</p><small>Model distances · Street layout imagined</small>') +
    action('share', 'Copy map link', 'primary')
  if (push) save(true)
}
function focusPlace(p: Place) {
  if (regional((next??world).id)) {
    opt.plan=false
    beforeOverview=undefined
    const s=addressOf.get(p.id)
    if (!s) {
      const bridge=p.id.startsWith('bridge-')?bridges[+p.id.slice(7)]:undefined
      const l=bridge?Math.hypot(bridge.b[0]-bridge.a[0],bridge.b[1]-bridge.a[1]):0
      const width=bridge?l*1.16:p.id==='alley'?23:p.id==='cemetery'||p.id==='arkham-landing'?39:
        p.id==='reservoir'||p.id==='park'?91:p.kind==='water'?225:161
      const span=width*(phone()?1.9:1)
      const b=bridge?-Math.atan2(bridge.b[1]-bridge.a[1],bridge.b[0]-bridge.a[0])+.19:p.id==='alley'?Math.PI-.18:-.19
      const offset=phone()?span*.19:0
      return go(p.x+Math.sin(b)*offset,p.y+Math.cos(b)*offset,13+Math.log2(660/span),b,bridge?25:14)
    }
    if(!phone()){
      if(p.id==='station')return go(434,360,16.89,.15,36)
      if(p.id==='monarch')return go(483,548,18.14,Math.PI+.065,25)
      if(p.id==='grand-pier')return go(434,389,17.21,-.36,32)
      if(p.id==='arkham')return go(256,327,15.9,-.12,37)
    }
    const b=-s.yaw-(p.id==='prison'||p.id==='intensive'?.46:.17)
    const tower=p.id==='wayne'&&!phone()
    const span=Math.max(s.footprint[0]*1.26,s.footprint[1]*1.05,p.h*(tower?2:1.71),16)*(phone()?1.98:1)
    const shift=(phone()?span*.23:0)-p.h*(tower?.84:.61)
    const side=phone()?0:Math.min(.19,190/e.w)*span
    const pitch=p.id==='prison'||p.id==='intensive'||p.id==='medical'?1:p.id==='wayne'?26:18
    return go(p.x+Math.sin(b)*shift-Math.cos(b)*side,p.y+Math.cos(b)*shift+Math.sin(b)*side,
      13+Math.log2(660/span),b,pitch)
  }
  if ((next ?? world).id === 'three-islands') {
    // Compose the landmark and its approaches together on wider screens.
    if (!phone()) {
      if (p.id === 'monarch') return go(p.x + 4, p.y + 4, 18.9, 3.97, 44)
      if (p.id === 'station') return go(483, 575, 17.6, 0.57, 41)
      if (p.id === 'arkham') return go(p.x + 4, p.y - 6, 16.86, -.09, 39)
      if (p.id === 'grand-pier') return go(486.5, 606, 18.04, -.33, 32)
      if (p.id === 'ironworks') return go(559, 625, 18.1, 2.76, 29)
      if (p.id === 'sound-light') return go(540, 586, 17.46, -.42, 36)
    }
    const door = signFor(p.id)
    const b = door ? -door.yaw - .15 : -.12
    const site = layout.buildings.find(site => site.id === p.id) ?? layout.waterfront.find(site => site.id === p.id)
    const span = Math.max((site?.footprint[0] ?? 0) * 1.12, p.h * 1.85, p.id === 'station' ? 15 : 11) * (phone() ? 1.88 : 1)
    const shift = (phone() ? span * 0.23 : 0) - p.h * (p.id === 'monarch' ? 0.32 : 0.57)
    go(p.x + Math.sin(b) * shift, p.y + Math.cos(b) * shift, 13 + Math.log2(660 / span), b, 24)
    return
  }
  const height = p.h / sculpt
  let z =
    p.kind === 'district' || p.kind === 'water'
      ? 14.91
      : extraZoom + (height > 100 ? 14.52 : p.id === 'alley' ? 16.55 : height > 30 ? 15.34 : 15.91)
  if (p.id === 'airport' || (p.id === 'blackgate' && world.id !== 'asylum')) {
    const airport = p.id === 'airport'
    const span = airport ? (phone() ? 112 : 105) : phone() ? 140 : 73
    go(
      p.x,
      p.y + span * (phone() ? 0.174 : 0.013),
      13 + Math.log2(660 / span),
      airport ? (phone() ? 0.072 : -0.35) : -0.19,
      airport ? 12 : 8,
    )
    return
  }
  if (editions.includes(world.id) && p.kind === 'site' && p.model) {
    let b = p.id === 'stadium' ? -0.4 : p.id === 'bank' ? 0.53 : 0.24
    const tall = height >= 100
    z = tall
      ? 14.27
      : p.id === 'stadium'
        ? 15.02
        : p.id === 'gate'
          ? 16.03
          : p.id === 'arkham' && world.id === 'begins'
            ? 15.67
            : 15.12
    z += extraZoom
    if (phone()) z -= tall ? 0.57 : 0.98
    const span = 660 * 2 ** (13 - z)
    const shift = (phone() ? span * 0.19 : 0) - p.h * (tall ? 0.79 : 0.66)
    const side = phone() ? 0 : Math.min(span * 0.24, (158 * span) / e.h)
    go(
      p.x + Math.sin(b) * shift - Math.cos(b) * side,
      p.y + Math.cos(b) * shift + Math.sin(b) * side,
      z,
      b,
      p.id === 'stadium' ? 2 : 16,
    )
    return
  }
  if (phone()) z -= 0.64
  const offset = phone() ? 660 * 2 ** (13 - z) * 0.204 : 0
  const isRebuiltSite = world.id === 'modern' && p.kind === 'site'
  go(p.x, p.y + offset - p.h * 0.31, z, isRebuiltSite ? -0.19 : 0, isRebuiltSite ? 12 : 0)
}
let vignetteEnd = Infinity
function character(i: number) {
  const { site, x, y, h, lore, name } = homeAt(world, i)
  dismiss()
  clearCard()
  selected = 'home:' + i
  const episode = episodes.findIndex((scene) => scene.thief === i || scene.hero === i)
  card.hidden = false
  card.innerHTML =
    closeBtn() +
    '<small>' +
    (i === 3 ? 'Police commissioner' : i < 4 ? 'Hero' : 'Villain') +
    ' · ' +
    site.name +
    '</small><h2>' +
    name +
    '</h2><p>' +
    lore +
    '</p><div class="origins">' +
    site.sources.map(badge).join('') +
    '</div>' +
    action('vignette:' + episode, icon('play') + ' Watch street patrol', 'primary')
  const z = phone() ? 18 : 18.48
  go(x, y - h * 0.84 + (phone() ? 3.25 : 0), z, 0, 0, 0.86)
}

function visit(id: string, keep = false, push = true) {
  dismiss()
  search.value = ''
  clearCard()
  let p = match(world.id, id)
  if (!p) return
  if (id === layout.walk.id) {
    selected = id
    if (!keep) go(p.x, p.y + (phone() ? 6 : 0), phone() ? 16.48 : 17, 0)
    card.hidden = false
    card.innerHTML =
      closeBtn() +
      '<small>' +
      formatDistance(walkDistance()) +
      ' · Walking route</small><h2>' +
      p.name +
      '</h2><p>Monarch Theatre · Robinson Park · Harbor crossing · Gotham Central</p>' +
      action('walk:forward', 'To Central', 'primary') +
      action('walk:reverse', 'To Monarch', 'pill') +
      layout.walk.beats.map((beat, i) => action('beat:' + i, beat.name, 'pill')).join('') +
      action('share', 'Copy link', 'pill')
    if (push) save(true)
    return
  }
  if (p.kind === 'route') {
    ride(id)
    return
  }
  selected = id
  U.selected.value.set(p.x, p.y)
  if (!keep) focusPlace(id === 'batcave' ? match('modern', 'manor')! : p)
  card.hidden = false
  card.innerHTML =
    closeBtn() +
    '<small>' +
    p.area +
    ' · ' +
    view(world.id)[1] +
    '</small><h2>' +
    p.name +
    '</h2>' +
    (world.id === 'modern'||(atlasEdition(world.id)&&p.sources.length)
      ? credits(p)
      : '<p>' + p.note + '</p><small>' + p.source + ' · Model placement imagined</small>') +
    '<div class="card-actions">' +
    (world.id === 'modern' && (id === 'manor' || id === 'batcave')
      ? action('reveal', 'Reveal Batcave', 'primary')
      : '') +
    (atlasEdition(world.id) && entranceSign(id) ? action('entrance:' + id, 'Street view', 'primary') : '') +
    (world.id === 'three-islands' && ['station','monarch','park','alley'].includes(id)?action('place:three-islands:park-row-spine','Park Row Spine · '+formatDistance(walkDistance()),'primary'):'')+
    (world.id === 'three-islands' ? action('view:greater-gotham','Greater Gotham','pill') : '') +
    (world.id !== 'modern' ? action('view:modern', 'Rebuilt Gotham', 'pill') : '') +
    (world.id !== 'three-islands'? action('view:three-islands','Three Islands','pill'):'')+
    action('share', icon('share') + '<span class=sr>Copy map link</span>', 'pill') +
    '</div>'
  if (city && atlasEdition(world.id)) {
    const collection = discoveries.filter((entry) =>
      discoverySite(entry, regional(world.id))?.id === id && discoveryVisible(entry, city.elapsed, U.day.value < .58))
    for (const found of collection) {
      const detail = document.createElement('p')
      detail.textContent = found.note
      card.querySelector('h2')?.after(detail)
    }
    const clue = visibleClues(city.events, city.elapsed).find((entry) =>
      entry.site === id || (world.id === 'three-islands' && 'islandSite' in entry && entry.islandSite === id))
    if (clue) {
      const detail = document.createElement('p')
      detail.textContent = clue.note
      card.querySelector('h2')?.after(detail)
    }
  }
  if (city && id === 'gazette' && atlasEdition(world.id)) {
    const story = city.events.filter((event) => event.endsAt <= city.elapsed).at(-1)
    if (story) {
      const headline = document.createElement('p')
      headline.textContent = story.headline
      card.querySelector('h2')?.after(headline)
    }
  }
  card.scrollTop = 0
  if (push) save(true)
}
function eventCard(id: string) {
  let ev = events.find((ev) => ev.id === id)
  if (!ev) return
  clearCard()
  dismiss()
  selected = id
  card.hidden = false
  card.innerHTML =
    closeBtn() +
    '<small>Fictional event · ' +
    ev.day +
    ' · ' +
    ev.time +
    '</small><h2>' +
    ev.name +
    '</h2>' +
    action('watch:' + id, icon('play') + ' Watch', 'primary') +
    action('place:modern:' + id, match('modern', id)!.name, 'pill')
}
function ride(id: string) {
  dismiss()
  clearCard()
  if (regional(world.id)) {
    opt.plan=false
    if(id!=='ferry')opt.transit=true
  } else if (vehicle(id)) {
    opt.plan = false
    opt.pause = false
  } else if (world.id === 'three-islands' && layout.boats.some(b => b.id === id)) {
    opt.plan = false
  } else if (id !== 'ferry' && id !== 'steam-ferry') opt.transit = true
  fly = undefined
  velocity = [0, 0]
  follow = id
  const routeIndex = regional(world.id)?railPlans.findIndex(plan=>plan.id===id):['copper', 'jade', 'metro'].indexOf(id.replace(/\d+$/, ''))
  const points = world.rails[routeIndex]?.pts
  const distance = points?.slice(1).reduce(
    (total, point, i) => total + metresBetween(points[i], point, world.id === 'modern'), 0,
  )
  let label =
    world.moving.find((m) => m.id === id)?.name ??
    match(world.id, id)?.name ??
    (id === 'batwing'
      ? 'Batwing'
      : id === 'batmobile'
        ? 'Batmobile'
        : id === 'batboat'
          ? 'Batboat'
          : 'Transit')
  card.hidden = false
  card.innerHTML =
    closeBtn() +
    '<small>Following · ' +
    (distance ? formatDistance(distance) + ' loop · ' : '') +
    'Drag to release</small><h2>' +
    label +
    '</h2>' +
    action('release', 'Stop following', 'primary')
}
function change(id: Id, place = '') {
  if (next) {
    dismiss()
    rate = 7
    pending = id
    after = place
    return
  }
  dismiss()
  search.value = ''
  if (id === world.id) {
    if (place) visit(place)
    return
  }
  const p = match(world.id, selected)
  save()
  clearCard()
  watch = ''
  after = place
  if(regional(world.id)||regional(id)) {
    opt.plan=false
    beforeOverview=undefined
  }
  next = warmed.get(id) ?? new World(id)
  warmed.delete(id)
  attach(next)
  transition = 0
  rate = 1
  U.reverse.value = +(view(id)[4] === 0 && view(world.id)[4] === 0 && ids.indexOf(id) < ids.indexOf(world.id))
  U.center.value.set(p?.x ?? e.x, p?.y ?? e.y)
  U.radius.value = Math.max(40, Math.min(1350, e.span * 0.56 * Math.hypot(1, e.w / e.h)))
  sky = view(id)[5]
  air = view(id)[6]
  if (!opt.motion && !tour) {
    still.width = e.gl.domElement.width
    still.height = e.gl.domElement.height
    next.map.group.visible = next.motion.group.visible = false
    e.draw()
    still.getContext('2d')!.drawImage(e.gl.domElement, 0, 0)
    still.hidden = false
    next.map.group.visible = next.motion.group.visible = true
  }
  for (let w of [world, next])
    for (let c of [w.map, w.motion]) c.mat.uniforms.side.value = w === world ? -1 : 1
  if (!tour) {
    const target = match(id, place.replace('event-', ''))
    if (target) {
      if (p) go(target.x, target.y - target.h * 0.27 + (phone() ? e.span * 0.2 : 0), e.z, e.b, 0, 1.15)
      else focusPlace(target)
    } else if (id === 'modern') go(...opening(id, phone()), -0.28, 23)
    else if (atlasEdition(id) || atlasEdition(world.id))
      go(...initialPose(id))
    else if (editions.some((x) => x === id || x === world.id)) go(...opening(id, phone()), 0)
  }
}
function finish() {
  if (!next) return
  still.hidden = true
  U.phase.value = 0
  detach(world)
  world = next
  e.compact = world.id === 'modern'
  e.cameraCompaction = +e.compact
  next = undefined
  for (let c of [world.map, world.motion]) c.mat.uniforms.side.value = 0
  ink.fade.clear()
  if (pending) {
    let id = pending
    pending = undefined
    change(id, after)
  } else {
    if (after) {
      if (after.startsWith('event-')) eventCard(after.slice(6))
      else visit(after, true, false)
    }
    after = ''
    save(true)
  }
}
function stop(end = false) {
  if (!tour) return
  $('case').hidden = true
  document.body.classList.remove('showcase')
  let was = tour
  tour = ''
  pointer.hidden = true
  ink.hover = ''
  dismiss()
  if (beforeTour) Object.assign(opt, beforeTour)
  opt.pause = wasPaused
  watch = ''
  $('tour').innerHTML = icon('play') + ' Play tour'
  for (const v of warmed.values()) v.dispose()
  warmed.clear()
  if (end && !capture) {
    card.hidden = false
    card.innerHTML =
      closeBtn() +
      '<h2>' +
      (was === 'rewind'
        ? 'New Rotterdam · 1609'
        : was === 'patrol'
          ? 'Street patrol complete'
          : 'Neo-Gotham') +
      '</h2>' +
      action('release', was === 'rewind' ? 'Explore 1609' : 'Explore', 'primary') +
      action('view:modern', 'Return to today', 'pill') +
      action(was === 'rewind' ? 'replay' : was === 'patrol' ? 'patrol' : 'alt', 'Replay', 'pill')
  }
  save(true)
}
function start(name: string) {
  stop()
  measure.toggle(false)
  clearCard()
  dismiss()
  fly = undefined
  velocity = [0, 0]
  pending = undefined
  after = ''
  finish()
  wasPaused = opt.pause
  beforeTour = { ...opt }
  watch = ''
  opt.plan = false
  e.plan = 0
  opt.pause = false
  opt.incidents = opt.labels = opt.transit = true
  vignetteEnd = Infinity
  tour = name
  play = t = 0
  sceneIndex = -1
  cues.clear()
  let v: Id = name === 'worlds' ? 'btas' : 'modern'
  if (name === 'patrol') {
    opt.labels = false
    $('case').hidden = false
    document.body.classList.add('showcase')
  }
  patrol.key = ''
  if (world.id !== v) {
    detach(world)
    world = new World(v)
    attach(world)
  }
  climate(v, true)
  frame(name === 'patrol' ? patrolCamera(0, phone()) : poseAt(0, phone(), tour === 'worlds'))
  U.hist.value.fill(e.z)
  $('tour').innerHTML = icon('stop') + ' Stop'
  if (name === 'rewind') for (let id of ['bridges', 'rotterdam'] as Id[]) warmed.set(id, new World(id))
}
function cue(time: number, fn: () => void) {
  if (play >= time && !cues.has(String(time))) {
    cues.add(String(time))
    fn()
  }
}
function point(x: number, y: number, down = false) {
  pointer.hidden = false
  pointer.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + (down ? 0.78 : 1) + ')'
}
function center(el: Element): P {
  let r = el.getBoundingClientRect()
  return [r.x + r.width / 2, r.y + r.height / 2]
}
function direct() {
  if (tour === 'patrol') {
    if (play >= Math.min(vignetteEnd, episodes.length * seconds)) {
      stop(true)
      return
    }
    frame(patrolCamera(play, phone()))
    const shot = episodeCaption(play)
    const line = shot.actor + ' · ' + shot.title
    if ($('case-title').textContent !== line) {
      $('case-area').textContent =
        String(shot.index + 1).padStart(2, '0') +
        ' / ' +
        String(episodes.length).padStart(2, '0') +
        '   ·   ' +
        shot.place
      $('case-title').textContent = line
    }
    return
  }
  const alt = tour === 'worlds'
  frame(poseAt(play, phone(), alt))
  e.pose()
  if (alt) {
    let i = Math.min(7, Math.floor(play / 6))
    if (sceneIndex !== i) {
      sceneIndex = i
      if (i > 0) {
        change(worlds[i][0])
        U.center.value.set(worlds[i][1], worlds[i][2])
        U.radius.value = 550
      }
    }
    if (play >= 48) stop(true)
    return
  }
  const blade = e.project(...parkRow(0, 11.78), 22 * sculpt),
    clock = center($('clock'))
  const glide = (a: P, b: P, start: number, d: number) => {
    let k = ease((play - start) / d)
    point(mix(a[0], b[0], k), mix(a[1], b[1], k), Math.abs(play - start - d) < 0.12)
  }

  if (play < 3) pointer.hidden = true
  else if (play < 10.8) {
    const bulbs = e.project(...parkRow(-8 + 16 * ease((play - 5.42) / 1.01), 16.04), 7.33 * sculpt)
    if (play < 4.96) glide([e.w * 0.76, e.h * 0.65], blade, 3, 1.4)
    else if (play < 6.5) glide(blade, bulbs, 4.96, 0.52)
    else glide(bulbs, blade, 6.5, 2.33)
  } else if (play < 15.8 || (play >= 26.45 && play < 28.8)) {
    let second = play > 22,
      start = second ? 26.45 : 10.8,
      delay = second ? 0.64 : 1.3
    if (play < start + delay) glide(second ? [e.w * 0.48, e.h * 0.45] : blade, clock, start, delay)
    else {
      if (menu !== 'clock') showClock()
      let row = panel.querySelector('[data-do="view:' + (second ? 'rotterdam' : 'bridges') + '"]')!
      let dest = center(row)
      glide(clock, dest, start + delay, second ? 0.78 : 1.87)
      if (play > start + delay + (second ? 0.76 : 1.81)) row.classList.add('hot')
      if (play > (second ? 28.67 : 15.67)) point(...dest, true)
    }
  } else pointer.hidden = true
  cue(4, () => {
    watch = 'monarch'
    watchStart = t
  })
  cue(15.8, () => change('bridges'))
  cue(25, () => {
    card.hidden = false
    card.innerHTML =
      '<small>Future Monarch site · Late 1800s</small><h2>Park Row workshops</h2><p>Repair shops stand here before the cinema arrives.</p>'
  })
  cue(26.45, () => clearCard())
  cue(28.8, () => change('rotterdam'))
  if (play >= 38.3) stop(true)
}
function streetCard(id: string) {
  const s = entranceSign(id)
  if (!s) return
  card.hidden = false
  card.innerHTML = closeBtn() + '<small>' + s.text + '</small>' +
    '<div class="card-actions">' + action('place:'+world.id+':' + id, 'See building', 'primary') +
    action('share', icon('share') + '<span class=sr>Copy map link</span>', 'pill') + '</div>'
}
function interact(doit: string) {
  const [a, b, c] = doit.split(':'),
    v = b as Id
  if (a === 'soundscape') {
    if (audio.state === 'on') {
      audio.disable()
      showSettings()
    } else void audio.enable().then(() => {
      if (menu === 'settings') showSettings()
    })
    return
  }
  if (a === 'scanner' || a === 'scanner-off') {
    scannerEnabled = a === 'scanner' && !scannerEnabled
    if (!scannerEnabled) scannerReturn = undefined
    dismiss()
    const scanner = $('gcpd-scanner')
    scanner.hidden = !scannerEnabled
    if (scannerEnabled) scanner.querySelector<HTMLButtonElement>('button:last-child')?.focus()
    else $('settings').focus()
    return
  }
  if (a === 'scanner-locate') {
    if (!scannerEnabled || !city || !opt.incidents || tour || next || !atlasEdition(world.id) ||
        !scannerStatus(latestBankCall, city.elapsed)) return
    scannerReturn ??= { id: world.id, plan: opt.plan, pose: [e.x, e.y, e.z, e.b, e.pitch] }
    const site = bankFront(regional(world.id))
    dismiss()
    clearCard()
    opt.plan = false
    go(site.x, site.y, phone() ? 16.7 : 17.85, site.angle, 29)
    return
  }
  if (a === 'scanner-return') {
    if (scannerReturn?.id === world.id && !tour && !next) {
      opt.plan = scannerReturn.plan
      go(...scannerReturn.pose)
    }
    scannerReturn = undefined
    return
  }
  if (['night', 'log', 'call', 'hero', 'live', 'track', 'boat'].includes(a)) return dispatchClick(a, b)
  if (a==='scene' && world.district) {
    const scene=scenes[Number(b)]
    if(!scene)return
    dismiss()
    clearCard()
    opt.plan=false
    beforeOverview=undefined
    e.streetHeight=4.22
    e.streetFloor=.85
    go(...(phone()?scene.phone:scene.desktop))
    save(true)
    return
  }
  if (a === 'entrance' && atlasEdition(world.id)) {
    const s = entranceSign(b)
    if (!s) return
    opt.plan = false
    beforeOverview = undefined
    e.streetHeight = s.z
    e.streetFloor = s.floor
    go(...entrancePose(s, e.w, e.h))
    streetCard(b)
    save(true)
    return
  }
  if (a === 'beat') {
    const beat = layout.walk.beats[+b]
    const [x, y] = layout.walk.points[beat.camera]
    const theatre = beat.camera === 0
    const offset = phone() ? (theatre ? -3 : 3) : 0
    go(x, y + (theatre ? 1.8 : 0) + offset, phone() ? 18 : 18.65, theatre ? Math.PI : 0, 16)
    return
  }
  if (a === 'walk') {
    const pose = walkingCamera(layout.walk.points, b === 'reverse', phone())
    fly = undefined
    velocity = [0, 0]
    if (opt.motion) {
      opt.pause = false
      frame(pose(0))
      fly = { walking: true, at: pose, to: pose(1), start: now, duration: walkDistance() / 19 }
    } else {
      frame(pose(1))
      save()
    }
    return
  }
  if (a === 'reveal') caveToggle(true)
  if (a === 'photo') photoMode(true)
  if (a === 'leave') photoMode(false)
  if (a === 'png') postcard()
  if (a === 'studio') {
    if (b === '0') opt.labels = !opt.labels
    if (b === '1') opt.blur = !opt.blur
    if (b === '2') mark = !mark
    guide()
  }
  if (a === 'vignette') {
    start('patrol')
    play = t = +b * seconds
    vignetteEnd = play + seconds
    return
  }
  if (a === 'source') {
    dismiss()
    filterBy(b === source ? 'all' : b)
    bar.querySelector<HTMLElement>('[aria-pressed=true]')?.focus({ preventScroll: true })
    save(true)
    return
  }
  if (a === 'view') {
    const row = panel.querySelector('[data-do="view:' + v + '"]')
    if (row && !tour) {
      row.classList.add('loading')
      row.setAttribute('aria-busy', 'true')
      requestAnimationFrame(() => requestAnimationFrame(() => change(v)))
    } else change(v)
  }
  if (a === 'street') openStreet(+b)
  if (a === 'place') world.id === v ? visit(c) : change(v, c)
  if (a === 'show') world.id === v ? eventCard(c) : change(v, 'event-' + c)
  if (a === 'watch') {
    search.value = ''
    clearCard()
    watch = b
    watchStart = t
    opt.pause = false
    if (b === 'yards') go(334, 753, 15.1, 0.11)
    else focusPlace(match(world.id, b)!)
  }
  if (a === 'opt') {
    let k = b as keyof Options
    opt[k] = !opt[k]
    if (k === 'incidents' && !opt.incidents && selected.startsWith('home:')) clearCard()
    if (k === 'motion' && !opt.motion) opt.pause = true
    showSettings()
    ;(panel.querySelector('[data-do="' + doit + '"]') as HTMLElement)?.focus()
  }
  if (a === 'sky' || a === 'air') {
    if (a === 'sky') sky = +b
    else air = +b
    atmosphere()
    save(true)
  }
  if (a === 'share') {
    save()
    navigator.clipboard
      .writeText(location.href)
      .then(() => {
        const el = document.querySelector('[data-do="share"]')
        if (el) el.textContent = 'Copied'
      })
      .catch(() => {
        panelFor('share', '<p style="overflow-wrap:anywhere;user-select:all">' + location.href + '</p>')
      })
  }
  if (a === 'patrol') start('patrol')
  if (a === 'alt') start('worlds')
  if (a === 'replay') start('rewind')
  if (a === 'about') panelFor('about', about)
  if (a === 'release') {
    clearCard()
    save()
  }
}
function menuClick(id: string) {
  if (id === 'camera') {
    stop()
    photoMode(true)
    return
  }
  if (id === 'shut' || id === 'fall') {
    if (id === 'fall') {
      visit('manor', true, false)
      caveToggle(true)
    } else caveToggle(false)
    return
  }
  if (id === 'patrol') {
    start('patrol')
    return
  }
  if (id === 'tour') {
    if (tour) stop()
    else start('rewind')
    return
  }
  if (tour) stop()
  if (id === 'scale' || id === 'measure') {
    dismiss()
    clearCard()
    measure.toggle()
    return
  }
  if (measure.active && !['plus', 'minus', 'plan', 'fit', 'compass'].includes(id)) measure.toggle(false)
  if (id === 'plan') {
    opt.plan = !opt.plan
    if (atlasEdition(world.id)) {
      if (opt.plan) {
        beforeOverview = { pose: fly?.to ?? state(), place: selected }
        dismiss()
        clearCard()
        frameOverview(0.82)
      } else {
        if (beforeOverview && !selected) {
          const [x, y, z, bearing, pitch] = beforeOverview.pose
          go(x, y, z, bearing, pitch)
          if (beforeOverview.place) visit(beforeOverview.place, true, false)
        }
        beforeOverview = undefined
      }
    }
    save()
    return
  }
  if (id === 'active' && tour !== 'rewind') {
    if(atlasEdition(world.id))showClock()
    else change('three-islands')
    return
  }
  if (id === 'active') id = 'clock'
  if (menu === id) {
    dismiss(true)
    return
  }
  if (id==='city-guide' && world.district) panelFor('city-guide',guideContent())
  if (id === 'clock') showClock()
  if (id === 'settings') showSettings()
  if (id === 'weather') atmosphere()
  if (id === 'about') panelFor('about', about)
  if (id === 'compass') go(e.x, e.y, e.z, 0)
  if (id === 'fit') {
    clearCard()
    if (regional(world.id)) go(...regionalPose(e.w,e.h,opt.plan),.72)
    else if (world.id === 'three-islands' && opt.plan) frameOverview(0.72)
    else go(...fitCamera(world, e.w, e.h, opt.plan), 0)
  }
  if (id === 'plus' || id === 'minus')
    go(e.x, e.y, clamp((fly?.to[2] ?? e.z) + (id === 'plus' ? 0.72 : -0.72), 10, maxZoom), e.b, 0, 0.32)
  if (id === 'close') {
    clearCard()
    save()
  }
}
document.addEventListener('click', (ev) => {
  const el = (ev.target as HTMLElement).closest('button')
  if (!el) return
  if (el.dataset.do) {
    if (tour) stop()
    interact(el.dataset.do)
  } else menuClick(el.id)
})
search.onfocus = () => {
  stop()
  find()
}
search.oninput = find
search.onkeydown = (ev) => {
  if (ev.key === 'Enter' || ev.key === 'ArrowDown') {
    ev.preventDefault()
    let row = panel.querySelector('button')
    if (ev.key === 'Enter') row?.click()
    else row?.focus()
  }
}
window.onkeydown = (ev) => {
  if (photo) {
    if (ev.key === 'Escape') photoMode(false)
    return
  }
  if (caveOpen && ev.key === 'Escape') {
    caveToggle(false)
    return
  }
  if (ev.key === 'Escape') {
    if (measure.active) {
      measure.toggle(false)
      return
    }
    if (tour) stop()
    else if (menu) {
      dismiss(true)
    } else {
      if (card.hidden) filterBy('all')
      clearCard()
      save()
    }
    return
  }
  if (ev.target === search) return
  let button = ev.target as HTMLButtonElement
  if (menu && ['ArrowDown', 'ArrowUp'].includes(ev.key)) {
    ev.preventDefault()
    let buttons = Array.from(panel.querySelectorAll('button'))
    buttons[clamp(buttons.indexOf(button) + (ev.key === 'ArrowUp' ? -1 : 1), 0, buttons.length - 1)]?.focus()
    return
  }
  if (ev.key === ' ' && button.tagName === 'BUTTON' && !tour) return
  if (ev.key === ' ') {
    ev.preventDefault()
    opt.pause = !opt.pause
  }
  if (ev.key === '/') {
    ev.preventDefault()
    search.focus()
    return
  }
  const key = (
    { '+': 'plus', '=': 'plus', '-': 'minus', n: 'compass', f: 'fit', m: 'plan' } as Record<string, string>
  )[ev.key]
  if (key) menuClick(key)
  if (ev.key.startsWith('Arrow')) {
    stop()
    ev.preventDefault()
    let x = +(ev.key === 'ArrowRight') - +(ev.key === 'ArrowLeft'),
      y = +(ev.key === 'ArrowDown') - +(ev.key === 'ArrowUp')
    go(e.x + x * e.span * 0.13, e.y + y * e.span * 0.13, e.z, e.b, e.pitch, 0.22)
  }
}
const fingers = new Map<number, P>()
let anchor: P = [0, 0],
  moved = false,
  prevTap = 0,
  prevPoint: P = [0, 0],
  lastMove = 0
function manual() {
  stop()
  fly = undefined
  velocity = [0, 0]
  if (follow) clearCard()
}
function scale(x: number, y: number, z: number, delta = 0) {
  let a = e.ground(x, y)
  e.z = clamp(z, 10, maxZoom)
  if (e.pitch > 46 && e.z < 17.1) e.pitch = 36
  e.b += delta
  e.pose()
  e.shiftGround(a, e.ground(x, y))
  e.pose()
}
map.onwheel = (ev) => {
  ev.preventDefault()
  manual()
  scale(ev.x, ev.y, e.z - clamp(ev.deltaY * (ev.ctrlKey ? 0.012 : 0.0036), -0.85, 0.85))
  writing = now + 0.25
}
map.oncontextmenu = (ev) => ev.preventDefault()
map.onpointerdown = (ev) => {
  map.setPointerCapture(ev.pointerId)
  manual()
  dismiss()
  anchor = [ev.x, ev.y]
  fingers.set(ev.pointerId, anchor)
  moved = fingers.size > 1
  lastMove = performance.now()
}
map.onpointermove = (ev) => {
  let old = fingers.get(ev.pointerId),
    p: P = [ev.x, ev.y]
  if (!old) {
    if (measure.active) {
      measure.cursor = e.ground(...p)
      return
    }
    ink.hover = ink.hit(...p)
    map.style.cursor = ink.hover ? 'pointer' : 'grab'
    return
  }
  fingers.set(ev.pointerId, p)
  if (dist(p, anchor) > 4) moved = true
  if (!moved) return
  if (fingers.size > 1) {
    let q = [...fingers.values()].find((x) => x !== p)!
    scale(
      (q[0] + p[0]) / 2,
      (q[1] + p[1]) / 2,
      e.z + Math.log2(dist(q, p) / Math.max(1, dist(q, old))),
      opt.orbit ? Math.atan2(p[1] - q[1], p[0] - q[0]) - Math.atan2(old[1] - q[1], old[0] - q[0]) : 0,
    )
  } else if (ev.buttons === 2 && opt.orbit) e.b += (ev.x - old[0]) * 0.007
  else {
    const [dx, dy] = e.shiftGround(e.ground(...old), e.ground(...p))
    const dt = Math.max(9, performance.now() - lastMove) / 1000
    velocity = [dx / dt, dy / dt]
    lastMove = performance.now()
  }
  e.pose()
}
// Use the same ground footprints as the city generator when a tap misses
// the projected building or its label. Keep the camera on the clicked block.
const lots = all
  .get('modern')!
  .filter((p) => p.kind === 'site' && p.model)
  .map((p) => ({ p, boxes: reserves([p], 'modern') }))
function inspectBlock(x: number, y: number) {
  const point = e.ground(x, y)
  const [u, v] = point
  const lot = lots
    .filter(({ boxes }) => boxes.some(([l, t, r, b]) => u >= l && u <= r && v >= t && v <= b))
    .sort((a, b) => dist(point, [a.p.x, a.p.y]) - dist(point, [b.p.x, b.p.y]))[0]
  if (lot) {
    visit(lot.p.id, true)
    return true
  }
  if (e.z >= 15) {
    let index = -1,
      best = Infinity
    for (const [i, { a, b, width }] of world.streets.names.entries()) {
      const dx = b[0] - a[0],
        dy = b[1] - a[1]
      const f = clamp(((u - a[0]) * dx + (v - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1)
      const distance = Math.hypot(u - a[0] - f * dx, v - a[1] - f * dy)
      if (distance <= width / 2 && distance < best) {
        index = i
        best = distance
      }
    }
    if (index >= 0) {
      openStreet(index, true)
      return true
    }
  }
  if (!world.coast.some((poly) => inside(point, poly))) return false
  const name = districtAt('modern', u, v, world.coast)
  const district =
    world.sites.find((p) => p.name === name) ??
    world.sites
      .filter((p) => p.kind === 'district')
      .sort((a, b) => dist(point, [a.x, a.y]) - dist(point, [b.x, b.y]))[0]
  if (!district) return false
  visit(district.id, true)
  return true
}
map.onpointerup = (ev) => {
  fingers.delete(ev.pointerId)
  if (moved || fingers.size) {
    if (performance.now() - lastMove > 90) velocity = [0, 0]
    writing = now + 0.65
    return
  }
  if (next) return
  if (measure.active) {
    measure.click(e, ev.x, ev.y)
    return
  }
  if (photo || caveOpen) return
  let id = ink.hit(ev.x, ev.y)
  if (performance.now() - prevTap < 320 && dist([ev.x, ev.y], prevPoint) < 28) {
    scale(ev.x, ev.y, e.z + 1)
    prevTap = 0
    save()
    return
  }
  prevTap = performance.now()
  prevPoint = [ev.x, ev.y]
  if (id === 'incident') logPanel()
  else if (id.startsWith('home:')) character(+id.slice(5))
  else if (id === 'patrol') start('patrol')
  else if (id.startsWith('move:')) ride(id.slice(5))
  else if (id) visit(id)
  else if (world.id !== 'modern' || !inspectBlock(ev.x, ev.y)) {
    clearCard()
    save()
  }
}
map.onpointercancel = (ev) => fingers.delete(ev.pointerId)
window.onresize = () => {
  e.resize()
  ink.resize()
  if (opt.plan && atlasEdition(world.id) && !selected) frameOverview()
  if (photo) guide()
}
window.onpopstate = () => {
  if (tour) {
    if (beforeTour) Object.assign(opt, beforeTour)
    $('case').hidden = true
    document.body.classList.remove('showcase')
    for (const w of warmed.values()) w.dispose()
    warmed.clear()
    tour = ''
    pointer.hidden = true
    $('tour').innerHTML = icon('play') + ' Play tour'
    opt.pause = wasPaused
  }
  pending = undefined
  after = ''
  restore()
}
let histTime = 0,
  areaName = '',
  active = '',
  perfTime = 0,
  count = 0
function draw(dt: number) {
  now += dt
  if (city && !cityHidden && !opt.pause) {
    city.tick(dt)
    if (now - lastCitySave >= 15) {
      city.save(Date.now())
      showStorageStatus()
      lastCitySave = now
    }
  }
  if (tour) {
    if (!opt.pause) play += dt
    t = play
    direct()
  } else if (!opt.pause) t += dt
  if (fly?.walking && opt.pause) fly.start += dt
  if (fly) {
    const u = (now - fly.start) / fly.duration,
      k = ease(u),
      f = fly
    frame(f.at(k))
    if (u >= 1) {
      fly = undefined
      save()
    }
  } else if (!fingers.size && !tour && opt.motion) {
    e.x += velocity[0] * dt
    e.y += velocity[1] * dt
    velocity = velocity.map((n) => n * Math.exp(-9 * dt)) as P
  }
  if (writing && now >= writing) {
    save()
    writing = 0
  }
  if (watch && t - watchStart > 16) watch = ''
  let alpha = 1
  if (next) {
    transition += (rate * dt) / (opt.motion || tour ? 2.3 : 0.24)
    if (tour === 'worlds') transition = (play % 6) / 1.92
    if (tour === 'rewind') transition = (play - (next.id === 'bridges' ? 15.8 : 28.8)) / 2.3
    U.phase.value = transition
    if (!still.hidden) {
      still.style.opacity = String(clamp(1 - transition))
      U.phase.value = 1
    }
    alpha = 1 - ease(transition / 0.14) + ease((transition - 0.84) / 0.16)
    if (transition >= 0.999999) finish()
  }
  e.cameraCompaction = next ? mix(+e.compact, +(next.id === 'modern'), ease(transition)) : +e.compact
  climate((next ?? world).id, false, dt)
  U.urban.value = mix(
    wild(world.id) || world.id === 'asylum' ? 0 : 1,
    next && (wild(next.id) || next.id === 'asylum') ? 0 : 1,
    next ? ease(transition) : 0,
  )
  U.t.value = t
  U.secret.value = +opt.hidden
  // Run the little construction wave on zoom, even when traffic is paused.
  // With reduced motion the same settled skyline is shown immediately.
  if(world.district&&!opt.motion)U.hist.value.fill(e.z)
  histTime += dt
  while (histTime >= 0.009) {
    U.hist.value.copyWithin(1, 0)
    U.hist.value[0] = e.z
    histTime -= 0.009
  }
  U.riseZoom.value=opt.motion ? (e.z*2+U.hist.value[6]+U.hist.value[15]+U.hist.value[24]+U.hist.value[31])/6 : e.z
  tickNight(dt)
  if (city && Math.floor(city.elapsed) !== lastDispatchSecond) {
    recordBankCalls(city)
    recordClueCalls(city)
    latestBankCall = city.events.filter((record) => record.site === 'bank').at(-1)
    lastDispatchSecond = Math.floor(city.elapsed)
  }
  for (const w of next ? [world, next] : [world]) {
    w.clueReports = opt.incidents && city && atlasEdition(w.id) ? city.events : undefined
    w.bankCall = opt.incidents && atlasEdition(w.id) ? latestBankCall : undefined
    const clock = city?.elapsed ?? t
    const rescue = w.bankCall && incidentStage(w.bankCall, clock) === 'rescue'
    w.sighting = opt.incidents && opt.motion && !tour && !opt.plan && !photo && !rescue &&
      atlasEdition(w.id) && U.day.value < .58 ? patrolSighting(clock, city?.seed ?? 0) : undefined
    w.update(t, e.z, watch, t - watchStart, opt.transit, e.x, e.y, city?.elapsed ?? t)
  }
  if (follow) {
    let m = world.moving.find((p) => p.id === follow)
    if (m) {
      // Fast responders cover several street blocks per frame. Track their
      // position more closely than rail traffic on a narrow phone viewport.
      const k = opt.motion ? 1 - Math.exp(-(vehicle(follow) ? 23 : 5) * dt) : 1
      const high = follow === 'batwing'
      const vessel = world.id === 'three-islands' && layout.boats.find(b => b.id === follow)
      const offset = phone() ? 2.96 : -.68
      e.x = mix(e.x, m.x + (vessel ? Math.sin(vessel.bearing) * offset : 0), k)
      e.y = mix(e.y, m.y + (vessel ? Math.cos(vessel.bearing) * offset : phone() ? 6 : -3) - (high ? m.h * .84 : 0), k)
      e.z = mix(e.z, high ? 15.58 : vessel ? (phone() ? 18.23 : 18.7) : 16.56, opt.motion ? 1 - Math.exp(-5 * dt) : 1)
      if (regional(world.id)) {
        e.b=mix(e.b,-.24,k)
        e.pitch=mix(e.pitch,28,k)
      }
      if (vessel) {
        const turn = vessel.bearing - e.b
        e.b += Math.atan2(Math.sin(turn), Math.cos(turn)) * k
        e.pitch = mix(e.pitch, vessel.pitch, k)
      }
      if (vehicle(follow)) {
        e.b = mix(e.b, 0, k)
        e.pitch = mix(e.pitch, 0, k)
      }
    }
  }
  if (world.id === 'three-islands' && !next && !tour) {
    e.x = clamp(e.x, islandBounds[0] - 3, islandBounds[2] + 3)
    e.y = clamp(e.y, islandBounds[1] - 12, islandBounds[3] + 3)
  }
  e.x = clamp(e.x, -116, 1050)
  e.y = clamp(e.y, -80, 1250)
  e.plan = mix(e.plan, +opt.plan, opt.motion ? Math.min(1, dt * 10) : 1)
  if (Math.abs(e.plan - +opt.plan) < 0.0001) e.plan = +opt.plan
  $('plan').setAttribute('aria-pressed', String(opt.plan))
  const lot=world.district && addressOf.get(selected)
  if(lot) {
    const w=Math.max(4.5,lot.footprint[0]*.51)
    U.lens.value.set(Math.sin(e.b),Math.cos(e.b),w,Math.min(95,Math.max(22,lot.height*2.3+lot.footprint[1])))
  } else U.lens.value.set(0,0,0,0)
  e.pose()
  for (const active of next ? [world, next] : [world]) {
    active.map.soften(e.z > 15.1)
    active.fabric?.update(active.map, e)
  }
  const road = world.streets.names[streetIndex]
  U.streetWidth.value = road?.width ?? 0
  if (road) U.selectedStreet.value.set(...road.a, ...road.b)
  ink.streetIndex = streetIndex
  e.blur = opt.blur && !opt.plan && e.streetBlend < .15
  waterfall(dt)
  e.draw()
  patrol.draw(
    e,
    world,
    t,
    !world.incident &&
      (!atlasEdition(world.id) || tour === 'patrol') &&
      !photo &&
      !caveOpen &&
      opt.incidents &&
      !opt.plan &&
      !measure.active &&
      !selected &&
      streetIndex < 0 &&
      !watch &&
      !follow &&
      !next &&
      (!reduced || !opt.pause),
    tour,
    alpha,
  )
  const live = world.incident
  if (live) patrol.onScene(e, live)
  if (world.sighting && !next) patrol.glimpse(e, world.sighting, regional(world.id))
  if (city && world.bankCall && !next && !opt.plan && opt.motion && !photo &&
      incidentStage(world.bankCall, city.elapsed) === 'rescue')
    patrol.bankRescue(e, bankFront(regional(world.id)), city.elapsed - world.bankCall.startsAt - 30)
  const activePair = live ?? patrolTime(t).scene
  const idle =
    world.id === 'modern' && opt.incidents && !next && !tour && !measure.active && !opt.plan
      ? patrol.idle(
          e,
          world,
          opt.motion && !reduced ? t : 0,
          live
            ? live.time < 25
              ? [live.thief, live.hero]
              : [live.hero]
            : patrol.bounds
              ? [activePair.thief, activePair.hero]
              : [],
        )
      : []
  ink.stage = patrol.bounds
  ink.trace = measure.trace(e)
  $('clock').hidden = tour !== 'rewind'
  $('city-guide').hidden=!world.district||!!tour||!!next||photo
  $('active').title = atlasEdition(world.id)?'Choose edition':'Return to Three Islands'
  $('patrol').hidden = !!tour || wild(world.id) || old(world.id) || !opt.incidents
  bar.hidden = photo || caveOpen || world.id !== 'modern' || !!next || !!tour || !!menu || measure.active
  const filtering =
    !photo && !caveOpen && source !== 'all' && world.id === 'modern' && !tour && !next && !measure.active
  const inkWorld = next && transition > 0.5 ? next : world
  e.compact = inkWorld.id === 'modern'
  ink.draw(
    inkWorld,
    t,
    dt,
    filtering || caveOpen || (regional(world.id)&&follow) || (world.id === 'three-islands' && follow && layout.boats.some(b => b.id === follow))
      ? { ...opt, labels: false } : opt,
    alpha,
    selected,
    watch,
  )
  e.compact = world.id === 'modern'
  const callStatus = city && opt.incidents ? scannerStatus(world.bankCall, city.elapsed) : undefined
  const soundTime = city?.elapsed ?? t
  const soundStage = world.bankCall ? incidentStage(world.bankCall, soundTime) : undefined
  const activeSound = soundStage === 'dispatch' || soundStage === 'rescue' || soundStage === 'cleanup'
  const soundBank = activeSound ? bankFront(regional(world.id)) : undefined
  const approach = soundBank && world.bankCall ? 1 - ease((soundTime - world.bankCall.startsAt - 15) / 14) : 0
  audio.update({
    t: soundTime, x: e.x, y: e.y, z: e.z, bearing: e.b, weather: air,
    regional: regional(world.id), paused: opt.pause || !atlasEdition(world.id) || !!next, night: U.day.value < .5,
    moving: world.moving,
    siren: soundBank ? {x: soundBank.x - approach * 33, y: soundBank.y + approach * 8} : live,
    flight: world.sighting?.kind === 'flyover' || world.sighting?.kind === 'pursuit'
      ? { x: regional(world.id) ? 466 : 492, y: regional(world.id) ? 532 : 618 } : undefined,
    dispatch: !!callStatus,
  })
  const scanner = $('gcpd-scanner')
  scanner.hidden = !scannerEnabled || !atlasEdition(world.id) || !!tour || !!next || !!menu || photo
  if (!scanner.hidden) {
    const status = $('scanner-status')
    const label = callStatus ?? 'No active calls'
    if (status.textContent !== label) status.textContent = label
    $<HTMLButtonElement>('scanner-locate').disabled = !callStatus
    $('scanner-return').hidden = scannerReturn?.id !== world.id
  }
  if (world.sighting?.kind === 'signal' && !next) ink.dispatchSignal(world, bankFront(regional(world.id)))
  if (callStatus && world.bankCall && city && !opt.plan && !next && !photo && U.day.value < .66) {
    const stage = incidentStage(world.bankCall, city.elapsed)
    if (stage === 'dispatch' || stage === 'rescue')
      ink.dispatchSignal(world, bankFront(regional(world.id)))
  }
  ink.hits.unshift(...idle)
  ink.avoid.push(...idle)
  if (live) {
    for (const m of world.moving)
      if (vehicle(m.id)) {
        const [x, y] = e.project(m.x, m.y, m.h)
        ink.hits.unshift({
          x,
          y,
          w: Math.max(44, (e.h * (m.id === 'batwing' ? 11 : 2.5)) / e.span),
          h: Math.max(44, (e.h * (m.id === 'batwing' ? 9 : 2)) / e.span),
          id: 'move:' + m.id,
        })
      }
  }
  if (filtering) spotlight()
  measure.update(e, ink, tour)
  const v = (next ?? world).id,
    name = view(v)[1]
  if (name !== active) {
    active = name
    $('active').textContent = name
  }
  $('compass').style.transform = 'rotate(' + e.b + 'rad)'
  let area = 'Gotham City'
  if (e.z > 14) {
    const dry =
      world.coast.some((poly) => inside([e.x, e.y], poly)) ||
      (world.id === 'city' && e.x >= 696 && e.x <= 762 && e.y >= 298 && e.y <= 390)
    const land=regional(world.id)?lands.find(k=>inside([e.x,e.y],coasts[k])):undefined
    const region = regional(world.id)?land?(land==='bristol'&&e.y>492&&e.y<792?'Burnside':districtNames[land]):undefined:
      !wild(world.id) && world.id !== 'asylum' && dry
        ? districtAt(world.id, e.x, e.y, world.coast)
        : undefined
    if (region) area = region
    else if (!dry) area = 'Gotham Harbor'
    let d = region ? 12 : 48
    for (let p of world.sites) {
      let dd = dist([p.x, p.y], [e.x, e.y])
      if (dd < d && p.kind === 'site') {
        d = dd
        area = p.area
      }
    }
  }
  if (area !== areaName) {
    areaName = area
    search.placeholder = 'Search ' + area
  }
  if (!capture && !tour) {
    count++
    perfTime += dt
    if (perfTime > 3) {
      if (count / perfTime < 32 && e.gl.getPixelRatio() > 1) e.resize(1)
      count = perfTime = 0
    }
  }
}
function loop(stamp: number) {
  if (!document.hidden) draw(last ? Math.min(0.12, (stamp - last) / 1000) : 0.016)
  last = stamp
  requestAnimationFrame(loop)
}
restore()
if (params.has('tour'))
  start(params.get('tour') === 'worlds' ? 'worlds' : params.get('tour') === 'patrol' ? 'patrol' : 'rewind')
Object.assign(window, {
  atlas: {
    project: (x: number, y: number, h = 0) => e.project(x, y, h),
    ground: (x: number, y: number) => e.ground(x, y),
    distance: (a: P, b: P) => metresBetween(a, b, e.compact),
    step: (n: number) => {
      if (capture) draw(n / 30 - (tour ? play : t))
    },
    portrait: (id: number) => {
      if (capture) patrol.portrait(e, id)
    },
    start,
    change,
    visit,
    options: opt,
    state: () => ({
      id: world.id,
      next: next?.id,
      t,
      play,
      tour,
      selected,
      follow,
      watch,
      sky,
      air,
      camera: state(),
      flying: !!fly,
      street: world.streets.names[streetIndex]?.name,
      hits: ink.hits,
      moving: world.moving,
      population: world.population,
      plan: e.plan,
      scale: $('distance').textContent,
      measure: measure.points,
      incident: world.incident,
      nightLog: night.log,
      cityTime: city?.elapsed ?? t,
      soundscape: { state: audio.state, sources: audio.sources, lounge: audio.loungeReady },
      episode: patrol.action,
      stage: patrol.bounds,
      geometries: e.gl.info.memory.geometries,
      triangles: e.sceneTriangles,
      constructionZoom: U.riseZoom.value,
      buildings: world.district?.buildings ?? (world.id==='three-islands'?layout.buildings.length + layout.waterfront.length + blocks.length:world.fabric?.parcels.length ?? 0),
      blocks: world.fabric?.blocks ?? 0,
      streets: world.streets.strokes.length,
      tiles: world.fabric?.tiles.size ?? 0,
      labels: ink.avoid,
      ruler: ink.trace?.badge,
    }),
  },
})
draw(0)
if (!capture) requestAnimationFrame(loop)
