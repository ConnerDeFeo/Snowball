import { get } from './API'
import type { EventBody, EventMeta } from './types/EventsTypes'

export function getEvents(tckr: string): Promise<EventMeta[]> {
  return get<EventMeta[]>(`/events/${tckr}`)
}

export function getEvent(tckr: string, id: string): Promise<EventBody> {
  return get<EventBody>(`/events/${tckr}/${encodeURIComponent(id)}`)
}
