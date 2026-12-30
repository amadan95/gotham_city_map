import { execFileSync } from 'node:child_process'
const sample = process.argv.includes('--sample'),
  films = ['', '--worlds', '--patrol', '--portrait']
for (const flag of films) {
  const args = ['tools/capture.mjs']
  if (flag) args.push(flag)
  if (sample) args.push('--sample')
  execFileSync(process.execPath, args, { stdio: 'inherit' })
}
if (!sample)
  execFileSync(
    process.execPath,
    [
      'tools/check-video.mjs',
      'gotham-rewind.mp4',
      'gotham-worlds.mp4',
      'gotham-patrol.mp4',
      'gotham-rewind-portrait.mp4',
    ],
    { stdio: 'inherit' },
  )
