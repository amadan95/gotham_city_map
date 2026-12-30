import { openBrowser } from './browser.mjs'
import { createServer } from 'vite'
import { writeFile, mkdir } from 'node:fs/promises'
import { cast, heroCount } from '../src/cast.ts'
import assert from 'node:assert/strict'
const server = await createServer({ server: { host: '127.0.0.1', port: 5330 }, logLevel: 'error' })
await server.listen()
const b = await openBrowser(),
  page = await b.newPage({ viewport: { width: 1080, height: 1080 } }),
  errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
try {
  await page.goto(server.resolvedUrls.local[0] + '?capture&portraits')
  await page.waitForFunction(() => window.atlas)
  await page.evaluate(() => document.fonts.ready)
  await mkdir('shots/cast', { recursive: true })
  const portraits = []
  for (let i = 0; i < cast.length; i++) {
    const url = await page.evaluate((i) => {
      window.atlas.portrait(i)
      return document.querySelector('#map canvas').toDataURL('image/png')
    }, i)
    portraits.push(url)
    await writeFile('shots/cast/' + cast[i].name + '.png', Buffer.from(url.split(',')[1], 'base64'))
  }
  const sheet = await page.evaluate(
    async ({ portraits, cast, heroCount }) => {
      const canvas = document.createElement('canvas'),
        g = canvas.getContext('2d')
      canvas.width = 2080
      canvas.height = 1372
      const color = g.createLinearGradient(0, 0, 0, canvas.height)
      color.addColorStop(0, '#1e2b48')
      color.addColorStop(1, '#11172c')
      g.fillStyle = color
      g.fillRect(0, 0, canvas.width, canvas.height)
      g.fillStyle = '#ffbc72'
      g.font = '600 30px Fredoka'
      g.letterSpacing = '6px'
      g.fillText('GOTHAM CITY IN CLAY', 70, 78)
      g.fillStyle = '#fff0ce'
      g.font = '600 76px Fredoka'
      g.letterSpacing = '0px'
      g.fillText('Street patrol', 66, 165)
      for (let i = 0; i < cast.length; i++) {
        const img = new Image()
        img.src = portraits[i]
        await img.decode()
        const col = '#' + cast[i].trim
        const row = i < heroCount ? 0 : 1,
          r = row ? 390 : 514
        const x =
            60 +
            ((i - (row ? heroCount : 0) + 0.5) * (canvas.width - 120)) /
              (row ? cast.length - heroCount : heroCount),
          y = row ? 1170 : 630
        const glow = g.createRadialGradient(x, y - r * 0.4, 0, x, y - r * 0.4, r * 0.49)
        glow.addColorStop(0, col + '31')
        glow.addColorStop(1, col + '00')
        g.fillStyle = glow
        g.fillRect(x - r * 0.5, y - r, r, r * 1.13)
        g.fillStyle = '#080f1f99'
        g.beginPath()
        g.ellipse(x, y, r * 0.207, r * 0.039, 0, 0, Math.PI * 2)
        g.fill()
        g.drawImage(img, x - r / 2, y - r * 0.87, r, r)
        g.textAlign = 'center'
        g.font = '600 38px Fredoka'
        g.fillStyle = '#fff4e2'
        g.fillText(cast[i].name, x, y + 75)
        g.font = '500 28px Fredoka'
        g.fillStyle = col
        g.fillText(
          [
            'Dark Knight',
            'Gotham guardian',
            'Boy Wonder',
            'GCPD',
            'Laughing gas',
            'Jewel heist',
            'Vault break-in',
            'Power cut',
            'Frozen water main',
            'Barricade breach',
          ][i],
          x,
          y + 115,
        )
      }
      return canvas.toDataURL('image/png')
    },
    { portraits, cast, heroCount },
  )
  await writeFile('shots/street-patrol.png', Buffer.from(sheet.split(',')[1], 'base64'))
  console.log('Rendered', cast.length, 'portraits and cast sheet')
  assert.deepEqual(errors, [])
} finally {
  await b.close()
  await server.close()
}
