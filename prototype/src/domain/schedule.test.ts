import { describe, expect, it } from 'vitest'
import { schedule } from '../fixtures/course'
import { proposeDateChange, shiftDate } from './schedule'

describe('proposed date propagation', () => {
  it('moves the entire dependency chain while preserving offsets and the original dates', () => {
    const linked = schedule.map(item => item.id === 'a1-reminder' ? { ...item, dependsOn: 'a1-calendar' } : item)
    const changes = proposeDateChange(linked, 'a1', '2026-08-30')
    expect(changes.map(change => change.id)).toEqual(['a1', 'a1-module', 'a1-calendar', 'a1-announcement', 'a1-reminder'])
    expect(changes.at(-1)?.after).toBe('2026-08-29')
    expect(linked[0].date).toBe('2026-08-28')
  })
  it('produces no diff for an unchanged date or unknown item', () => {
    expect(proposeDateChange(schedule, 'a1', '2026-08-28')).toEqual([])
    expect(proposeDateChange(schedule, 'unknown', '2026-08-30')).toEqual([])
  })
  it('moves consistently across daylight saving time and month boundaries', () => {
    expect(shiftDate('2026-10-31', 2)).toBe('2026-11-02')
  })
  it('keeps earlier reminders aligned when moving one assignment backward across a month', () => {
    const changes = proposeDateChange(schedule, 'a2', '2026-09-01')
    expect(changes.find(c => c.id === 'a2-announcement')?.after).toBe('2026-08-29')
    expect(changes.find(c => c.id === 'a2-reminder')?.after).toBe('2026-08-31')
    expect(changes.some(c => c.id === 'a1')).toBe(false)
  })
})
