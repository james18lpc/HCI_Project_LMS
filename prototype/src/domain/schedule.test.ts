import { describe, expect, it } from 'vitest'
import { courseHolidays, schedule } from '../fixtures/course'
import { applyDates, getScheduleConflicts, proposeDateChange, shiftDate } from './schedule'

describe('proposed date propagation', () => {
  it('moves the entire dependency chain while preserving offsets and the original dates', () => {
    const linked = schedule.map(item => item.id === 'a1-reminder' ? { ...item, dependsOn: 'a1-calendar' } : item)
    const changes = proposeDateChange(linked, 'a1', '2026-08-30')
    expect(changes.map(change => change.id)).toEqual(['a1', 'a1-page', 'a1-module', 'a1-calendar', 'a1-announcement', 'a1-reminder'])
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
  it('flags weekend, holiday, and another assignment with the same due date', () => {
    const weekend = getScheduleConflicts(schedule, proposeDateChange(schedule, 'a14', '2026-12-05'), courseHolidays)
    expect(weekend).toContainEqual(expect.objectContaining({ id: 'a14', kind: 'Weekend' }))
    const holiday = getScheduleConflicts(schedule, proposeDateChange(schedule, 'a14', '2026-11-26'), courseHolidays)
    expect(holiday).toContainEqual(expect.objectContaining({ id: 'a14', kind: 'Holiday' }))
    const overlap = getScheduleConflicts(schedule, proposeDateChange(schedule, 'a14', '2026-12-08'), courseHolidays)
    expect(overlap).toContainEqual(expect.objectContaining({ id: 'a14', kind: 'Overlap', message: expect.stringContaining('Final exam') }))
  })
  it('flags ordering against a skipped reminder and applies only selected, edited dates', () => {
    const proposal = proposeDateChange(schedule, 'a14', '2026-11-30')
    const approved = proposal.filter(change => change.id !== 'a14-reminder')
      .map(change => change.id === 'a14-announcement' ? { ...change, after: '2026-11-25' } : change)
    expect(getScheduleConflicts(schedule, approved, courseHolidays)).toContainEqual(expect.objectContaining({
      id: 'a14', kind: 'Ordering', message: expect.stringContaining('reminder'),
    }))
    const published = applyDates(schedule, approved)
    expect(published.find(item => item.id === 'a14')?.date).toBe('2026-11-30')
    expect(published.find(item => item.id === 'a14-announcement')?.date).toBe('2026-11-25')
    expect(published.find(item => item.id === 'a14-reminder')?.date).toBe('2026-12-01')
    expect(schedule.find(item => item.id === 'a14')?.date).toBe('2026-12-02')
  })
})
