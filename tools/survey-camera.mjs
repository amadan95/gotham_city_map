// A single, continuous regional flight, timed independently of the UI tours.
// At each stop we keep the target inside the frame while the bearing drifts.
import { Engine, U, mix, ease } from '../src/clay.ts'
import { World } from '../src/world.ts'
import { rulerFor } from '../src/geography.ts'

const keys = [
  // seconds, center x/y, log zoom, heading, additional tilt
  [0, 422, 646, 12.0, -0.23, 5],
  [2.6, 483, 677, 12.42, -0.285, 8],
  [4.85, 581, 738, 14.24, -0.51, 12],
  [6.66, 600, 749, 15.59, -0.716, 14],
  [8.33, 603, 736, 15.77, -0.88, 12],
  [10.41, 652, 681, 15.45, -0.6, 12],
  [11.9, 690, 675, 16.16, -0.34, 10],
  [14.18, 695.04, 674.59, 18.34, -0.125, 9],
  [15.97, 694.74, 674.58, 18.45, 0.13, 8],
  [17.73, 690, 670, 16.49, 0.251, 11],
  [19.27, 634, 631, 15.57, 0.237, 14],
  [20.95, 595.8, 603, 16.74, 0.14, 13],
  [22.57, 593, 600, 17.1, -0.17, 14],
  [24.5, 601, 562, 15.85, -0.42, 16],
  [26.19, 627, 513, 16.22, -0.33, 14],
  [28.67, 619, 512.5, 16.41, 0.047, 14],
  [30.12, 614, 513, 16.25, 0.249, 14],
  [32.7, 557, 568, 14.14, 0.378, 11],
  [35.96, 465, 633, 12.1, 0.17, 7],
]
function pose(t) {
  let i = 1
  while (i < keys.length - 1 && keys[i][0] < t) i++
  const a = keys[i - 1],
    b = keys[i],
    dt = b[0] - a[0],
    u = Math.min(1, Math.max(0, (t - a[0]) / dt))
  const slope = (j, k) => {
    const l = keys[j - 1],
      c = keys[j],
      r = keys[j + 1]
    if (!l || !r) return 0
    const left = (c[k] - l[k]) / (c[0] - l[0]),
      right = (r[k] - c[k]) / (r[0] - c[0])
    return left * right > 0 ? (2 * left * right) / (left + right) : 0
  }
  return [1, 2, 3, 4, 5].map(
    (k) => mix(a[k], b[k], ease(u)) + dt * u * (1 - u) * ((1 - u) * slope(i - 1, k) - u * slope(i, k)),
  )
}
const captions = [
  [0, 4.68, 'Gotham City', '27 districts  ·  4,083 occupied blocks'],
  [5, 9.24, 'South Channel', 'From Old Gotham to Park Row'],
  [9.61, 12.65, 'Park Row', '2,793 buildings'],
  [12.94, 16.9, 'Monarch Theatre', 'Monarch Street  ·  Crime Alley'],
  [17.37, 19.4, 'Midtown', 'North toward the Copper Line'],
  [19.7, 23.83, 'Gotham Central', '1.48 km from the Monarch'],
  [24.17, 30.9, 'Wayne Tower', '1.91 km from the Monarch'],
  [31.35, 36.6, 'Gotham City in Clay', '34,634 buildings  ·  1,405 km of streets'],
]
const e = new Engine(),
  w = new World('modern')
e.scene.add(w.map.group, w.motion.group)
const text = document.querySelector('h1'),
  note = document.querySelector('p'),
  bar = document.querySelector('aside')
let last = -1
export function frame(n) {
  const t = n / 30
  const state = pose(t)
  ;[e.x, e.y, e.z, e.b, e.pitch] = state
  // Use the renderer's own reveal history, even for sparsely sampled frames.
  for (let j = 0; j < 32; j++) U.hist.value[j] = pose(t - j * 0.009)[2]
  const sunset = ease((t - 2) / 10) * (1 - ease((t - 18) / 11))
  U.day.value = 0.19 + 0.56 * sunset
  U.warm.value = 0.21 + 0.68 * sunset
  U.t.value = t + 2
  w.update(t + 2, e.z, '', 0, true)
  e.pose()
  w.map.soften(e.z > 15.1)
  w.fabric.update(w.map, e)
  e.draw()
  const index = captions.findIndex(([a, b]) => a <= t && t < b)
  if (index !== last) {
    text.textContent = captions[index]?.[2] ?? ''
    note.textContent = captions[index]?.[3] ?? ''
    last = index
  }
  if (index !== -1) {
    const [a, b] = captions[index],
      f = (index === 0 ? 1 : ease((t - a) / 0.48)) * ease((b - t) / 0.36)
    text.parentElement.style.opacity = f
    text.parentElement.style.transform = 'translateY(' + 12 * (1 - f) + 'px)'
  }
  const gauge = rulerFor(e, innerWidth - 172, innerHeight - 65, 145)
  bar.style.width = gauge.pixels + 'px'
  bar.textContent = gauge.label
  return [index, gauge.label]
}
