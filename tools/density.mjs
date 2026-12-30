import { openBrowser } from './browser.mjs'
import { mkdir } from 'node:fs/promises'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const server = await createServer({ server: { host: '127.0.0.1', port: 5236 }, logLevel: 'error' })
await server.listen()
const root = server.resolvedUrls.local[0],
  b = await openBrowser(),
  errors = []
const path = 'shots/density'
await mkdir(path, { recursive: true })
try {
  const names = process.argv.slice(2)
  const views = {
    opening: 'view=modern',
    future: 'view=beyond',
    walled: 'view=city',
    islands: 'view=knight',
    panessa: 'view=knight&place=panessa',
    panessawide:
      'view=knight&x=550.94&y=677.26&z=13.277&bearing=0.240&pitch=16.00&time=night&weather=rain&place=panessa',
    winter: 'view=rises',
    noir: 'view=btas',
    blackout: 'view=year-one',
    orange: 'view=begins',
    winterstreet: 'view=rises&x=695&y=676&z=17.75&pitch=12&bearing=.22',
    oldtown: 'view=modern&x=501&y=914&z=17.43&pitch=15&bearing=.31',
    chinatown: 'view=modern&x=335&y=868&z=17.86&time=golden+hour&pitch=14&bearing=-.3',
    mile: 'view=modern&place=mile',
    pier: 'view=modern&x=735&y=329&z=16.92&time=golden+hour&bearing=-.55&pitch=14',
    yards: 'view=modern&x=295&y=993&z=17.6&time=day&pitch=13&bearing=-.31',
    airport: 'view=modern&place=airport&time=day',
    blackgate: 'view=modern&place=blackgate&time=day',
    arkham: 'view=modern&place=arkham',
    manor: 'view=modern&place=manor&time=day',
    estate: 'view=modern&x=349&y=97&z=16.5&time=day&pitch=11&bearing=.26',
    mansion: 'view=rises&place=manor',
    waterfront: 'view=modern&x=688&y=1078&z=15.36&time=golden+hour&pitch=16&bearing=-.34',
    works: 'view=modern&place=ace&time=golden+hour',
    knight: 'view=knight&place=ace',
    refinery: 'view=knight&x=859&y=854&z=15.66&time=day&weather=clear&bearing=-.33&pitch=14',
    wonder: 'view=city&place=wonder',
    flash: 'view=modern&x=551&y=821&z=17.6&time=night',
    frozen: 'view=city&place=mile',
    full: 'view=modern&x=464&y=624&z=12.17',
    civic:
      'view=modern&x=551.00&y=950.98&z=12.833&bearing=0.000&pitch=0.00&time=blue+hour&weather=clear&place=gcpd',
    bowery: 'view=modern&x=342&y=589&z=15.7&time=golden+hour',
    diamond: 'view=modern&x=619&y=534&z=15.34&bearing=-.45&pitch=14',
    district: 'view=modern&x=637&y=593&z=14.92&bearing=-.21&pitch=9',
    east: 'view=modern&x=703&y=574&z=17.1&time=day&pitch=13&bearing=-.27',
    avenue: 'view=modern&x=699&y=673&z=16.63&time=golden+hour&pitch=11&bearing=.27',
    theater: 'view=modern&place=monarch',
    street: 'view=modern&x=695&y=677.75&z=19.68&time=day&bearing=-.12',
    station: 'view=modern&place=station',
    wayne: 'view=modern&place=wayne',
    old: 'view=modern&place=old&time=day',
    heights: 'view=modern&x=451&y=297&z=15.21&time=day&bearing=-.14',
    south: 'view=modern&x=430&y=866&z=14.33&time=day&pitch=8',
    mainland: 'view=modern&x=129&y=436&z=14.28&time=day',
    port: 'view=modern&x=319&y=970&z=15.6&time=day',
    park: 'view=modern&x=452&y=558&z=15.29&time=day',
    alley: 'view=modern&place=alley',
    gotham: 'view=modern&x=389.21&y=561.94&z=12.099&time=blue+hour',
    midday: 'view=modern&time=day',
    gcpd: 'view=modern&place=gcpd',
    bridge: 'view=modern&x=598&y=742&z=16.12&pitch=15&time=day&bearing=-.61',
    docks: 'view=modern&x=634&y=948&z=15.52&time=day&bearing=-.14',
    block: 'view=modern&x=696&y=676&z=17.33&time=blue+hour',
    night: 'view=modern&x=608&y=539&z=14.46&pitch=14&time=night&weather=rain',
    parkrow: 'view=modern&x=695&y=675&z=15.55&time=day',
    rooftops: 'view=modern&x=333&y=596&z=18&pitch=15&time=golden+hour&bearing=-.29',
    transit: 'view=modern&x=581&y=655&z=16.82&time=day&pitch=12',
  }
  const mobile = names.includes('--mobile')
  if (mobile) {
    // Fit the long axis of each waterfront ensemble inside the narrow frame.
    views.pier = 'view=modern&x=736&y=331&z=15.79&time=golden+hour&bearing=-.72&pitch=12'
    views.yards = 'view=modern&x=295&y=993&z=16.28&time=day&pitch=13&bearing=-.31'
    views.street = 'view=modern&x=695&y=677.42&z=18.57&time=day&bearing=-.12'
  }
  const page = await b.newPage(
    mobile
      ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }
      : { viewport: { width: 1440, height: 900 } },
  )
  page.on('console', (m) => {
    if (m.type() === 'error') {
      console.log(m.text())
      errors.push(m.text())
    }
  })
  page.on('pageerror', (e) => {
    console.log(e)
    errors.push(e.message)
  })
  for (const [name, params] of Object.entries(views)) {
    if (names.filter((n) => n !== '--mobile').length && !names.includes(name)) continue
    const start = Date.now()
    await page.goto(root + '?' + params)
    await page.waitForFunction(() => window.atlas, undefined, { timeout: 6500 })
    await page.evaluate(() => document.fonts.ready)
    const time = Date.now() - start
    await page.waitForTimeout(params.includes('place=') ? 1640 : 480)
    const result = await page.evaluate(() => {
      const s = window.atlas.state()
      return {
        id: s.id,
        lots: s.buildings,
        labels: s.labels.length,
        tiles: s.tiles,
        geometries: s.geometries,
      }
    })
    console.log(name, time + ' ms', result)
    assert.equal(result.id, new URLSearchParams(params).get('view'))
    assert.ok(result.lots > (result.id === 'modern' ? 20000 : 5000))
    await page.screenshot({ path: path + '/' + (mobile ? 'mobile-' : '') + name + '.jpg', quality: 94 })
    assert.deepEqual(errors, [])
  }
} finally {
  await b.close()
  await server.close()
}
