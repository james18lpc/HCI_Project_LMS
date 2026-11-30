import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { GradePolicy, GradeRecord, Rubric, ScheduleItem } from '../domain/types'
import { validWeights } from '../domain/grades'
import { basePolicy, courseHolidays, gradeRecords, schedule } from '../fixtures/course'
import { applyDates, getScheduleConflicts, isDate, type DateChange, type ScheduleAuditEntry, type ScheduleProposal } from '../domain/schedule'
import { replaceRecords, type ReleaseChange } from '../domain/release'
import { appendReply, type InboxThread } from '../domain/inbox'
import { courseStaff, inboxThreads } from '../fixtures/inbox'

export type GradeActivity = {
  assignmentId: string
  time: string
  message: string
  details: string[]
}

type DemoState = {
  draft: GradePolicy
  released: GradePolicy
  studentId: string
  records: GradeRecord[]
  customRubrics: Record<string, Rubric>
  posting: 'hold' | 'automatic'
  rationale: boolean
  activity: GradeActivity[]
  schedule: ScheduleItem[]
  scheduleAudit: ScheduleAuditEntry[]
  inbox: InboxThread[]
  updateThread: (id: string, change: Partial<Pick<InboxThread, 'owner' | 'status'>>) => void
  sendReply: (id: string, author: string, body: string, revision: number) => boolean
  approveSchedule: (proposal: ScheduleProposal, approved: DateChange[]) => boolean
  setPosting: (mode: DemoState['posting']) => void
  toggleRationale: () => void
  addRubric: (id: string, rubric: Rubric) => void
  commitGrades: (assignmentId: string, draft: GradeRecord | null, changes: ReleaseChange[], message: string, details: string[]) => void
  edit: (change: Partial<GradePolicy>) => void
  selectStudent: (id: string) => void
  release: () => void
  reset: () => void
}
const initial = () => ({
  draft: structuredClone(basePolicy), released: structuredClone(basePolicy), studentId: 's1',
  records: gradeRecords, customRubrics: {}, posting: 'hold' as const, rationale: false, activity: [],
  schedule, scheduleAudit: [],
  inbox: inboxThreads,
})
export const useDemo = create<DemoState>()(persist((set, get) => ({
  ...initial(),
  updateThread: (id, change) => set(state => ({
    inbox: state.inbox.map(thread => thread.id === id ? { ...thread, ...change, revision: thread.revision + 1 } : thread),
  })),
  sendReply: (id, author, body, revision) => {
    const thread = get().inbox.find(item => item.id === id)
    if (!thread || !courseStaff.includes(author)) return false
    const reply = appendReply(thread, author, body, revision, new Date().toISOString())
    if (!reply) return false
    set(state => ({ inbox: state.inbox.map(item => item.id === id ? reply : item) }))
    return true
  },
  approveSchedule: ({ base, ...proposal }, approved) => {
    const current = get().schedule
    const proposedById = new Map(proposal.proposed.map(change => [change.id, change]))
    const stale = current.length !== base.length || current.some((item, index) => item.id !== base[index].id || item.date !== base[index].date)
    if (stale || approved.length === 0 || new Set(approved.map(change => change.id)).size !== approved.length
      || approved.some(change => proposedById.get(change.id)?.before !== change.before
        || change.after === change.before || !isDate(change.after))) return false
    set(state => ({
      schedule: applyDates(current, approved),
      scheduleAudit: [{
        ...proposal,
        approved,
        conflicts: getScheduleConflicts(current, approved, courseHolidays),
        time: new Date().toISOString(),
      }, ...state.scheduleAudit],
    }))
    return true
  },
  setPosting: posting => set({ posting }),
  toggleRationale: () => set(state => ({ rationale: !state.rationale })),
  addRubric: (id, rubric) => set(state => ({ customRubrics: { ...state.customRubrics, [id]: rubric } })),
  commitGrades: (assignmentId, draft, changes, message, details) => set(state => {
    const replacements = draft ? [draft] : []
    replacements.push(...changes.map(change => change.after))
    return {
      records: replaceRecords(state.records, replacements),
      activity: [{ assignmentId, time: new Date().toISOString(), message, details }, ...state.activity],
    }
  }),
  edit: change => set(state => ({ draft: { ...state.draft, ...change } })),
  selectStudent: studentId => set({ studentId }),
  release: () => {
    if (validWeights(get().draft)) set({ released: structuredClone(get().draft) })
  },
  reset: () => set(initial()),
}), { name: 'course-hub-demo-v1' }))
