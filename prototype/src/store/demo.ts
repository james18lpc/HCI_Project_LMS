import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { GradePolicy } from '../domain/types'
import { validWeights } from '../domain/grades'
import { basePolicy } from '../fixtures/course'

type DemoState = {
  draft: GradePolicy
  released: GradePolicy
  studentId: string
  edit: (change: Partial<GradePolicy>) => void
  selectStudent: (id: string) => void
  release: () => void
  reset: () => void
}
const initial = () => ({ draft: structuredClone(basePolicy), released: structuredClone(basePolicy), studentId: 's1' })
export const useDemo = create<DemoState>()(persist((set, get) => ({
  ...initial(),
  edit: change => set(state => ({ draft: { ...state.draft, ...change } })),
  selectStudent: studentId => set({ studentId }),
  release: () => {
    if (validWeights(get().draft)) set({ released: structuredClone(get().draft) })
  },
  reset: () => set(initial()),
}), { name: 'course-hub-demo-v1' }))
