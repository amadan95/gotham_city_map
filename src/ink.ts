import { lightning } from './weather-life.ts'
import { addressOf } from './gotham-sites.ts'
import { greaterLabels } from './gotham-labels.ts'
import {threeIslandsLayout as layout} from './three-islands-layout.ts'
import {islandRun} from './transit.ts'
import { Engine, U, ease, clamp, cos, sin, pi, tau, type P } from './clay.ts'
import { railHeights, trainSchedule, railService } from './transit.ts'
import { wild } from './data.ts'
import { World } from './world.ts'
import { sculpt } from './scale.ts'
import type { RulerTrace } from './geography.ts'
export type Options = {
  plan: boolean
  labels: boolean
  transit: boolean
  incidents: boolean
  blur: boolean
  motion: boolean
  pause: boolean
  orbit: boolean
  hidden: boolean
}
type Hit = { x: number; y: number; w: number; h: number; id: string }
export class Ink {
  e: Engine
  g = document.querySelector<HTMLCanvasElement>('#ink')!.getContext('2d')!
  stage?: Hit
  trace?: RulerTrace
  hits: Hit[] = []
  avoid: Hit[] = []
  fade = new Map<string, number>()
  hover = ''
  streetIndex = -1
  alpha = 1
  constructor(e: Engine) {
    this.e = e
    this.resize()
  }
  resize() {
    const cv = this.g.canvas,
      w = innerWidth,
      h = innerHeight,
      s = Math.min(2, devicePixelRatio)
    cv.width = w * s
    cv.height = h * s
    cv.style.width = w + 'px'
    cv.style.height = h + 'px'
    this.g.scale(s, s)
  }
  streetNames(world: World, dt: number, alpha: number, plan: boolean, day: boolean) {
    const { e, g } = this
    const z = e.z + (plan ? 0.59 : 0)
    if (z < 15.1 || !world.streets?.names.length) return
    const range = e.span * Math.hypot(1, e.w / e.h)
    const options: {
      name: string
      key: string
      x: number
      y: number
      a: number
      w: number
      h: number
      p: number
      major: boolean
    }[] = []
    g.save()
    for (const [i, { name, a, b, major }] of world.streets.names.entries()) {
      if (!major && z < 16.37) continue
      if (
        Math.max(a[0], b[0]) < e.x - range ||
        Math.min(a[0], b[0]) > e.x + range ||
        Math.max(a[1], b[1]) < e.y - range ||
        Math.min(a[1], b[1]) > e.y + range
      )
        continue
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        len = Math.hypot(dx, dy)
      const t = clamp(((e.x - a[0]) * dx + (e.y - a[1]) * dy) / (len * len))
      const step = 3.75 * 2 ** clamp(19 - Math.floor(e.z), 0, 3)
      const s = Math.round((t * len) / step)
      const size = major ? (e.w < 600 ? 11 : 12.5) : e.w < 600 ? 10 : 11.5
      g.font = '500 ' + size + 'px Fredoka'
      const text = g.measureText(name).width + 13
      for (const j of [s, s - 1, s + 1, s - 2, s + 2]) {
        if (j < 0 || j > Math.ceil(len / step)) continue
        const f = clamp((j * step) / len, 0.1, 0.9)
        const x = a[0] + dx * f,
          y = a[1] + dy * f
        const [cx, cy] = e.project(x, y, 0.08)
        if (cx < 15 || cx > e.w - 15 || cy < 55 || cy > e.h - 37) continue
        const [fx, fy] = e.project(x + dx / len, y + dy / len, 0.08)
        const unit = Math.hypot(fx - cx, fy - cy)
        if (unit * len * Math.min(f, 1 - f) * 2 < text + 5) continue
        let ang = Math.atan2(fy - cy, fx - cx)
        if (ang > pi * 0.5) ang -= pi
        if (ang < -pi * 0.5) ang += pi
        const u = Math.abs(cos(ang)),
          v = Math.abs(sin(ang))
        const w = text * u + 16 * v,
          h = text * v + 16 * u,
          key = 'street:' + i + ':' + j
        const priority =
          (i === this.streetIndex ? -2 : major ? 0 : 1.3) +
          Math.hypot(cx / e.w - 0.5, cy / e.h - 0.52) +
          v * 0.1 -
          (this.fade.has(key) ? 0.24 : 0)
        options.push({ name, key, x: cx, y: cy, a: ang, w, h, p: priority, major })
      }
    }
    const landmarks = plan
      ? []
      : world.sites
          .filter((p) => p.model && Math.hypot(p.x - e.x, p.y - e.y) < range + p.h)
          .map((p) => {
            const [x, top] = e.project(p.x, p.y, p.h)
            const [, bottom] = e.project(p.x, p.y, 0)
            const radius = (e.h / e.span) * (p.id === 'wonder' ? 6 : p.id === 'clock' ? 2.9 : 5.44)
            return { x, top: top - radius * 0.33, bottom: bottom + radius * 0.66, radius }
          })
    const picked = new Set<string>(),
      active = new Set<string>(),
      centers: P[] = []
    for (const { name, key, x, y, a, w, h, major } of options.sort((a, b) => a.p - b.p)) {
      if (picked.has(name) || !this.free(x, y, w, h, 14) || this.trace?.crosses(x, y, w, h)) continue
      if (
        landmarks.some(
          (p) => Math.abs(x - p.x) < p.radius + w * 0.5 && y + h * 0.5 > p.top && y - h * 0.5 < p.bottom,
        )
      )
        continue
      if (centers.some(([u, v]) => Math.hypot(u - x, v - y) < (e.w < 600 ? 119 : 176))) continue
      if (!plan && world.fabric) {
        let hidden = false
        for (const t of [0, -0.38, 0.38]) {
          const ground = e.ground(x + cos(a) * Math.hypot(w, h) * t, y + sin(a) * Math.hypot(w, h) * t)
          if (world.fabric.obscured(e, ...ground)) {
            hidden = true
            break
          }
        }
        if (hidden) continue
      }
      picked.add(name)
      active.add(key)
      centers.push([x, y])
      this.avoid.push({ x, y, w, h, id: key })
      const f = clamp((this.fade.get(key) ?? 0) + dt / 0.18)
      this.fade.set(key, f)
      g.save()
      g.translate(x, y)
      g.rotate(a)
      g.globalAlpha = alpha * f * (major ? 0.89 : 0.75) * ease((z - (major ? 15.1 : 16.37)) / 0.38)
      g.font = '500 ' + (major ? (e.w < 600 ? 11 : 12.5) : e.w < 600 ? 10 : 11.5) + 'px Fredoka'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.lineJoin = 'round'
      g.lineWidth = 3.1
      g.strokeStyle = day ? '#ffefd9da' : '#242038d9'
      g.fillStyle = day ? '#734933' : '#ffe7c3'
      g.strokeText(name, 0, 0)
      g.fillText(name, 0, 0)
      g.restore()
      if (picked.size >= (e.w < 600 ? 4 : 10)) break
    }
    for (const key of this.fade.keys())
      if (key.startsWith('street:') && !active.has(key)) this.fade.delete(key)
    g.restore()
  }
  hit(x: number, y: number) {
    return this.hits.find((r) => Math.abs(r.x - x) < r.w / 2 && Math.abs(r.y - y) < r.h / 2)?.id || ''
  }
  free(x: number, y: number, w: number, h: number, pad = 4) {
    return (
      x > w / 2 &&
      x < this.e.w - w / 2 &&
      y > h / 2 &&
      y < this.e.h - h / 2 &&
      !this.avoid.some(
        (a) => Math.abs(a.x - x) < (a.w + w) / 2 + pad && Math.abs(a.y - y) < (a.h + h) / 2 + pad,
      )
    )
  }
  text(str: string, x: number, y: number, size: number, fill: string, wide = false) {
    const g = this.g
    g.font = '600 ' + size + 'px Fredoka'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.lineJoin = 'round'
    g.letterSpacing = wide ? '1.75px' : '0px'
    g.lineWidth = 3.8
    g.strokeStyle = U.day.value > 0.55 ? '#fff1daef' : '#11172de8'
    g.strokeText(str, x, y)
    g.fillStyle = fill
    g.fillText(str, x, y)
    g.letterSpacing = '0px'
  }
  beam(p: P, q: P, r: number, tint: string) {
    if (p[0] < -36 || p[0] > this.e.w + 36 || p[1] < -36 || p[1] > this.e.h + 36) return
    const length = Math.hypot(p[0] - q[0], p[1] - q[1])
    if (length < 1) return
    const k = Math.min(1, (this.e.h * 1.36) / length)
    q = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]
    r = clamp(length * k * 0.095, r * 0.33, r * 3.1)
    let g = this.g,
      a = Math.atan2(q[1] - p[1], q[0] - p[0]),
      grad = g.createLinearGradient(...p, ...q)
    grad.addColorStop(0, tint + 'c0')
    grad.addColorStop(1, tint + '00')
    g.fillStyle = grad
    g.beginPath()
    g.moveTo(...p)
    g.lineTo(q[0] - r * sin(a), q[1] + r * cos(a))
    g.lineTo(q[0] + r * sin(a), q[1] - r * cos(a))
    g.fill()
    let glow = g.createRadialGradient(...p, 0, ...p, 14)
    glow.addColorStop(0, '#fffce4')
    glow.addColorStop(1, tint + '00')
    g.fillStyle = glow
    g.fillRect(p[0] - 14, p[1] - 14, 28, 28)
  }
  dispatchSignal(world: World, target: { x: number; y: number }) {
    const regional = world.id === 'greater-gotham'
    const building = regional ? addressOf.get('gcpd') : undefined
    const [x, y] = building?.center ?? layout.anchors.signal
    const roof = building ? building.floor + building.height : 3.88
    const a = Math.atan2(target.y - y, target.x - x)
    const length = regional ? 112 : 30
    this.g.save()
    this.g.globalAlpha = .78
    this.beam(this.e.project(x, y, roof), this.e.project(x + length * cos(a), y + length * sin(a), roof + length * .62),
      regional ? 26 : 16, '#ffe7b3')
    this.g.restore()
  }
  draw(world: World, t: number, dt: number, opt: Options, alpha: number, selected: string, watch: string) {
    const e = this.e,
      g = this.g,
      w = e.w,
      h = e.h,
      z = e.z,
      v = world.id,
      day = U.day.value > 0.55
    g.clearRect(0, 0, w, h)
    this.hits = []
    this.avoid = []
    if (this.stage) {
      this.avoid.push(this.stage)
      this.hits.push(this.stage)
    }
    for (let el of document.querySelectorAll(
      'header,footer,aside,article:not([hidden]),#scale:not([hidden]),#measure:not([hidden]),#credit',
    )) {
      let { x, y, width, height } = el.getBoundingClientRect()
      this.avoid.push({ x: x + width / 2, y: y + height / 2, w: width, h: height, id: '' })
    }
    const wet = U.rain.value,
      snow = U.snow.value
    if (wet + snow > 0.01) {
      g.fillStyle = '#fffc'
      g.strokeStyle = '#cee3ff'
      g.lineWidth = 1
      for (let i = 0; i < Math.min(1250, (w * h) / 980); i++) {
        let x = (i * 392.21 + t * (snow > wet ? 15 : 71) + sin(i * 128) * 200 + w) % w,
          y = (i * 742.13 + t * (snow > wet ? 42 : 518) + sin(i) * 190 + h) % h
        if (snow > wet) {
          g.globalAlpha = 0.64 * snow
          g.beginPath()
          g.arc(x + 7 * sin(t + i), y, 0.8 + (i % 4) * 0.36, 0, tau)
          g.fill()
        } else {
          g.globalAlpha = 0.36 * wet
          g.beginPath()
          g.moveTo(x, y)
          g.lineTo(x + 2, y + 9)
          g.stroke()
        }
      }
    }
    const flash = lightning(t, U.rain.value, opt.motion && !opt.pause) * U.grandHarbor.value
    if (flash > .005) {
      g.globalAlpha = flash
      g.fillStyle = '#cadbff'
      g.fillRect(0, 0, w, h)
    }
    g.globalAlpha = alpha
    if (v==='greater-gotham') {
      this.trace?.reserve(this)
      greaterLabels(this,world,opt,alpha,selected)
      if (opt.labels && alpha>.01 && e.streetBlend<.05 && (opt.plan||e.pitch<19))
        this.streetNames(world,dt,alpha,opt.plan,day)
      return
    }
    const atDoor = v === 'three-islands' && e.streetBlend > .05
    if (v === 'three-islands' && !atDoor) {
      const [x, y] = layout.anchors.signal
      const a = t * 0.39
      this.beam(
        e.project(x + 0.29 * cos(a), y + 0.29 * sin(a), 3.88),
        e.project(x + 11 * cos(a), y + 11 * sin(a), 10),
        15,
        '#ffe6a3',
      )
      if (selected === layout.walk.id) {
        g.save()
        g.beginPath()
        for (const point of layout.walk.points) g.lineTo(...e.project(...point))
        g.strokeStyle = '#382c27'
        g.lineWidth = 7
        g.stroke()
        g.lineWidth = 4
        g.strokeStyle = '#ffce68'
        g.stroke()
        g.restore()
      }
    }
    for (let p of world.sites) {
      if(v==='three-islands')continue
      if (['gcpd', 'wonder', 'intensive'].includes(p.id)) {
        let a = t * 0.39,
          x = p.x + (p.id === 'gcpd' ? 5 * sculpt : 0),
          y = p.y - 3 * sculpt,
          ht = (p.id === 'gcpd' ? 37 : p.id === 'wonder' ? 132 : 42) * sculpt
        this.beam(
          e.project(x + 3.5 * sculpt * cos(a), y + 3.5 * sculpt * sin(a), ht),
          e.project(x + 76 * cos(a), y + 76 * sin(a), ht + 40),
          30,
          '#ffe6a3',
        )
      }
      if (watch === 'stage' && p.id === 'stage')
        for (let i of [-1, 1])
          this.beam(
            e.project(p.x + i * 5 * sculpt, p.y, 3 * sculpt),
            e.project(p.x + i * 23 * sculpt * sin(t * 2), p.y + 18 * sculpt, 47 * sculpt),
            25,
            '#fdbe79',
          )
    }
    for (let p of world.moving) {
      if (atDoor) continue
      const [x, y] = e.project(p.x, p.y, p.h)
      if (p.id === 'airship')
        this.beam([x, y + 15], e.project(p.x + 112 * sin(t), p.y + 113, 11), 46, '#ffdc94')
      if (opt.transit || /ferry|tug|airship|launch|barge|pilot/.test(p.id))
        this.hits.push({ x, y, w: Math.max(44, ((v === 'three-islands' ? 3 : 7) * e.h) / e.span), h: 44, id: 'move:' + p.id })
    }
    if (opt.transit && (v === 'three-islands' ? opt.plan : z < 15.4 || opt.plan)) {
      g.save()
      g.lineCap = 'round'
      g.lineJoin = 'round'
      for (const [i, r] of world.rails.entries()) {
        const height = v === 'three-islands' ? layout.rail.elevation : railHeights[i]
        const line = ['#ff9d4c', '#4ddab7', '#8ccaff'][i]
        g.globalAlpha = alpha * (opt.plan ? 0.91 : 0.84 * ease((15.3 - z) / 1.31))
        g.beginPath()
        for (const p of r.pts) {
          let q = e.project(p[0], p[1], height + 0.15)
          g.lineTo(q[0], q[1])
        }
        g.lineWidth = 4.6
        g.strokeStyle = '#18263897'
        g.stroke()
        g.lineWidth = 2.35
        g.strokeStyle = line
        g.stroke()
        for (const stop of v === 'three-islands' ? [{ from: 0 }] : trainSchedule(r, i)) {
          const pt = r.get(stop.from),
            [x, y] = e.project(pt[0], pt[1], height + 0.15)
          g.beginPath()
          g.arc(x, y, 3.14, 0, tau)
          g.fillStyle = '#fff7de'
          g.fill()
          g.lineWidth = 1.5
          g.stroke()
        }
        // Keep the one-way running direction and the lead cars legible at fit.
        for (const car of v === 'three-islands' ? [islandRun(r, t)] : railService(r, i, t)) {
          const [x, y] = r.get(car.d),
            [u, v] = r.get(car.d + 8)
          const p = e.project(x, y, height + 0.4),
            q = e.project(u, v, height + 0.4)
          g.save()
          g.translate(...p)
          g.rotate(Math.atan2(q[1] - p[1], q[0] - p[0]))
          g.beginPath()
          g.roundRect(-8, -3, 15, 6, 2.4)
          g.fillStyle = line
          g.fill()
          g.lineWidth = 1.36
          g.strokeStyle = '#202539'
          g.stroke()
          g.beginPath()
          g.moveTo(0.4, -2)
          g.lineTo(4.44, 0)
          g.lineTo(0.4, 2)
          g.lineWidth = 1.53
          g.strokeStyle = '#fffdec'
          g.stroke()
          g.restore()
        }
      }
      g.restore()
    }
    this.trace?.reserve(this)
    const overview = v === 'three-islands' && opt.plan
    const priorities = [
      ...(v==='three-islands'?['wayne','arkham','monarch','station','church','hall']:[]),
      'wayne',
      'wonder',
      'glass',
      'panessa',
      'stadium',
      'arkham',
      'park',
      'monarch',
      'copper',
      'jade',
      'gcpd',
      'hall',
      'span',
      'landing',
      'mile',
      'bowery',
      'old',
      'harbor',
      'glass',
      'clinic',
      'alley',
      'works',
      'yards',
      'clock',
      'ace',
    ]
    if (z < 12.6 || opt.plan)
      priorities.unshift(
        ...(v === 'knight'
          ? ['bleake', 'miagani', 'founders', 'ace']
          : v === 'city'
            ? ['wonder', 'museum', 'mill', 'mile']
            : v === 'asylum'
              ? ['intensive', 'medical', 'prison', 'gate']
              : ['uptown', 'bowery', 'old', 'harbor', 'yards', 'gcpd']),
      )
    const rank = (id: string) =>
      id === selected ? -1 : priorities.includes(id) ? priorities.indexOf(id) : 30
    for (let p of [...world.sites].sort((a, b) => rank(a.id) - rank(b.id))) {
      if (atDoor || (v === 'three-islands' && !overview && z > 17 && Math.hypot(p.x - e.x, p.y - e.y) > 2.1 * e.span)) continue
      if (v === 'three-islands' && p.kind === 'route' && layout.boats.some(boat => boat.id === p.id)) continue
      const district = p.kind === 'district',
        water = p.kind === 'water',
        route = p.kind === 'route'
      let [x, y] = e.project(p.x, p.y, p.h * 0.3)
      if (!district && !water && !route) {
        let crown = e.project(p.x, p.y, p.h * 0.84)[1],
          foot = e.project(p.x, p.y)[1]
        this.hits.push({
          x,
          y: (crown + foot) / 2,
          w: Math.max(44, (4.25 * e.h) / e.span),
          h: Math.max(44, foot - crown),
          id: p.id,
        })
      }
      if (overview && opt.labels && (layout.buildings.some(site => site.id === p.id) || layout.waterfront.some(s => s.id === p.id))) {
        g.save()
        g.globalAlpha = alpha
        g.beginPath()
        g.arc(x, y, w < 600 ? 1.7 : 3, 0, Math.PI * 2)
        g.fillStyle = '#ffcd78'
        g.fill()
        g.lineWidth = 1.2
        g.strokeStyle = '#382919'
        g.stroke()
        g.restore()
      }
      if(!overview&&v==='three-islands'&&z<17&&p.id!==selected&&!['wayne','monarch','hall','church','park','station','arkham','gcpd'].includes(p.id))continue
      if (!opt.labels || alpha === 0 || (route && !opt.transit)) continue
      let text = district || water ? p.name.toUpperCase() : route ? p.name[0] : p.name
      let size = route ? 12 : district ? (w < 600 ? 11.5 : 13.5) : w < 600 ? (z < 12.5 ? 11.5 : 13) : 14
      if (overview) size = w < 600 ? 10 : 12
      let fill =
        p.id === 'park' || p.id === 'valley'
          ? day
            ? '#345f3a'
            : '#a8db92'
          : water
            ? day
              ? '#306780'
              : '#aad6ee'
            : day
              ? '#663c36'
              : district
                ? '#ecd6bc'
                : '#fff0ce'
      g.font = '600 ' + size + 'px Fredoka'
      const width = route ? 22 : g.measureText(text).width + (district || water ? text.length * 1.75 : 0) + 5
      const before = this.fade.get(p.id) ?? 0
      let show =
        z >
          (p.id === 'alley' || p.id === 'clinic'
            ? 16.4
            : rank(p.id) < 18 || route || opt.plan || (district && z < 12.7)
              ? 9.9
              : rank(p.id) < 26
                ? 12.36
                : 12.85) -
            (before > 0.3 ? 0.12 : 0) ||
        selected === p.id ||
        wild(v)
      if (
        district &&
        rank(p.id) >= 30 &&
        p.id !== selected &&
        [
          'quarry',
          'ridge',
          'halyard',
          'millbrook',
          'west-end',
          'midtown',
          'cathedral-hill',
          'industrial',
          'tricorner',
          'crestwood',
          'bristol-landing',
          'westbank',
          'south-ferry',
          'north-point',
          'upper-east',
        ].includes(p.id)
      )
        show = z > (w < 600 ? 13.82 : 13.32) - (before > 0.3 ? 0.11 : 0) || (opt.plan && z > 12.75)
      if (selected) {
        const focal = world.sites.find((o) => o.id === selected)
        if (
          focal &&
          focal.model &&
          Math.abs(p.x - focal.x) < 15 &&
          Math.abs(p.y - focal.y) < Math.max(focal.h + 3, 13)
        )
          show = false
      }
      if (!district && !water && !route)
        y = overview ? y + 14 : e.project(p.x, p.y + sculpt * (p.id === 'monarch' ? 17 : 9))[1] + 13
      if (this.trace?.crosses(x, y, width, 22)) {
        const shifted = !route && this.trace.beside(x, y, width, 22, this.free.bind(this))
        if (!shifted) {
          this.fade.set(p.id, 0)
          continue
        }
        ;[x, y] = shifted
      }
      if (!this.free(x, y, width, 20, before > 0.4 ? 2 : 8)) {
        if (
          ['park', 'wayne', 'gcpd', 'monarch', 'works'].includes(p.id) &&
          this.free(x, y + 23, width, 20) &&
          !this.trace?.crosses(x, y + 23, width, 22)
        )
          y += 23
        else show = false
      }
      let f = clamp(before + ((show ? 1 : -1) * dt) / 0.18)
      this.fade.set(p.id, f)
      if (!f) continue
      if (show) {
        let box = { x, y, w: width, h: 22, id: p.id }
        this.avoid.push(box)
        this.hits.push({ ...box, w: Math.max(width, 44), h: 44 })
      }
      if (!show && !this.free(x, y, width, 20, 0)) continue
      g.globalAlpha = f * alpha
      if (route) {
        g.fillStyle = p.id === 'copper' ? '#e4733d' : p.id === 'jade' ? '#389e79' : '#437898'
        g.beginPath()
        g.arc(x, y, 10, 0, tau)
        g.fill()
        g.font = '600 13px Fredoka'
        g.fillStyle = 'white'
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.fillText(text, x, y)
      } else this.text(text, x, y, size, fill, district || water)
    }
    if (opt.labels && alpha > 0.01 && !watch) this.streetNames(world, dt, alpha, opt.plan, day)
    g.globalAlpha = 1
  }
}
