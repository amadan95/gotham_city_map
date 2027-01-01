import { type Clay, U } from './clay.ts'
import { addressOf } from './gotham-sites.ts'
import { pedestrian } from './city-figures.ts'
import { motor } from './city-vehicles.ts'

function frontage(id: string) {
  const s = addressOf.get(id)!
  const [x, y] = s.center, d = s.footprint[1] / 2 + 1.45
  return { x: x - Math.sin(s.yaw) * d, y: y + Math.cos(s.yaw) * d, yaw: s.yaw, floor: s.floor }
}

export const districtScenes = [
  { kind: 'park-row', ...frontage('monarch') },
  { kind: 'narrows', x: 459, y: 793, yaw: -.32, floor: .78 },
  { kind: 'old-gotham', ...frontage('church') },
  { kind: 'financial', ...frontage('exchange') },
  { kind: 'mile', ...frontage('mile-wheel') },
  { kind: 'arkham', ...frontage('gate') },
  { kind: 'harbor', x: 596.95, y: 726.55, yaw: -1.05, floor: .82 },
  { kind: 'bristol', ...frontage('manor') },
  { kind: 'blackgate', ...frontage('blackgate') },
] as const

type Scene = (typeof districtScenes)[number]

function place(c: Clay, scene: Scene, x = 0, y = 0, angle = 0, scale = 1) {
  const cos = Math.cos(scene.yaw), sin = Math.sin(scene.yaw)
  c.at(scene.x + x * cos - y * sin, scene.y + x * sin + y * cos, scene.yaw + angle, scale, 14.6)
  c.baseHeight = scene.floor
}

function crate(c: Clay, x: number, y: number, color: string) {
  c.box(x, y, .19, .57, .42, .38, color)
  c.box(x, y, .39, .6, .45, .045, '88705b')
}

function kiosk(c: Clay, color: string) {
  c.box(0, 0, .48, 1.47, .79, .96, '69584a')
  c.box(0, .07, 1.01, 1.5, .8, .084, 'd3b691')
  for (const side of [-1, 1]) c.rod([side * .64, .27], [side * .64, .27], 1, .056, '5c5044', 1.78)
  for (let j = -3; j <= 3; j++)
    c.box(j * .22, .03, 1.76, .222, .98, .18, j % 2 ? 'cebfa2' : color)
}

export function districtDressing(c: Clay) {
  for (const scene of districtScenes) {
    switch (scene.kind) {
      case 'park-row':
        place(c, scene, -5.9, .2, 0, 1.55)
        kiosk(c, '57747a')
        for (let i = -2; i <= 2; i++) c.box(i * .24, .3, 1.083, .2, .23, .08, 'e5d8b9')
        place(c, scene, 5.9, -.45)
        c.box(0, 0, .06, 1.2, .75, .12, '6d6253')
        for (let i = 0; i < 9; i++) {
          const x = Math.sin(i * 7.1) * .46, y = Math.cos(i * 2.6) * .27
          c.rod([x + .1, y], [x, y], .13, .03, '596b44')
          c.ball(x, y, .18, .13, .14, .12, i % 2 ? 'd4b299' : 'ad4b4b')
        }
        c.box(-.22, -.35, .32, .27, .23, .62, 'b5ae93')
        break
      case 'narrows':
        place(c, scene, -4, -3)
        for (let n = 0; n < 3; n++) {
          const x = n * 3.95, height = 4.1 + n % 2
          c.box(x, 0, height / 2, 3.7, 3.7, height, ['815f52', '5b6863', '92715e'][n])
          c.box(x, 0, height, 3.92, 3.92, .16, '44484a')
          c.cyl(x + .6, -.44, height + .66, .59, 1.18, '857260')
          c.rod([x-.7,-.2],[x-.7,-.2],height,.045,'494d50',height+1.44)
          c.rod([x-1.1,-.24],[x-.29,-.14],height+1.23,.031,'494d50')
          for (let col = -1; col <= 1; col++) for (let row = 0; row < 3; row++) {
            c.box(x + col * .97, 1.87, 1.08 + row * .93, .54, .06, .58, '39363a')
            c.box(x + col * .97, 1.91, 1.08 + row * .93, .43, .045, .47,
              (col + row + n) % 2 ? 'e8aa68' : '516664', 0, (col + row + n) % 2 ? 1 : 0)
            if (col) c.box(x + col * 1.06, 1.94, 1.08 + row * .93, .14, .036, .47, '9a6c61')
          }
          c.rod([x + 1.49, 2.02], [x + 1.49, 2.02], .66, .058, '43454a', height)
          for (let j = 0; j < 8; j++) c.box(x + 1.49, 2.03, .7 + j * .39, .49, .11, .065, '43454a')
        }
        c.rod([0, 1.9], [8.3, 2.1], 3.7, .052, '3c4046', 3.2)
        c.rod([0, 1.9], [8.3, 1.91], 3.23, .037, '424448', 3.12)
        place(c, scene, -3, 2, .08, 1.3)
        kiosk(c, 'a55447')
        place(c, scene, 2.1, 2.3, -.05, 1.4)
        kiosk(c, '537966')
        crate(c, 1, -.33, 'a57653')
        place(c, scene, 7, 1.4)
        c.put('r', 0, 0, .85, 1.85, 1.1, .95, '6a716d')
        c.box(-1.05, .2, .15, .75, .7, .3, '6a644e')
        break
      case 'old-gotham':
        for (const side of [-1, 1]) {
          place(c, scene, side * 5.4, -.4)
          c.box(0, 0, .29, .73, .71, .58, '787979')
          c.ball(0, 0, .76, .64, .32, .58, '565c60')
          c.ball(0, .18, 1.04, .35, .48, .31, '565c60')
        }
        break
      case 'financial':
        place(c, scene, 6, 0)
        c.box(0, 0, .58, 1.1, .8, 1.16, '3f4449')
        c.box(0, 0, 1.27, 1.2, .88, .2, '7b806f')
        c.box(0, .43, .91, .62, .067, .54, 'e3bb83', 0, 1)
        break
      case 'mile':
        place(c, scene, -9, .4, -.16, 1.56)
        kiosk(c, 'b34749')
        place(c, scene, 8.5, 3, .26, 1.36)
        kiosk(c, '467d79')
        for (let i = -2; i <= 2; i++) {
          c.rod([i * .22, 0], [i * .22, 0], 1.8, .022, '6e6158', 2.5 + i * .11)
          c.ball(i * .22, 0, 2.53 + i * .11, .21, .19, .29, ['db6652','e6b949','5b8d91'][Math.abs(i) % 3])
        }
        break
      case 'arkham':
      case 'blackgate':
        for (const side of [-1, 1]) {
          place(c, scene, side * 5.4, 2)
          c.cyl(0, 0, 1.34, .11, 2.68, '4b5154')
          c.box(0, .17, 2.63, .39, .36, .26, '535d60')
          c.box(0, .36, 2.63, .32, .035, .22, 'dbe5d8', 0, 1)
        }
        break
      case 'harbor':
        place(c, scene, 0, .2)
        crate(c, .35, .1, 'b68657')
        crate(c, -.66, -.81, '8e6c53')
        crate(c, .25, -.63, 'a7815d')
        break
      case 'bristol':
        for (const x of [-7, 7]) {
          place(c, scene, x, 2)
          c.box(0, 0, .36, 1.1, 1.06, .72, '8b795e')
          c.ball(0, 0, 1.03, 1.45, 1.36, 1.68, '496349')
        }
        break
    }
  }
  // A small sheltered spot beside the Copper trestle in Burnley.
  c.at(397, 355.9, .46, 1, 15.3)
  c.baseHeight = .74
  c.put('r', 0, 0, .64, 1.75, 1.19, .74, '66716a')
  c.box(.32, .66, .065, .86, .42, .13, 'a18f74')
  c.box(-.84, .49, .21, .42, .35, .42, '705b49')
  c.at()
  c.baseHeight = 0
}

export function districtLife(c: Clay, t: number, z: number, cx: number, cy: number) {
  if (z < 14.6) return
  const span = 660 * 2 ** (13 - z)
  const night = 1 - U.day.value
  for (const scene of districtScenes) {
    if (Math.hypot(scene.x - cx, scene.y - cy) > span * 2.25 + 14) continue
    function figure(x: number, y: number, angle: number, key: number, walking = true) {
      place(c, scene, x, y, angle, 1.65)
      pedestrian(c, key, t * 9 + key, +walking, z > 16.6, U.rain.value > .2)
    }
    const sway = Math.sin(t * .32)
    switch (scene.kind) {
      case 'park-row':
        figure(-5.4, 1.22, Math.PI, 15, false)
        break
      case 'narrows':
        for (let i = 0; i < 6; i++) figure(i * 1.4 - 3.6 + Math.sin(t * .22 + i) * .72, .85 + i % 2 * 1.2, i % 2 ? 0 : Math.PI, i + 7)
        place(c, scene, -4, -3)
        for (let i = 0; i < 4; i++)
          c.box(1.7 + i * .73, 2.03, 3.23 + .028 * Math.sin(t * 2 + i), .38, .04, .45, ['bc986f','8d4f4b','638488','c5b69a'][i])
        c.box(.02, 1.95, 2.02, .39, .035, .39, Math.sin(t * 6) > 0 ? 'a8cad0' : '748399', 0, 1)
        c.box(3.95 + sway * .11, 1.96, 2.89, .19, .035, .44, '5a5152')
        break
      case 'old-gotham':
        for (const x of [-4.6, 4.5]) {
          place(c, scene, x, 1.4)
          c.baseHeight += .09 + .22 * Math.max(0, sway)
          c.ball(0, 0, .08, .19, .1, .1, '232730')
          c.ball(.081, 0, .135, .072, .065, .074, '262a34')
        }
        break
      case 'financial':
        place(c, scene, 3.3, 2, .1, 1.7)
        motor(c, 1, 0, 1, z > 16, night)
        figure(4.6, 1.47, Math.PI, 3, false)
        figure(-3 + sway * 1.3, 1.98, 0, 14)
        break
      case 'mile':
        for (let i = 0; i < 5; i++) figure(-8 + i * 1.1 + sway * .21, 2.8, -Math.PI / 2, 33 + i, false)
        break
      case 'arkham':
      case 'blackgate': {
        const position = Math.sin(t * .1) * 4
        place(c, scene, position, 5.1, Math.cos(t * .1) < 0 ? Math.PI : 0, 1.85)
        motor(c, scene.kind === 'arkham' ? 3 : 4, position * 4, 0, z > 16, night)
        figure(-4.8 + sway * .55, 2, 0, 17)
        figure(4.6, 2.4, Math.PI, 19, false)
        break
      }
      case 'harbor':
        figure(-1.3 + sway * .65, .34, 0, 23)
        place(c, scene, -.35, .52)
        c.rod([0, 0], [0, 0], 6.6, .054, '454d4f', 3.35 + sway * .72)
        c.box(0, 0, 3.16 + sway * .72, .55, .48, .38, 'a7815d')
        break
      case 'bristol':
        figure(-6.1, 2.15 + sway * .35, Math.PI, 8)
        place(c, scene, 3.9, 3.4, .13, 1.62)
        motor(c, 1, 0, 1, z > 16, night)
        break
    }
  }
  c.at()
  c.baseHeight = 0
}
