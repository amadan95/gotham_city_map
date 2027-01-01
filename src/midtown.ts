import { Clay, pi } from './clay.ts'
import { sign } from './editions.ts'
import { copper, iron, lamp } from './models.ts'
import { parkRow, sculpt } from './scale.ts'
import { railHeights, trainSchedule } from './transit.ts'

const limestone = 'bca582'
const paleStone = 'd8c3a1'
const bronze = '8e6e4c'
const patina = '4b7768'
const slate = '3d4957'
const glass = '536d72'
const brick = '895347'
const shadow = '302e32'
const amber = 'd89d52'

function entrance(
  c: Clay,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  c.box(x, y, height / 2 + 0.16, width, 0.64, height, shadow)
  for (const side of [-1, 1]) {
    c.rect(
      x + side * width * 0.23,
      y + 0.34,
      height * 0.58,
      width * 0.36,
      0.15,
      height * 0.62,
      'ad7642',
    )
    c.rect(
      x + side * width * 0.23,
      y + 0.42,
      height * 0.77,
      width * 0.26,
      0.06,
      height * 0.22,
      lamp,
      0,
      1,
    )
    c.rect(
      x + side * width * 0.49,
      y + 0.29,
      height * 0.51,
      0.18,
      0.37,
      height,
      bronze,
    )
  }
  c.rect(x, y + 0.35, height * 0.41, 0.16, 0.22, height * 0.62, bronze)
}

export function wayneTower(c: Clay, lettering = true) {
  c.box(0, 0, 0.37, 53, 47, 0.74, '82766a')
  c.box(0, 0, 7.2, 47, 38, 14.4, limestone)
  c.box(0, 0, 14.35, 48, 39, 1.08, paleStone)
  c.box(0, 0, 16.82, 41.7, 35.2, 4.5, limestone)
  for (let j = 0; j < 3; j++)
    c.box(0, 24.2 - j * 1.13, 0.19 + j * 0.38, 18, 1.22, 0.38, 'aa9b89')

  for (const x of [-15.5, -10.4, -5.2, 0, 5.2, 10.4, 15.5]) {
    entrance(c, x, 19.05, x === 0 ? 4.3 : 3.64, x === 0 ? 8.3 : 6.7)
    c.box(x + 2.49, 19.05, 6.9, 0.8, 1.4, 13, paleStone)
  }
  c.box(0, 19.72, 10.5, 20, 3.8, 1.15, bronze)
  if (lettering) sign(c, 'WAYNE', 0, 22.06, 10.5, 0.68, 'efc184')
  for (const side of [-1, 1]) {
    for (let bay = -3; bay <= 3; bay++) {
      c.rect(side * 23.48, bay * 4.58, 7.4, 0.38, 2.45, 7, shadow)
      c.rect(
        side * 23.69,
        bay * 4.58,
        7.7,
        0.13,
        1.7,
        5.1,
        bay % 2 ? amber : glass,
        0,
        +(bay % 2 !== 0),
      )
      c.box(side * 23.4, bay * 4.58 + 2.25, 7, 1.4, 0.89, 13, paleStone)
    }
    c.box(side * 18, 21.3, 4.9, 0.58, 0.58, 9.8, bronze)
    c.ball(side * 18, 21.3, 9.9, 1.35, 1.35, 1.62, lamp, 1)
  }

  // Vertical piers bridge the floor bands and carry the eye up each setback.
  for (const [bottom, top, w, d, count] of [
    [18, 49, 38, 32, 7],
    [49, 96, 30, 25.4, 6],
    [96, 120, 23.2, 19.6, 5],
    [120, 135, 17.5, 15.4, 4],
  ]) {
    const height = top - bottom
    c.box(0, 0, (bottom + top) / 2, w, d, height, limestone)
    for (const side of [-1, 1]) {
      for (let k = 0; k <= count; k++) {
        const fraction = k / count - 0.5
        const end = k === 0 || k === count
        c.box(
          fraction * w * 0.89,
          (side * d) / 2,
          (bottom + top) / 2,
          end ? 1.35 : 0.86,
          end ? 1.5 : 0.94,
          height,
          paleStone,
        )
        c.box(
          (side * w) / 2,
          fraction * d * 0.89,
          (bottom + top) / 2,
          end ? 1.5 : 0.94,
          end ? 1.35 : 0.86,
          height,
          paleStone,
        )
      }
      for (let bay = 0; bay < count; bay++) {
        const u = ((bay + 0.5) / count - 0.5) * 0.89
        const paneWidth = 0.62 / count
        for (let level = bottom + 2.8; level < top - 1.2; level += 3.77) {
          const lit = (bay * 7 + Math.floor(level) * 3 + side) % 13 > 7
          c.rect(
            u * w,
            side * (d / 2 + 0.055),
            level,
            w * paneWidth,
            0.16,
            2.4,
            lit ? amber : shadow,
            0,
            +lit,
          )
          c.rect(
            side * (w / 2 + 0.055),
            u * d,
            level,
            0.16,
            d * paneWidth,
            2.4,
            lit ? amber : shadow,
            0,
            +lit,
          )
        }
      }
    }
    c.box(0, 0, top - 0.14, w + 0.77, d + 0.77, 0.92, paleStone)
    c.rect(0, 0, top - 1.26, w + 0.21, d + 0.21, 0.28, bronze)
  }

  for (const [z, w, d, h] of [
    [137, 14, 13, 4],
    [142, 10.9, 10.4, 6],
    [147, 7.2, 6.9, 5],
  ]) {
    c.box(0, 0, z, w, d, h, patina)
    c.rect(0, 0, z + h / 2, w + 0.31, d + 0.31, 0.44, '819482')
    for (const side of [-1, 1]) {
      c.rect(0, side * (d / 2 + 0.06), z, w * 0.35, 0.25, h * 0.72, '89b198')
      c.rect(side * (w / 2 + 0.06), 0, z, 0.25, d * 0.35, h * 0.72, '89b198')
    }
  }
  c.put('k', 0, 0, 152.6, 5.9, 5.9, 6.4, patina)
  c.cyl(0, 0, 158.3, 0.91, 7.8, bronze)
  c.ball(0, 0, 162.4, 0.84, 0.84, 0.94, amber, 1)
}

// These landmarks are authored in island units, so their crowns remain within
// the sites reserved by the layout while retaining distinct profiles.
export function gazetteTower(c: Clay) {
  c.box(0, 0, 5.6, 4.5, 4.5, 11.2, limestone)
  c.box(0, 0, 11.5, 3.7, 3.7, 0.6, paleStone)
  c.box(0, 0, 12.9, 3.1, 3.1, 2.4, limestone)
  c.box(0, 0, 14.25, 2.5, 2.5, 0.3, bronze)
  c.cyl(0, 0, 14.7, 0.48, 0.8, bronze)
  c.ball(0, 0, 16.05, 2.4, 2.4, 2.4, 'c3995e')
  for (let i = 0; i < 24; i++) {
    const a = i * pi / 12, b = (i + 1) * pi / 12
    c.rod([1.7 * Math.cos(a), 1.7 * Math.sin(a)], [1.7 * Math.cos(b), 1.7 * Math.sin(b)], 16.05 + 0.45 * Math.sin(a), 0.08, bronze, 16.05 + 0.45 * Math.sin(b))
  }
  for (const side of [-1, 1]) for (let x = -1.6; x <= 1.6; x += 0.8) {
    c.box(x, side * 2.26, 5.8, 0.18, 0.12, 10.6, paleStone)
    c.rect(x + 0.3, side * 2.28, 5.8, 0.3, 0.08, 9.7, shadow)
  }
}

export function gothcorpTower(c: Clay) {
  c.box(0, 0, 0.4, 5.4, 5.4, 0.8, slate)
  // Successively inset glass plates make a sharp, leaning fin.
  for (let j = 0; j < 15; j++) {
    const width = 5.1 - j * 0.24
    c.box(j * 0.075, 0, 0.95 + j * 0.9, width, 4.4 - j * 0.16, 0.9, j % 2 ? '587f89' : '749da2')
    for (const side of [-1, 1])
      c.rect(j * 0.075, side * (2.2 - j * 0.08), 1.37 + j * 0.9, width, 0.09, 0.07, 'b3c6bf', 0, 1)
  }
  c.put('k', 1.05, 0, 14.25, 1.7, 1.9, 1.5, glass)
}

export function staggTower(c: Clay) {
  c.box(0, 0, 0.4, 4.8, 4.8, 0.8, slate)
  for (const side of [-1, 1]) {
    c.box(side * 1.25, 0, 6, 2.05, 4.5, 12, '595d60')
    c.box(side * 1.25, 0, 12.2, 2.1, 4.55, 0.4, bronze)
    const x = side * 1.25
    for (let j = 0; j < 23; j++) {
      const z = 1.34 + j * .45
      for (let i = -2; i <= 2; i++) {
        const lit = (i * 17 + j * 13 + 42 + side) % 19 < 6
        c.rect(x + i * .31, 2.273, z, .224, .08, .29, lit ? 'c3a465' : shadow, 0, +lit)
      }
    }
    for (const dx of [-.92, -.467, .467, .92]) {
      c.rect(x + dx, 2.35, 6.36, .097, .14, 11.5, 'a79a81')
      c.rect(x + dx, 2.424, 9.52, .055, .036, 5.41, 'd6a567', 0, 19)
    }
    c.rect(x, 0, 12.46, 1.75, 3.94, .21, '515e65')
    c.rect(x + side * .24, 0, 12.74, .92, 2.95, .38, 'b19e77')
  }
  for (const z of [3, 7, 11]) c.box(0, 0, z, 1.1, 3.1, 0.38, bronze)
}

export function centralConcourse(c: Clay, lettering = true) {
  c.box(0, 1, 0.36, 38, 29, 0.72, '938574')
  c.box(0, 0, 8, 34, 23.4, 16, brick, 0, 15)
  c.box(0, 0, 15.91, 35.2, 24.8, 1.1, limestone)
  c.box(0, 0, 17.1, 34.4, 24.1, 1.8, slate)
  c.put('r', 0, -0.56, 18.75, 34.3, 23.6, 3.1, slate)
  // Luminous fan glazing and radial iron ribs above the entrance clock.
  for (let i = 0; i < 18; i++) {
    const a = i * pi / 18, b = (i + 1) * pi / 18
    c.rod([15.6 * Math.cos(a), 12.52], [15.6 * Math.cos(b), 12.52], 8 + 14 * Math.sin(a), 0.35, bronze, 8 + 14 * Math.sin(b))
    c.rod([0, 12.49], [15.3 * Math.cos(a), 12.49], 8, 0.2, amber, 8 + 13.7 * Math.sin(a), 1)
  }
  for (const side of [-1, 1]) {
    c.box(side * 13.7, 12.25, 9.5, 3.8, 2.6, 19, limestone)
    c.box(side * 13.7, 13.7, 11.8, 2.1, 1.1, 7.8, paleStone)
    c.ball(side * 13.7, 13.7, 16.35, 1.6, 1, 1.7, paleStone)
    c.box(side * 13.7, 14.3, 10.6, 0.4, 0.25, 5.8, bronze)
  }
  c.box(0, 12, 11.1, 13.1, 2.6, 18.9, limestone)
  c.put('h', 0, 12.2, 21.72, 13.5, 4.26, 2.64, slate)
  c.ball(0, 13.39, 16.5, 5.4, 0.45, 5.4, bronze)
  c.ball(0, 13.69, 16.5, 4.12, 0.25, 4.12, 'eecca0', 1)
  c.rod([0, 13.84], [1.16, 13.84], 16.5, 0.2, shadow, 17.28)
  c.rod([0, 13.84], [0, 13.83], 16.5, 0.17, shadow, 18.06)
  c.box(0, 13.32, 6.2, 13.6, 5.3, 0.8, bronze)
  if (lettering) sign(c, 'CENTRAL', 0, 15.95, 6.2, 0.45, 'efc184')
  for (const x of [-13, -8.8, -4.3, 0, 4.3, 8.8, 13]) {
    entrance(c, x, 12.14 + (Math.abs(x) < 6 ? 1.18 : 0), 2.82, 5.65)
    if (Math.abs(x) < 6) continue
    c.box(x, 11.86, 10.5, 2.72, 0.43, 4.6, shadow)
    c.ball(x, 12.13, 12.43, 2.72, 0.46, 2.72, shadow)
    c.box(x, 12.16, 10.54, 1.95, 0.21, 3.8, amber, 0, 1)
    c.rect(x, 12.31, 10.52, 0.17, 0.21, 3.85, bronze)
  }
  for (const side of [-1, 1]) {
    c.box(side * 16.7, 11.78, 8.05, 1.62, 1.42, 16.1, limestone)
    c.box(side * 7, 12.18, 8, 1.1, 1.42, 16, limestone)
    for (const y of [-8, -3, 2, 7]) {
      c.box(side * 17, y, 9.6, 0.54, 2.82, 6.7, shadow)
      c.rect(side * 17.35, y, 9.8, 0.18, 1.89, 4.9, amber, 0, 1)
    }
  }
  for (let j = 0; j < 3; j++)
    c.box(0, 16.67 - j * 1.02, 0.14 + j * 0.27, 14, 1.15, 0.31, paleStone)
}

const [shedX, shedY] = copper.get(trainSchedule(copper, 0)[1].to)
const shedWidth = 4.7
const shedLength = 14.2
const platformInner = 0.84

export const centralShedBounds: [number, number, number, number] = [
  shedX - shedWidth / 2 - 0.27,
  shedY - shedLength / 2 - 0.18,
  shedX + shedWidth / 2 + 0.27,
  shedY + shedLength / 2 + 0.18,
]

export function centralTrainShed(
  c: Clay,
  stop?: { stop: [number, number]; yaw: number; elevation: number; width: number; clearLength: number },
) {
  const scale = stop ? stop.width / shedWidth : 1
  const trackHeight = stop ? stop.elevation / scale : railHeights[0]
  const eave = trackHeight + (stop ? 1.21 : 2.2)
  const rise = stop ? 1.08 : 1.83
  const shedLength = stop ? stop.clearLength / scale : 14.2
  if (stop) c.at(...stop.stop, stop.yaw, scale)
  else c.at(shedX, shedY, pi / 2)
  const bayCount = 10
  const bay = shedLength / bayCount
  for (let j = 0; j < bayCount; j++) {
    const x = (j + 0.5 - bayCount / 2) * bay
    c.put('v', x, 0, eave, bay + 0.025, shedWidth, rise, j % 2 ? '6d8586' : '789192')
    for (const side of [-1, 1]) {
      const y = side * (shedWidth / 2 - 0.09)
      if (side === 1 && (j === 4 || j === 5)) {
        c.rect(x, y, trackHeight + (stop ? 1.09 : 1.95), bay, 0.18, 0.24, bronze)
        continue
      }
      c.rect(x, y, trackHeight + 1.13, bay - 0.056, 0.11, 1.74, brick, 0, 15)
      c.box(x, y + side * 0.07, trackHeight + 1.22, bay * 0.69, 0.08, 1.12, shadow)
      c.rect(x, y + side * 0.125, trackHeight + 1.22, bay * 0.56, 0.037, 0.96, 'a28357', 0, +(j % 3 !== 1))
      for (const mullion of [-1, 0, 1])
        c.rect(x + mullion * bay * 0.15, y + side * 0.15, trackHeight + 1.22, 0.027, 0.035, 0.97, iron)
      c.box(x - bay / 2, y, trackHeight + 1.14, 0.11, 0.28, 2.25, '9b8268')
      if (j % 2 === 0) {
        c.box(x, y, trackHeight / 2, 0.34, 0.43, trackHeight, brick)
        c.box(x, y, 0.23, 0.47, 0.54, 0.46, '7b7069')
        c.ball(x, y - side * 0.21, trackHeight + 1.65, 0.14, 0.12, 0.17, lamp, 1)
      }
    }
  }

  for (let j = 0; j <= bayCount; j++) {
    const end = j === 0 || j === bayCount
    const width = end ? 0.23 : 0.076
    c.put(
      'v',
      (j - bayCount / 2) * bay,
      0,
      eave - 0.047,
      width,
      shedWidth + 0.18,
      rise + 0.115,
      end ? bronze : iron,
    )
  }
  for (const side of [-1, 1]) {
    const edge = shedWidth / 2
    const center = (edge + platformInner) / 2
    c.box(0, side * center, trackHeight + 0.032, shedLength, edge - platformInner, 0.32, '6c6460')
    c.rect(0, side * (platformInner + 0.065), trackHeight + 0.201, shedLength, 0.075, 0.022, 'd2ae73')
    c.rect(0, side * edge, eave, shedLength + 0.21, 0.21, 0.19, '544b42')
    for (const x of [-shedLength / 2, shedLength / 2])
      c.box(x, side * (edge - 0.085), trackHeight + 0.95, 0.23, 0.37, 2.08, limestone)
  }

  if (stop) {
    // Match the south platform opening to the back of the street concourse.
    const edge = shedWidth / 2
    c.box(0, edge + 0.23, trackHeight + 0.035, 1.78, 0.92, 0.31, slate)
    c.box(0, edge + 0.23, trackHeight + 1.09, 1.86, 0.92, 0.12, bronze)
    for (const side of [-1, 1]) {
      c.rect(side * 0.83, edge + 0.23, trackHeight + 0.43, 0.08, 0.9, 0.48, brick)
      c.cyl(side * 0.83, edge + 0.51, trackHeight + 0.75, 0.08, 0.6, iron)
    }
    return
  }
  // The elevated west passage joins the street concourse to the platform.
  c.at(shedX, shedY)
  c.box(-2.94, 0, trackHeight + 0.04, 2.66, 1.24, 0.32, slate)
  c.box(-2.94, 0, trackHeight + 1.14, 2.66, 1.31, 0.19, '687679')
  for (const y of [-0.58, 0.58]) {
    c.rect(-2.94, y, trackHeight + 0.39, 2.66, 0.13, 0.43, brick)
    for (const x of [-4.11, -3.55, -2.93, -2.39, -1.67])
      c.box(x, y, trackHeight + 0.73, 0.09, 0.12, 0.67, iron)
  }
}

export function monarchTheatre(c: Clay, lettering = true) {
  c.box(0, 2, 0.25, 27.5, 26.4, 0.5, '9d8b7b')
  c.box(0, 0, 6.6, 22, 19, 13.2, brick, 0, 15)
  c.box(0, 0, 13.28, 22.5, 19.5, 0.59, 'b69b81')
  c.put('r', 0, -1.3, 14.2, 17.9, 15.9, 2.15, slate)
  for (const side of [-1, 1]) {
    c.box(side * 7.2, 8.81, 7.65, 6.4, 2.06, 15.3, limestone)
    c.box(side * 6.1, 9.66, 9.17, 2.48, 1.49, 18.34, paleStone)
    c.box(side * 2.87, 8.94, 9.72, 3.3, 1.27, 19.44, limestone)
    for (const [x, top] of [
      [3.4, 19.27],
      [5.35, 17.4],
      [7.2, 15.2],
      [9.2, 14.6],
    ]) {
      c.box(side * x, 10.02, (top + 6.4) / 2, 0.55, 0.78, top - 6.4, paleStone)
      c.rect(
        side * (x - 0.39),
        10.14,
        (top + 8.3) / 2,
        0.26,
        0.16,
        top - 8.3,
        bronze,
      )
    }
    for (const x of [3.2, 5.9, 8.6]) entrance(c, x * side, 10.23, 2.24, 4.55)
    for (const y of [-6.4, -3.3, 0, 3.3, 6.4])
      c.box(side * 11, y, 6.43, 0.51, 0.36, 12, 'a16a55')
    c.box(side * 10.9, 3.9, 12.45, 0.77, 7, 0.36, limestone)
    c.ball(side * 10, 14.3, 4.7, 0.65, 0.65, 1.05, lamp, 1)
    c.cyl(side * 10, 14.3, 2.3, 0.27, 4.6, iron)
  }
  entrance(c, 0, 11.12, 3.54, 4.45)
  c.box(0, 12.03, 2.02, 2.51, 1.39, 3.78, '612e2c')
  c.rect(0, 12.76, 2.75, 1.74, 0.14, 1.33, amber, 0, 1)

  // Projecting metal marquee, with a stepped front and a brass fan crest.
  c.box(0, 12.5, 6.2, 18.1, 6.22, 1.14, '703b32')
  c.box(0, 14.52, 6.06, 16.96, 2.3, 1.77, bronze)
  c.box(0, 15.34, 6.46, 17.52, 0.74, 1.95, '7e4734')
  c.box(0, 15.77, 6.44, 16.57, 0.28, 1.4, 'cdaa74', 0, 1)
  for (const z of [5.62, 7.33]) c.rect(0, 15.87, z, 17.65, 0.24, 0.28, 'df9c4a')
  if (lettering) sign(c, 'MONARCH', 0, 15.8, 6.45, 0.38, '5e3029', {
    board: 'e0ba7a',
    trim: bronze,
    litBoard: true,
    litText: false,
  })
  // Layered fan panels and bulbs make the marquee legible at walking height.
  for (let j = -4; j <= 4; j++) {
    const reach = j * 0.75
    c.rod([0, 15.5], [reach, 15.5], 7.48, 0.32, bronze, 9.35 - Math.abs(j) * 0.28)
    c.rod([0, 15.66], [reach, 15.66], 7.5, 0.12, amber, 9.35 - Math.abs(j) * 0.28, 1)
  }
  for (let x = -8; x <= 8; x += 0.65) {
    c.ball(x, 15.98, 5.55, 0.22, 0.16, 0.22, amber, 1)
    c.ball(x, 14.1, 5.58, 0.18, 0.18, 0.16, amber, 1)
  }
  for (const side of [-1, 1]) {
    c.rect(side * 8.82, 13.14, 6.37, 0.23, 3.75, 0.99, amber, 0, 1)
    for (const [reach, top] of [
      [0.68, 9.4],
      [1.19, 9.02],
      [1.75, 8.65],
      [2.37, 8.27],
      [2.91, 7.94],
    ])
      c.rod([0, 15.45], [side * reach, 15.45], 7.54, 0.15, amber, top, 1)
  }

  c.box(0, 10.71, 17.9, 3.04, 1.87, 16.67, '813e33')
  c.box(0, 10.73, 25.65, 2.22, 1.68, 1.78, bronze)
  for (const side of [-1, 1])
    c.rect(side * 1.36, 11.72, 17.91, 0.14, 0.15, 15.76, amber, 0, 1)
  c.ball(0, 11.77, 25.73, 0.91, 0.31, 0.92, amber, 1)
}

export function monarchBlock(c: Clay) {
  c.at(...parkRow(0, 0), 0, sculpt, 15.5)
  for (let j = 0; j < 3; j++)
    for (let i = -7; i <= 7; i++)
      c.rect(
        1.48 * i + (j % 2) * 0.56,
        16.25 + j * 0.78,
        0.26,
        1.44,
        0.74,
        0.07,
        (i + j) % 3 ? '918477' : 'a29587',
      )

  for (const [j, paint, awning] of [
    [0, '875449', '52665b'],
    [1, 'a87f61', '7d6350'],
    [2, '7f4840', '704e47'],
  ] as const) {
    const height = 11 + j * 2
    c.at(...parkRow(-32 + j * 7.16, 4), 0, sculpt)
    c.box(0, -2, height / 2, 6.96, 16, height, paint, 0, 15)
    c.box(0, -2, height - 0.3, 7.07, 16.16, 0.65, limestone)
    if (j === 1) c.put('r', 0, -2, height + 1, 6.92, 15.9, 2.45, slate)
    else {
      c.box(0, -2, height + 0.42, 6.78, 15.7, 0.55, slate)
      c.box(0, 5.43, height + 0.68, 7.06, 0.49, 1.28, paint)
      c.rect(0, 5.43, height + 1.33, 7.24, 0.64, 0.19, limestone)
    }
    for (const side of [-1, 1]) {
      const x = side * 1.55
      for (let level = 5.7; level < height - 0.9; level += 2.6) {
        c.box(x, 6.01, level, 1.57, 0.34, 1.97, shadow)
        c.rect(
          x,
          6.2,
          level,
          1.15,
          0.13,
          1.55,
          'ab7d50',
          0,
          +(Math.floor(level * 2 + x + j) % 3 === 0),
        )
        c.rect(x, 6.31, level - 1.06, 1.9, 0.56, 0.2, limestone)
        c.rect(x, 6.32, level, 0.11, 0.08, 1.56, bronze)
      }
      c.box(side * 2.18, 6.07, 1.8, 2.18, 0.38, 2.87, shadow)
      c.rect(side * 2.18, 6.31, 1.97, 1.71, 0.13, 1.91, 'aa7a50', 0, 1)
      c.rect(side * 2.18, 6.42, 1.97, 0.13, 0.15, 1.91, bronze)
      c.box(side * 2.25, -6.99, height + 0.88, 0.9, 1.38, 2.7, paint)
      c.box(side * 2.25, -6.99, height + 2.23, 1.08, 1.53, 0.24, bronze)
    }
    c.box(0, 6.77, 3.96, 6.12, 1.74, 0.36, awning)
    c.box(0, 7.55, 3.74, 6.12, 0.18, 0.47, awning)
    c.rect(0, 7.66, 3.66, 6.13, 0.11, 0.11, limestone)
    entrance(c, 0, 6.11, 1.46, 3.24)
    c.box(0, 6.64, 0.17, 2.2, 1.16, 0.34, limestone)
  }
}
