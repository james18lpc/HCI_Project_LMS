import type { ScheduleItem } from './types'

export type DateChange = { id: string; before: string; after: string }
export type ScheduleConflict = { id: string; kind: 'Weekend' | 'Holiday' | 'Overlap' | 'Ordering'; message: string }
export type ScheduleProposal = {
  source: 'Manual deadline edit' | 'Schedule assistant'
  request: string
  accessed: string
  proposed: DateChange[]
  base: ScheduleItem[]
}
export type ScheduleAuditEntry = Omit<ScheduleProposal, 'base'> & {
  time: string
  approved: DateChange[]
  conflicts: ScheduleConflict[]
}

export function isDate(date: string) {
  const parsed = new Date(date + 'T00:00:00Z')
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date
}

export function shiftDate(date: string, days: number) {
  const value = new Date(date + 'T00:00:00Z')
  value.setUTCDate(value.getUTCDate() + days)
  return value.toISOString().slice(0, 10)
}

export function proposeDateChange(items: ScheduleItem[], rootId: string, newDate: string): DateChange[] {
  const root = items.find(item => item.id === rootId)
  if (!root || !isDate(newDate) || newDate === root.date) return []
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

export function applyDates(items: ScheduleItem[], changes: DateChange[]) {
  const dates = new Map(changes.map(change => [change.id, change.after]))
  return items.map(item => dates.has(item.id) ? { ...item, date: dates.get(item.id)! } : item)
}

export function getScheduleConflicts(items: ScheduleItem[], changes: DateChange[], holidays: Record<string, string>): ScheduleConflict[] {
  const projected = applyDates(items, changes)
  const lookup = new Map(projected.map(item => [item.id, item]))
  const changed = new Set(changes.map(change => change.id))
  const conflicts: ScheduleConflict[] = []
  for (const item of projected) {
    if (changed.has(item.id)) {
      const day = new Date(item.date + 'T00:00:00Z').getUTCDay()
      if (day === 0 || day === 6) conflicts.push({ id: item.id, kind: 'Weekend', message: 'Falls on a weekend.' })
      if (holidays[item.date]) conflicts.push({ id: item.id, kind: 'Holiday', message: 'Falls on ' + holidays[item.date] + '.' })
      if (item.kind === 'assignment') {
        const overlaps = projected.filter(other => other.kind === 'assignment' && other.id !== item.id && other.date === item.date)
        for (const other of overlaps) conflicts.push({ id: item.id, kind: 'Overlap', message: 'Shares a due date with ' + other.title + '.' })
      }
    }
    const parent = item.dependsOn ? lookup.get(item.dependsOn) : undefined
    if (!parent || (!changed.has(item.id) && !changed.has(parent.id))) continue
    const rule = item.kind === 'announcement' || item.kind === 'reminder' ? 'before'
      : item.kind === 'calendar' && parent.kind === 'assignment' ? 'on the same date as' : 'on or before'
    const invalidOrder = rule === 'before' ? item.date >= parent.date
      : rule === 'on the same date as' ? item.date !== parent.date : item.date > parent.date
    if (invalidOrder) conflicts.push({
      id: changed.has(item.id) ? item.id : parent.id,
      kind: 'Ordering',
      message: item.title + ' (' + item.date + ') must be ' + rule + ' ' + parent.title + ' (' + parent.date + ').',
    })
  }
  return conflicts
}
