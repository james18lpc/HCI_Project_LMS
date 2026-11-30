import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { GradePolicy, GradeRecord, Rubric } from '../domain/types'
import { validWeights } from '../domain/grades'
import { basePolicy, gradeRecords } from '../fixtures/course'
import { replaceRecords, type ReleaseChange } from '../domain/release'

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
})
export const useDemo = create<DemoState>()(persist((set, get) => ({
  ...initial(),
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
