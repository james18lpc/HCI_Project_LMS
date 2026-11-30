import type { ScheduleItem } from './types'

export function shiftDate(date: string, days: number) {
  const value = new Date(date + 'T00:00:00Z')
  value.setUTCDate(value.getUTCDate() + days)
  return value.toISOString().slice(0, 10)
}

export function proposeDateChange(items: ScheduleItem[], rootId: string, newDate: string) {
  const root = items.find(item => item.id === rootId)
  if (!root || newDate === root.date) return []
  const delta = (Date.parse(newDate) - Date.parse(root.date)) / 86400000
  const affected = new Set<string>()
  const queue = [rootId]
  while (queue.length) {
    const id = queue.pop()!
    if (affected.has(id)) continue
    affected.add(id)
    for (const item of items) if (item.dependsOn === id) queue.push(item.id)
  }
  return items.filter(item => affected.has(item.id)).map(item => ({
    id: item.id, before: item.date, after: shiftDate(item.date, delta),
  }))
}
