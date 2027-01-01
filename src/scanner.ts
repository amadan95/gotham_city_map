import type { CityEvent } from './city-history.ts'
import { incidentStage } from './incident-scenes.ts'

export function scannerStatus(event: CityEvent | undefined, time: number) {
  if (!event) return undefined
  switch (incidentStage(event, time)) {
    case 'alarm': return 'Alarm at Gotham National Bank'
    case 'dispatch': return 'GCPD responding to Gotham National Bank'
    case 'rescue': return 'Units on scene at Gotham National Bank'
    case 'cleanup': return 'Scene secured at Gotham National Bank'
    default: return undefined
  }
}
