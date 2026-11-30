import { describe, expect, it } from 'vitest'
import { proposeDateChange } from '../domain/schedule'
import { schedule } from '../fixtures/course'
import { mockScheduleAssistant } from './scheduleAssistant'

describe('mock schedule assistant', () => {
  it('uses the same date diff as a manual deadline edit', () => {
    expect(mockScheduleAssistant.propose('Move Portfolio critique to 2026-12-08', schedule))
      .toEqual(proposeDateChange(schedule, 'a14', '2026-12-08'))
    expect(mockScheduleAssistant.propose('Push Portfolio critique back 2 days', schedule))
      .toEqual(proposeDateChange(schedule, 'a14', '2026-12-04'))
  })
  it('anchors the snow-day example to the demo week and shifts both affected assignments', () => {
    const request = 'We had a snow day on Tuesday, push everything from Tuesday onward back two days.'
    expect(mockScheduleAssistant.propose(request, schedule)).toEqual([
      ...proposeDateChange(schedule, 'a14', '2026-12-04'),
      ...proposeDateChange(schedule, 'a15', '2026-12-10'),
    ])
  })
  it('excludes the specified date for an after request', () => {
    expect(mockScheduleAssistant.propose('Push everything after 2026-12-02 by 1 day', schedule))
      .toEqual(proposeDateChange(schedule, 'a15', '2026-12-09'))
  })
  it('rejects invalid dates, unknown assignments, and unsupported actions', () => {
    expect(() => mockScheduleAssistant.propose('Move Portfolio critique to 2026-02-29', schedule)).toThrow()
    expect(() => mockScheduleAssistant.propose('Move Unknown to 2026-12-08', schedule)).toThrow()
    expect(() => mockScheduleAssistant.propose('Grade the final exam', schedule)).toThrow()
  })
})
