import { alleyAudio, loungeAudio } from './lounge-audio.ts'

type Point = { x: number; y: number }
type Vehicle = Point & { id: string }
type Frame = Point & {
  t: number; z: number; bearing: number; weather: number; regional: boolean; paused: boolean; night?: boolean
  moving: Vehicle[]; siren?: Point; flight?: Point; dispatch: boolean
}
type Level = { gain: number; pan: number }
type Levels = ReturnType<typeof mixSound>
const silent = { gain: 0, pan: 0 }
const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value))

export function mixSound(frame: Frame) {
  const zoom = clamp((frame.z - 13) / 4.3)
  const audible = frame.paused ? 0 : 1
  const nearWeight = zoom * audible
  function by(point: Point | undefined, radius: number, amount: number): Level {
    if (!point) return silent
    const dx = point.x - frame.x, dy = point.y - frame.y
    const d = Math.hypot(dx, dy)
    return {
      gain: nearWeight * amount * (1 - clamp(d / radius)) ** 2,
      pan: clamp((dx * Math.cos(frame.bearing) - dy * Math.sin(frame.bearing)) / 32, -.8, .8),
    }
  }
  function closest(ids: string[]) {
    let nearest: Vehicle | undefined, distance = Infinity
    for (const v of frame.moving) {
      if (!ids.includes(v.id)) continue
      const d = Math.hypot(v.x - frame.x, v.y - frame.y)
      if (d < distance) { distance = d; nearest = v }
    }
    return nearest
  }
  const phase = (frame.t + 6) % 97
  const harborPulse = clamp(1 - Math.abs(phase - 2.8) / 2.7)
  const toll = (frame.t + 22) % 84
  const bellPulse = toll < 2.6 ? Math.exp(-toll * 2.4) : 0
  const radioBurst = frame.dispatch && frame.t % 4.8 < .53 ? .075 : 0
  return {
    wind: {gain: audible * (.034 + .025 * (1 - zoom)), pan: 0},
    rain: {gain: audible * (frame.weather === 1 ? .2 : frame.weather === 3 ? .037 : 0), pan: 0},
    rail: by(closest(['copper','jade','harbor-rail','metro']), 46, .22),
    horn: by(frame.regional ? {x:596,y:726} : {x:533,y:612}, 120, .22 * harborPulse),
    bell: by(frame.regional ? {x:339,y:711} : {x:484,y:644}, 105, .13 * bellPulse),
    siren: by(frame.siren, 210, .09),
    engine: by(frame.flight, 145, .18),
    radio: by(frame.siren, 110, radioBurst),
    jazz: by(frame.regional ? {x:321,y:467} : {x:345,y:550}, 38, .25),
    alley: by(frame.night ? (frame.regional ? {x:488,y:542} : {x:502.5,y:640}) : undefined, 29, .2),
  }
}

type Channel = { gain: GainNode; pan: StereoPannerNode }
type AudioState = 'off' | 'on' | 'unavailable'

export class CitySound {
  state: AudioState = 'off'
  private context?: AudioContext
  private master?: GainNode
  private channels = new Map<keyof Levels, Channel>()
  private siren?: OscillatorNode
  private last = -1
  loungeReady = false
  private alleyClip?: AudioBuffer
  private alleyBus?: BiquadFilterNode
  private lastAlley = -1

  private channel(name: keyof Levels, frequency: number, type: BiquadFilterType) {
    const ctx = this.context!
    const filter = ctx.createBiquadFilter()
    filter.type = type
    filter.frequency.value = frequency
    const gain = ctx.createGain()
    gain.gain.value = 0
    const pan = ctx.createStereoPanner()
    filter.connect(gain).connect(pan).connect(this.master!)
    this.channels.set(name,{gain,pan})
    return filter
  }

  private makeGraph() {
    const ctx = new AudioContext()
    this.context = ctx
    const master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)
    this.master = master
    const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
    const data = noise.getChannelData(0)
    let drift = 0
    for (let i=0;i<data.length;i++) {
      const sample = Math.random()*2-1
      drift = .78*drift + .22*sample
      data[i] = sample*.47+drift*.53
    }
    for (const [id,frequency,filter] of [
      ['wind',190,'lowpass'], ['rain',1600,'highpass'], ['rail',122,'lowpass'], ['radio',2250,'bandpass'],
    ] as const) {
      const source = ctx.createBufferSource()
      source.buffer = noise
      source.loop = true
      source.connect(this.channel(id,frequency,filter))
      source.start()
    }
    for (const [id,f,harmonic,kind,filter] of [
      ['horn',99,150,'sine',390],
      ['bell',375,912,'sine',1860],
      ['siren',640,0,'triangle',1450],
      ['engine',49,73,'sawtooth',165],
    ] as const) {
      const bus = this.channel(id,filter,'lowpass')
      for (const pitch of [f,harmonic]) {
        if (!pitch) continue
        const source = ctx.createOscillator()
        source.type = kind
        source.frequency.value = pitch
        const trim = ctx.createGain()
        trim.gain.value = pitch === f ? .62 : .26
        source.connect(trim).connect(bus)
        source.start()
        if (id === 'siren') this.siren = source
      }
    }
    void this.prepareRecordings(ctx)
  }

  private async prepareRecordings(ctx: AudioContext) {
    try {
      const bytes = Uint8Array.from(atob(loungeAudio), (char) => char.charCodeAt(0))
      const decoded = await ctx.decodeAudioData(bytes.buffer)
      const music = ctx.createBufferSource()
      music.buffer = decoded
      music.loop = true
      music.connect(this.channel('jazz', 970, 'lowpass'))
      music.start()
      this.loungeReady = true
    } catch {
      this.loungeReady = false
    }
    try {
      const bytes = Uint8Array.from(atob(alleyAudio), (char) => char.charCodeAt(0))
      this.alleyClip = await ctx.decodeAudioData(bytes.buffer)
      this.alleyBus = this.channel('alley', 1900, 'lowpass')
    } catch {
      this.alleyClip = undefined
    }
  }

  async enable() {
    try {
      if (!this.context) this.makeGraph()
      await this.context!.resume()
      this.state = 'on'
      this.last = -1
    } catch {
      this.state = 'unavailable'
    }
    return this.state
  }

  disable() {
    this.state = 'off'
    this.quiet()
  }

  quiet() {
    if (this.context && this.master) this.master.gain.setTargetAtTime(0,this.context.currentTime,.054)
  }

  update(frame: Frame) {
    if (this.state !== 'on' || !this.context || !this.master) return
    const now = this.context.currentTime
    if (now - this.last < .085) return
    this.last = now
    this.master.gain.setTargetAtTime(frame.paused ? 0 : .63,now,.08)
    const levels = mixSound(frame)
    const alleySlot = Math.floor(frame.t / 257)
    const alleyPhase = frame.t % 257
    if (this.alleyClip && this.alleyBus && levels.alley.gain > .012 && alleyPhase >= 53 &&
        alleyPhase < 53.4 && alleySlot !== this.lastAlley) {
      const source = this.context.createBufferSource()
      source.buffer = this.alleyClip
      source.connect(this.alleyBus)
      source.start()
      this.lastAlley = alleySlot
    }
    for (const [id,channel] of this.channels) {
      const value = levels[id]
      channel.gain.gain.setTargetAtTime(value.gain,now,.115)
      channel.pan.pan.setTargetAtTime(value.pan,now,.115)
    }
    this.siren?.frequency.setTargetAtTime(655+255*Math.sin(frame.t*4.1),now,.073)
  }

  get sources() { return this.channels.size }
}
