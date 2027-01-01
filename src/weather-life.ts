import { type Clay, U, clamp } from './clay.ts'

export function lightning(time: number, rain: number, motion: boolean) {
  if (!motion || rain < .7 || time < 17) return 0
  const phase = (time - 17) % 97
  return .26 * rain * (1 - clamp(phase / .46)) ** 2
}

type Vent = readonly [number, number, number, number]
const regionalVents: Vent[] = [
  [476.2, 535.1, .88, 1.35], [440.2, 383.8, .85, 1.25], [595.5, 728, .9, 1.5], [565, 714, 12.7, 1.85],
]
const islandVents: Vent[] = [
  [501, 638.22, .56, .69], [494.4, 599, .6, .79], [554.5, 634, 6.4, .8],
]

export function weatherLife(c: Clay, t: number, z: number, cx: number, cy: number, regional: boolean) {
  if (z < 14.5) return
  c.at()
  c.baseHeight = 0
  const span = 660 * 2 ** (13 - z)
  const near = (x: number, y: number) => Math.hypot(cx - x, cy - y) < span * 1.65
  const rain = U.rain.value, fog = U.fog.value, snow = U.snow.value
  const wind = Math.sin(t * .18) * .23 + .44
  for (const [i, [x, y, ground, scale]] of (regional ? regionalVents : islandVents).entries()) {
    if (!near(x,y)) continue
    const rooftop = ground > 5
    for (let j = 0; j < 5; j++) {
      const age = (t * .38 + j / 5 + i * .31) % 1
      const fade = Math.sin(age * Math.PI) * (rooftop ? .16 : .21)
      c.mist(x + scale * wind * age * 2.1, y + scale * age * .27, ground + scale * (.1 + age * 1.3),
        scale * (.22 + .9 * age), scale * (.37 + age * 1.2), rooftop ? '7d8594' : 'd1d7d7', fade)
    }
    if (z > 16.15 && rain < .6 && snow < .35 && !rooftop) {
      const drift = (t * .13 + i * .38) % 1
      c.at(x - .6 + drift * 3.7 * scale, y + Math.sin(drift * 7 + i) * .37 * scale, t * .9)
      c.box(0, 0, ground + Math.max(0, Math.sin(drift * 14)) * .19, .26 * scale, .19 * scale, .03,
        i % 2 ? 'bfb19a' : 'd1cab0')
      c.at()
    }
  }
  const [hx, hy] = regional ? [535, 598] : [506, 617]
  if (fog > .03 && near(hx, hy)) {
    for (let i = 0; i < 7; i++) {
      const f = (t * .021 + i / 7) % 1
      c.mist(hx - 23 + f * 47, hy + i * 1.84, .8 + i * .3, 23, 6.8, '93acb6', fog * .37 * Math.sin(f * Math.PI))
    }
  }
  const [bx, by] = regional ? [494, 549] : [500, 642]
  if (U.day.value < .51 && rain < .65 && near(bx, by)) {
    const phase = (t + 14) % 43
    if (phase > 33) for (let i = 0; i < 6; i++) {
      const x = bx + (phase - 33) * 1.12 + i * .69, y = by + i * .41
      const h = 3.8 + Math.sin(phase * .78 + i) * .8 + i * .2
      c.at(x, y, .28)
      const wing = Math.sin(t * 18 + i) * .12
      c.rod([0, 0], [-.09, .23], h, .035, '272d37', h + wing)
      c.rod([0, 0], [-.09, -.23], h, .035, '272d37', h + wing)
    }
    c.at()
  }
}
