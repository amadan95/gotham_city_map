import { openBrowser } from './browser.mjs'
import { createServer } from 'vite'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { writeFile, mkdir, rename } from 'node:fs/promises'
const args = process.argv.slice(2),
  portrait = args.includes('--portrait'),
  sample = args.includes('--sample'),
  patrol = args.includes('--patrol'),
  alt = args.includes('--worlds')
const slug = patrol ? 'patrol' : alt ? 'worlds' : 'rewind',
  fps = 30,
  width = 1080,
  height = portrait ? 1920 : 1080
const file = 'gotham-' + slug + (portrait ? '-portrait' : '') + '.mp4'
const recording = file.replace('.mp4', '.part.mp4')
const server = await createServer({ server: { host: '127.0.0.1', port: 5270 }, logLevel: 'error' })
await server.listen()
const browser = await openBrowser(),
  page = await browser.newPage({
    viewport: portrait ? { width: 540, height: 960 } : { width, height },
    deviceScaleFactor: portrait ? 2 : 1,
  })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
const encoder =
  process.env.FFMPEG ||
  (process.platform === 'darwin' && process.arch === 'arm64'
    ? 'node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg'
    : 'ffmpeg')
const proc = sample
  ? null
  : spawn(
      encoder,
      [
        '-y',
        '-loglevel',
        'error',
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
        recording,
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    )
const finished = proc ? once(proc, 'exit') : null
try {
  await page.goto(server.resolvedUrls.local[0] + '?capture=1&tour=' + slug)
  await page.waitForFunction(() => window.atlas)
  await page.evaluate(() => document.fonts.ready)
  const cdp = await page.context().newCDPSession(page)
  await mkdir('shots/frames', { recursive: true })
  const checkpoints = patrol
    ? Array.from({ length: 5 }, (_, i) => [i * 210 + 56, i * 210 + 113, i * 210 + 165]).flat()
    : alt
      ? [81, 268, 432, 610, 799, 979, 1160, 1350]
      : [15, 155, 192, 290, 441, 505, 522, 659, 776, 848, 895, 914, 1020, 1148]
  for (let i = 0; i < (patrol ? 1050 : alt ? 1440 : 1149); i++) {
    if (sample && i % 6 && !checkpoints.includes(i)) continue
    await page.evaluate((n) => window.atlas.step(n), i)
    if (errors.length) throw Error(errors.join('\n'))
    if (sample && !checkpoints.includes(i)) continue
    const data = portrait
      ? await page.screenshot({ type: 'jpeg', quality: 96, scale: 'device' })
      : Buffer.from(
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
    if (i === 0) {
      const dimensions = await page.evaluate(async (str) => {
        const img = new Image()
        img.src = 'data:image/jpeg;base64,' + str
        await img.decode()
        return [img.naturalWidth, img.naturalHeight]
      }, data.toString('base64'))
      if (dimensions[0] !== width || dimensions[1] !== height)
        throw Error('Unexpected capture size ' + dimensions)
      console.log('Verified first frame', dimensions)
    }
    if (checkpoints.includes(i))
      await writeFile(
        'shots/frames/' + slug + (portrait ? '-portrait' : '') + '-' + String(i).padStart(4, '0') + '.jpg',
        data,
      )
    if (proc && !proc.stdin.write(data)) await once(proc.stdin, 'drain')
    if (i % 120 === 0) console.log(file, i, new Date().toISOString())
  }
  if (proc) {
    proc.stdin.end()
    const [code] = await finished
    if (code) throw Error('Encoder exited ' + code)
    await rename(recording, file)
  }
  console.log('Finished', sample ? 'samples' : file)
} finally {
  proc?.stdin.end()
  await browser.close()
  await server.close()
}
