import { openBrowser } from './browser.mjs'
import { createServer } from 'vite'
import { spawn, execFileSync } from 'node:child_process'
import { mkdir, writeFile, rename } from 'node:fs/promises'
import { once } from 'node:events'
import assert from 'node:assert/strict'
const sample = process.argv.includes('--sample')
const server = await createServer({ server: { host: '127.0.0.1', port: 5288 }, logLevel: 'error' })
await server.listen()
const b = await openBrowser()
const page = await b.newPage({ viewport: { width: 1920, height: 1080 } }),
  errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
const dir = 'shots/survey'
const output = 'gotham-survey.mp4',
  temporary = 'gotham-survey.part.mp4'
const checkpoints = [20, 105, 196, 245, 339, 417, 472, 547, 638, 680, 771, 839, 905, 995, 1079]
const ffmpeg =
  process.env.FFMPEG ||
  (process.platform === 'darwin' && process.arch === 'arm64'
    ? 'node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg'
    : 'ffmpeg')
let proc
try {
  await mkdir(dir, { recursive: true })
  await page.route('**/survey.html', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: `<!DOCTYPE html>
  <meta charset="utf-8"><link rel="icon" href="data:,"><style>
  @font-face{font-family:Fredoka;font-weight:600;src:url('/node_modules/@fontsource/fredoka/files/fredoka-latin-600-normal.woff2') format('woff2')}
  @font-face{font-family:Fredoka;font-weight:500;src:url('/node_modules/@fontsource/fredoka/files/fredoka-latin-500-normal.woff2') format('woff2')}
  body{margin:0;overflow:hidden;background:#1b2540;color:#fff2d8;font-family:Fredoka;font-weight:500}
  footer{position:fixed;inset:auto 0 0;height:265px;background:linear-gradient(transparent,#10192b30 25%,#10192ba4 76%,#10192bc9);text-shadow:0 2px 5px #111724}
  section{position:absolute;left:76px;bottom:58px}h1{font-weight:600;font-size:53px;letter-spacing:-.7px;margin:0}
  p{font-size:24px;letter-spacing:.4px;margin:6px 0 0;color:#ffe1b6}
  aside{position:fixed;left:calc(100% - 172px);bottom:65px;transform:translateX(-50%);text-align:center;font-size:23px;padding-bottom:12px;border-bottom:4px solid}
  aside:before,aside:after{content:'';position:absolute;bottom:0;width:4px;height:12px;background:currentColor}
  aside:before{left:0}aside:after{right:0}
  </style><main id="map"></main><footer><section><h1>Gotham City</h1><p>Park Row</p></section><aside>1 km</aside></footer>`,
    }),
  )
  await page.goto(server.resolvedUrls.local[0] + 'survey.html')
  await page.evaluate(async () => {
    window.drawSurvey = (await import('/tools/survey-camera.mjs')).frame
    await document.fonts.ready
  })
  assert.deepEqual(errors, [])
  const cdp = await page.context().newCDPSession(page)
  if (!sample)
    proc = spawn(
      ffmpeg,
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        '30',
        '-vcodec',
        'mjpeg',
        '-i',
        'pipe:0',
        '-vf',
        'scale=in_range=full:out_range=limited:out_color_matrix=bt709',
        '-colorspace',
        'bt709',
        '-color_primaries',
        'bt709',
        '-color_trc',
        'bt709',
        '-c:v',
        'libx264',
        '-crf',
        '16',
        '-threads',
        '6',
        '-preset',
        'fast',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        temporary,
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    )
  const finished = proc ? once(proc, 'exit') : null
  for (let n = 0; n < 1080; n++) {
    if (sample && !checkpoints.includes(n)) continue
    const [scene, label] = await page.evaluate((n) => window.drawSurvey(n), n)
    assert.deepEqual(errors, [])
    const data = Buffer.from(
      (
        await cdp.send('Page.captureScreenshot', {
          format: 'jpeg',
          quality: 96,
          fromSurface: true,
          optimizeForSpeed: true,
        })
      ).data,
      'base64',
    )
    if (checkpoints.includes(n)) {
      console.log('Survey', n, 'chapter', scene, label)
      await writeFile(dir + '/' + n + '.jpg', data)
    }
    if (proc && !proc.stdin.write(data)) await once(proc.stdin, 'drain')
  }
  if (proc) {
    proc.stdin.end()
    const [code] = await finished
    assert.equal(code, 0)
    await rename(temporary, output)
    execFileSync(process.execPath, ['tools/check-video.mjs', output], { stdio: 'inherit' })
  }
} finally {
  proc?.stdin.end()
  await b.close()
  await server.close()
}
