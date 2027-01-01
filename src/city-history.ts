export type CityEvent = {
  id: string
  site: string
  startsAt: number
  endsAt: number
  repairedAt: number
  headline: string
}

type Snapshot = {
  version: 1
  seed: number
  elapsed: number
  savedAt: number
  events: CityEvent[]
}

const key = 'gotham-living-city-v1'
const week = 7 * 24 * 60 * 60
type StorageAccess = Pick<Storage, 'getItem' | 'setItem'>

const validTime = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0

function isEvent(value: unknown): value is CityEvent {
  if (!value || typeof value !== 'object') return false
  const e = value as Partial<CityEvent>
  return typeof e.id === 'string' && typeof e.site === 'string' && typeof e.headline === 'string' &&
    validTime(e.startsAt) && validTime(e.endsAt) && validTime(e.repairedAt) &&
    e.startsAt <= e.endsAt && e.endsAt <= e.repairedAt
}

export class CityHistory {
  elapsed = 0
  seed: number
  storageFailed = false
  private savedAt: number
  private records: CityEvent[] = []
  private readonly storage: StorageAccess | undefined

  constructor(storage: StorageAccess | undefined, now: number, seed: number) {
    this.storage = storage
    this.seed = seed
    this.savedAt = now
    this.storageFailed = !storage
    try {
      const raw = storage?.getItem(key)
      if (raw) {
        const snapshot = JSON.parse(raw) as Partial<Snapshot> | null
        if (snapshot?.version !== 1 || !validTime(snapshot.elapsed) ||
            !validTime(snapshot.seed) || !validTime(snapshot.savedAt) || !Array.isArray(snapshot.events)) return
        this.seed = snapshot.seed
        this.elapsed = snapshot.elapsed + Math.max(0, now - snapshot.savedAt) / 1000
        this.records = snapshot.events.filter(isEvent)
        this.prune()
      }
    } catch {
      this.storageFailed = true
    }
  }

  tick(seconds: number) {
    if (validTime(seconds)) this.elapsed += seconds
  }

  suspend(now: number) {
    this.savedAt = now
    this.save(now)
  }

  resume(now: number) {
    this.tick(Math.max(0, now - this.savedAt) / 1000)
    this.savedAt = now
    this.prune()
  }

  add(event: CityEvent) {
    if (this.records.some((item) => item.id === event.id)) return
    this.records.push(event)
    this.prune()
  }

  get events(): readonly CityEvent[] {
    return this.records
  }

  private prune() {
    this.records = this.records.filter((event) => this.elapsed - event.repairedAt <= week)
      .sort((a, b) => a.startsAt - b.startsAt)
      .slice(-128)
  }

  save(now: number) {
    this.prune()
    const snapshot: Snapshot = {
      version: 1, seed: this.seed, elapsed: this.elapsed, savedAt: now, events: this.records,
    }
    try {
      this.storage?.setItem(key, JSON.stringify(snapshot))
    } catch {
      this.storageFailed = true
    }
  }
}

export function openCityHistory() {
  let storage: StorageAccess | undefined
  try {
    storage = window.localStorage
  } catch {
    // Private contexts can deny access to the storage object itself.
  }
  return new CityHistory(storage, Date.now(), Math.floor(Math.random() * 2 ** 32))
}
