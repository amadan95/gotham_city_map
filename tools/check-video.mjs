import { spawn, execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const apple = process.platform === 'darwin' && process.arch === 'arm64'
const exe = (name) =>
  process.env[name.toUpperCase()] ||
  (apple ? 'node_modules/@' + name + '-installer/darwin-arm64/' + name : name)
for (const file of process.argv.slice(2)) {
  const {
    streams: [s],
  } = JSON.parse(
    execFileSync(exe('ffprobe'), [
      '-v',
      'error',
      '-show_streams',
      '-select_streams',
      'v:0',
      '-of',
      'json',
      file,
    ]),
  )
  const survey = file.includes('survey')
  const count = survey ? 1080 : file.includes('patrol') ? 1050 : file.includes('worlds') ? 1440 : 1149
  assert.deepEqual(
    [s.width, s.height, s.codec_name, s.pix_fmt, s.r_frame_rate],
    [survey ? 1920 : 1080, file.includes('portrait') ? 1920 : 1080, 'h264', 'yuv420p', '30/1'],
  )
  assert.ok(Math.abs(+s.duration - count / 30) < 0.001)
  const child = spawn(
    exe('ffmpeg'),
    ['-v', 'error', '-i', file, '-vf', 'scale=96:96', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'],
    { stdio: ['ignore', 'pipe', 'inherit'] },
  )
  let data = Buffer.alloc(0),
    previous,
    frames = 0,
    minimum = 255,
    streak = 0,
    worst = 0
  for await (const buf of child.stdout) {
    data = Buffer.concat([data, buf])
    while (data.length >= 9216) {
      const frame = data.subarray(0, 9216)
      let sum = 0,
        square = 0
      for (let v of frame) {
        sum += v
        square += v * v
      }
      minimum = Math.min(minimum, Math.sqrt(square / frame.length - (sum / frame.length) ** 2))
      streak = previous && previous.equals(frame) ? streak + 1 : 0
      worst = Math.max(streak, worst)
      previous = frame
      data = data.subarray(9216)
      frames++
    }
  }
  console.log(
    file,
    s.codec_name,
    s.pix_fmt,
    s.width,
    s.height,
    s.duration,
    frames,
    'decoded frames, minimum luma deviation',
    minimum.toFixed(2),
    'longest duplicate run',
    worst,
  )
  assert.equal(frames, count)
  assert.ok(minimum > 9)
  assert.ok(worst < 4)
}
