import type { Point } from './data.ts'

type Reach = readonly [start: number, end: number, retained: number]

// Compress approaches and crossings in metres while giving the blocks on
// either side a rigid translation. The source grid remains the address space.
const eastWest: Reach[] = [[151, 241, 0.48], [642, 655, 0.62], [674, 683, 0.58], [786, 854, 0.57]]
const northSouth: Reach[] = [
  [146, 171, 0.5], [367, 451, 0.62], [572, 584, 0.5], [636, 652, 0.46],
  [705, 801, 0.52], [934, 970, 0.55],
]

const reduction = (value: number, reaches: Reach[]) =>
  reaches.reduce((total, [start, end, retained]) =>
    total + Math.max(0, Math.min(end - start, value - start)) * (1 - retained), 0)

const eastOffset = reduction(550, eastWest)
const southOffset = reduction(600, northSouth)

function expand(value: number, reaches: Reach[], offset: number) {
  let removed = 0
  const target = value - offset
  for (const [start, end, retained] of reaches) {
    const first = start - removed
    if (target <= first) break
    if (target <= first + (end - start) * retained) return start + (target - first) / retained
    removed += (end - start) * (1 - retained)
  }
  return target + removed
}

export const compactPoint = (x: number, y: number): Point => [
  x + eastOffset - reduction(x, eastWest),
  y + southOffset - reduction(y, northSouth),
]

export const originalPoint = (x: number, y: number): Point => [
  expand(x, eastWest, eastOffset),
  expand(y, northSouth, southOffset),
]

function shaderAxis(axis: string, reaches: Reach[], offset: number) {
  return [axis, offset.toFixed(6), ...reaches.map(([a, b, k]) =>
    `-clamp(${axis}-${a}.,0.,${b - a}.)*${(1 - k).toFixed(6)}`)].join('+')
}

export const compactShader = `
vec2 rebuildGrid(vec2 p) {
  return vec2(${shaderAxis('p.x', eastWest, eastOffset)},${shaderAxis('p.y', northSouth, southOffset)});
}
`

// Subdivide long coast and road edges where a compression band begins or ends.
export function splitGridEdge(a: Point, b: Point, gridA = a, gridB = b): Point[] {
  const cuts = [0]
  for (const [axis, reaches] of [eastWest, northSouth].entries()) {
    const span = gridB[axis] - gridA[axis]
    if (span === 0) continue
    for (const [start, end] of reaches)
      for (const edge of [start, end]) {
        const f = (edge - gridA[axis]) / span
        if (f > 0 && f < 1) cuts.push(f)
      }
  }
  return cuts.sort((a, b) => a - b)
    .filter((f, i, sorted) => i === 0 || f - sorted[i - 1] > 1e-8)
    .map((f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f])
}


export function compactPose(x: number, y: number, angle: number): [number, number, number] {
  const [u, v] = compactPoint(x, y)
  const dx = Math.cos(angle) * 0.28, dy = Math.sin(angle) * 0.28
  const a = compactPoint(x - dx, y - dy), b = compactPoint(x + dx, y + dy)
  return [u, v, Math.atan2(b[1] - a[1], b[0] - a[0])]
}
