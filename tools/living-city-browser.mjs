import assert from 'node:assert/strict'
import { openBrowser } from './browser.mjs'
import { bankCalls } from '../src/incident-scenes.ts'

const browser = await openBrowser()
const file = new URL('../Gotham City in Clay.html', import.meta.url)
const seed = 567
const [bank] = bankCalls(250, seed)

function scene(params) {
  const url = new URL(file)
  url.hash = '?' + new URLSearchParams(params)
  return url.href
}
async function ready(page) {
  await page.waitForFunction(() => window.atlas && !atlas.state().flying && !atlas.state().next)
  return page.evaluate(() => atlas.state())
}
function errorsFor(page) {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (event) => {
    if (event.type() === 'error') errors.push(event.text())
  })
  return errors
}

async function observe(mobile) {
  const viewport = mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 }
  const page = await browser.newPage({ viewport, isMobile: mobile, hasTouch: mobile, offline: true })
  const errors = errorsFor(page)
  const samples = [0, 12, 25, 29, 40, 63, 98, 125, 155, 210, 270, 300]
  try {
    for (const [name, x, y, weather] of [
      ['Park Row', 474, 535, 'rain'], ['Harbor', 598, 727, 'fog'], ['Bristol', 110, 106, 'clear'],
    ]) {
      await page.goto('about:blank')
      await page.goto(scene({view:'greater-gotham',capture:'1',x,y,z:mobile?16.7:17.9,pitch:24,
        time:'blue hour',weather}))
      const start = await ready(page)
      const frames = []
      for (const t of samples) {
        const state = await page.evaluate((time) => {
          atlas.step(time * 30)
          return atlas.state()
        }, t)
        assert.equal(state.t,t)
        assert.equal(state.cityTime,t)
        assert.deepEqual(state.camera,start.camera)
        assert.ok(state.population.people > 800)
        frames.push(state.moving.map(({id,x,y}) => [id,x,y]))
      }
      assert.ok(frames.some((positions,index) => index>0 && JSON.stringify(positions)!==JSON.stringify(frames[0])),name)
      console.log(name, viewport.width, 'five minutes sampled with a fixed camera')
    }
    assert.deepEqual(errors,[])
  } finally {
    await page.close()
  }
}

async function verifyControls() {
  const page = await browser.newPage({ viewport:{width:1440,height:900},offline:true,reducedMotion:'reduce' })
  const errors = errorsFor(page)
  try {
    await page.addInitScript(({seed,elapsed}) => {
      if (location.protocol !== 'file:' || sessionStorage.livingCheck) return
      sessionStorage.livingCheck = '1'
      localStorage.setItem('gotham-living-city-v1',JSON.stringify({
        version:1,seed,elapsed,savedAt:Date.now()-60_000,events:[],
      }))
    },{seed,elapsed:bank.startsAt+23-60})
    await page.goto(scene({view:'greater-gotham',time:'blue hour',weather:'rain'}))
    const initial = await ready(page)
    assert.ok(initial.cityTime >= bank.startsAt+23 && initial.cityTime < bank.startsAt+27)
    assert.ok(await page.locator('#gcpd-scanner').isHidden())
    assert.equal(initial.soundscape.state,'off')

    await page.click('#settings')
    await page.click('[data-do="scanner"]')
    await page.waitForFunction(() => document.querySelector('#scanner-status').textContent.includes('responding'))
    assert.deepEqual((await ready(page)).camera,initial.camera)
    await page.click('#scanner-locate')
    await ready(page)
    assert.ok((await ready(page)).camera[2]>16)
    await page.click('#scanner-return')
    assert.deepEqual((await ready(page)).camera,initial.camera)

    await page.click('#settings')
    await page.click('[data-do="soundscape"]')
    await page.waitForFunction(() => atlas.state().soundscape.sources===10 && atlas.state().soundscape.lounge)
    await page.keyboard.press('Escape')
    await page.click('#tour')
    await page.waitForFunction(() => atlas.state().tour && document.querySelector('#gcpd-scanner').hidden)
    await page.keyboard.press('Escape')
    assert.equal((await ready(page)).tour,'')
    const paused = (await ready(page)).cityTime
    await page.waitForTimeout(180)
    assert.equal((await ready(page)).cityTime,paused)
    await page.evaluate(() => { atlas.options.pause=false })
    await page.waitForFunction((t) => atlas.state().cityTime > t+.2, paused)
    await page.goto('about:blank')
    await page.goto(scene({view:'greater-gotham'}))
    assert.ok((await ready(page)).cityTime > initial.cityTime)
    assert.deepEqual(errors,[])
    console.log('Offline reopen, scanner, sound, tour and pause passed')
  } finally {
    await page.close()
  }
}

async function performance(mobile) {
  const viewport = mobile ? {width:390,height:844} : {width:1440,height:900}
  const page = await browser.newPage({viewport,offline:true})
  try {
    for (const [label, params] of [
      ['atlas', {}],
      ['district',{x:481,y:543,z:15.5}],
      ['street',{place:'monarch'}],
    ]) {
      await page.goto('about:blank')
      await page.goto(scene({view:'greater-gotham',...params}))
      await ready(page)
      const p95 = await page.evaluate(async () => {
        const gaps = []
        let last = 0
        for (let i=0;i<140;i++) {
          const current = await new Promise(requestAnimationFrame)
          if (i >= 20) gaps.push(current-last)
          last = current
        }
        gaps.sort((a,b)=>a-b)
        return gaps[Math.ceil(.95*gaps.length)-1]
      })
      assert.ok(Number.isFinite(p95) && p95>0)
      console.log(viewport.width,label,'p95',p95.toFixed(1),'ms')
    }
  } finally {
    await page.close()
  }
}

try {
  for (const mobile of [false,true]) await observe(mobile)
  await verifyControls()
  for (const mobile of [false,true]) await performance(mobile)
  console.log('Living Gotham browser checks passed')
} finally {
  await browser.close()
}
