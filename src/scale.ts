import type { Point } from './data.ts'

// The regional grid stores address coordinates. Objects are sculpted locally
// at three metres per unit, independent of the distance between addresses.
export const metresPerUnit = 12
export const sculpt = 3 / metresPerUnit
export const extraZoom = Math.log2(1 / sculpt)
export const maxZoom = 19 + extraZoom
export const atSite = (x: number, y: number, dx: number, dy: number): Point => [
  x + dx * sculpt,
  y + dy * sculpt,
]
export const parkRow = (dx: number, dy: number) => atSite(695, 675, dx, dy)
export const onCampus = (x: number, y: number) => atSite(500, 600, x - 500, y - 600)
export const ferryLevel = -0.45
