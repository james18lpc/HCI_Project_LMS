export const categories = [
  { id: 'studio', name: 'Studio projects', color: '#7867ba' },
  { id: 'exercises', name: 'Exercises', color: '#579890' },
  { id: 'midterms', name: 'Midterms', color: '#c68b50' },
  { id: 'final', name: 'Final exam', color: '#7498c2' },
] as const

export type Category = typeof categories[number]['id']
export type CategoryValues = Record<Category, number>
export type GradePolicy = {
  weights: CategoryValues
  dropLowest: CategoryValues
  replaceMidterm: boolean
  bonus: number
  individualAdjustments: boolean
}
export type Assignment = {
  id: string
  title: string
  category: Category
  possible: number
  group: boolean
  rubricId?: string
  due: string
}
export type Score = { points: number; adjustment: number }
export type Rubric = { name: string; criteria: { name: string; possible: number }[] }
export type ScoreSource = 'entered' | 'rubric' | 'override'
export type GradeRecord = {
  studentId: string
  assignmentId: string
  draftScore: Score | null
  releasedScore: Score | null
  draftComment: string
  releasedComment: string
  marks?: (number | null)[]
  source?: ScoreSource
}
export type Student = { id: string; name: string; group: number }
export type ScheduleItem = {
  id: string
  title: string
  kind: 'assignment' | 'page' | 'module' | 'calendar' | 'announcement' | 'reminder'
  date: string
  dependsOn?: string
}
