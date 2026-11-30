import { isDate, proposeDateChange, shiftDate, type DateChange } from '../domain/schedule'
import type { ScheduleItem } from '../domain/types'
import { demoScheduleDate } from '../fixtures/course'

export interface ScheduleAssistant {
  propose(request: string, schedule: ScheduleItem[]): DateChange[]
}

const weekdays = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
function startDate(value: string) {
  if (isDate(value)) return value
  const day = weekdays.indexOf(value)
  if (day < 0) return null
  const today = new Date(demoScheduleDate + 'T00:00:00Z').getUTCDay()
  return shiftDate(demoScheduleDate, (day - today + 7) % 7)
}

export const mockScheduleAssistant: ScheduleAssistant = {
  propose(request, schedule) {
    const text = request.trim().toLowerCase().replace(/[.!?]+$/, '')
    const assignments = schedule.filter(item => item.kind === 'assignment')
    const move = /^move\s+(.+?)\s+to\s+(\d{4}-\d{2}-\d{2})$/.exec(text)
    if (move) {
      const assignment = assignments.find(item => item.title.toLowerCase() === move[1])
      if (!assignment || !isDate(move[2])) throw new Error('Use an exact assignment name and a valid date in YYYY-MM-DD format.')
      return proposeDateChange(schedule, assignment.id, move[2])
    }
    const push = /\bpush\s+(.+?)\s+(?:back\s+)?(?:by\s+)?(\d+|one|two|three|four|five|six|seven)\s+days?$/.exec(text)
    if (!push) throw new Error('Try moving an assignment to a date, or pushing an assignment or date range back by a number of days.')
    const days = /^\d+$/.test(push[2]) ? Number(push[2]) : ['one', 'two', 'three', 'four', 'five', 'six', 'seven'].indexOf(push[2]) + 1
    if (!Number.isInteger(days) || days < 1 || days > 365) throw new Error('Enter a shift between 1 and 365 days.')
    const range = /^everything\s+(from|after)\s+(\S+)(?:\s+onward)?$/.exec(push[1])
    if (range) {
      const start = startDate(range[2])
      if (!start) throw new Error('Use a weekday or a valid date in YYYY-MM-DD format.')
      return assignments.filter(item => range[1] === 'from' ? item.date >= start : item.date > start)
        .flatMap(item => proposeDateChange(schedule, item.id, shiftDate(item.date, days)))
    }
    const assignment = assignments.find(item => item.title.toLowerCase() === push[1])
    if (!assignment) throw new Error('Use an exact assignment name, or specify everything from or after a date.')
    return proposeDateChange(schedule, assignment.id, shiftDate(assignment.date, days))
  },
}

const providers: Record<string, ScheduleAssistant> = { mock: mockScheduleAssistant }
export const scheduleAssistant = providers[import.meta.env.VITE_SCHEDULE_ASSISTANT_PROVIDER ?? 'mock'] ?? mockScheduleAssistant
