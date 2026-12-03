import { shiftDate } from '../domain/schedule'
import type { Assignment, Category, GradePolicy, GradeRecord, ScheduleItem, Student } from '../domain/types'

export const course = { code: 'COMP 790', name: 'Topics in Computer Science', term: 'Fall 2026', instructor: 'Alex Rivera' }
export const teachingAssistants = ['Emery Shaw', 'Lina Ortiz', 'Noah Chen']
export const rubrics = [
  { id: 'design', name: 'Design critique', criteria: [{ name: 'Evidence', possible: 30 }, { name: 'Iteration', possible: 40 }, { name: 'Communication', possible: 30 }] },
  { id: 'exam', name: 'Design analysis', criteria: [{ name: 'Analysis', possible: 60 }, { name: 'Application', possible: 40 }] },
]
const names = [
  'Maya Patel', 'Adrian Kim', 'Alice Brooks', 'Amir Hassan', 'Ana Torres', 'Avery Brown', 'Ben Carter', 'Camila Reyes',
  'Casey Wong', 'Chloe Reed', 'Daniel Park', 'Daria Ivanova', 'Dev Shah', 'Elena Garcia', 'Eli Bennett', 'Ella Davis',
  'Emil Berg', 'Eva Stone', 'Finn Murphy', 'Grace Lin', 'Hana Ito', 'Isaac Bell', 'Isla Scott', 'Jae Lee',
  'Jordan Ross', 'Kai Allen', 'Leila Abbas', 'Leo Martin', 'Liv Wilson', 'Luca Costa', 'Mina Ali', 'Nina Young',
  'Omar Saleh', 'Pia Evans', 'Quinn King', 'Rae Miller', 'Sam Walker', 'Sofia Silva', 'Theo Clark', 'Zoe Grant',
]
export const students: Student[] = names.map((name, i) => ({ id: 's' + (i + 1), name, group: Math.floor(i / 4) + 1 }))
const assignmentsInOrder: [string, Category, string, boolean?][] = [
  ['Interaction diary', 'exercises', '2026-08-28'], ['Observation notes', 'exercises', '2026-09-04'],
  ['Field study', 'studio', '2026-09-11', true], ['Task analysis', 'exercises', '2026-09-18'],
  ['Midterm I', 'midterms', '2026-09-25'], ['Paper prototype', 'studio', '2026-10-02'],
  ['Heuristic review', 'exercises', '2026-10-09'], ['Accessibility audit', 'exercises', '2026-10-16'],
  ['Interactive prototype', 'studio', '2026-10-23', true], ['Midterm II', 'midterms', '2026-10-30'],
  ['Test plan', 'exercises', '2026-11-06'], ['Usability report', 'studio', '2026-11-13', true],
  ['Design reflection', 'exercises', '2026-11-20'], ['Portfolio critique', 'studio', '2026-12-02'],
  ['Final exam', 'final', '2026-12-08'],
]
export const assignments: Assignment[] = assignmentsInOrder.map(([title, category, due, group], i) => ({
  id: 'a' + (i + 1), title, category, due, group: !!group, possible: category === 'exercises' ? 20 : 100,
  rubricId: category === 'studio' ? 'design' : category === 'final' ? 'exam' : undefined,
}))
const samplePercent = [85, 95, 88, 80, 68, 92, 90, 95, 92, 84, 85, 90, 95, 94, 93]
export const gradeRecords: GradeRecord[] = students.flatMap((student, i) => assignments.map((assignment, j) => {
  const key = assignment.group ? student.group - 1 : i
  const variation = key ? ((key * 7 + j * 3) % 21) - 12 : 0
  const points = Math.min(assignment.possible, Math.round((samplePercent[j] + variation) * assignment.possible / 100))
  const score = { points, adjustment: assignment.group ? (i % 4 === 0 ? 2 : -(i % 4)) : 0 }
  const comment = assignment.category === 'studio' ? 'Your design choices are grounded in clear observations.' : 'Good use of evidence in your response.'
  return {
    studentId: student.id, assignmentId: assignment.id, draftScore: score,
    releasedScore: j < 13 ? { ...score } : null,
    draftComment: comment, releasedComment: j < 11 ? comment : '',
  }
}))
export const basePolicy: GradePolicy = {
  weights: { studio: 40, exercises: 20, midterms: 25, final: 15 },
  dropLowest: { studio: 0, exercises: 0, midterms: 0, final: 0 },
  replaceMidterm: false, bonus: 0, individualAdjustments: false,
}
export const modules = ['Field research', 'Prototyping', 'Design evaluation'].map((title, i) => ({
  id: 'm' + i, title, assignmentIds: assignments.slice(i * 5, i * 5 + 5).map(a => a.id),
}))
export const demoScheduleDate = '2026-11-30'
export const courseHolidays: Record<string, string> = {
  '2026-09-07': 'Labor Day',
  '2026-11-26': 'Thanksgiving',
  '2026-11-27': 'Thanksgiving break',
}
export const schedule: ScheduleItem[] = assignments.flatMap((a): ScheduleItem[] => [
  { id: a.id, title: a.title, kind: 'assignment', date: a.due },
  { id: a.id + '-page', title: a.title + ' course page', kind: 'page', date: a.due, dependsOn: a.id },
  { id: a.id + '-module', title: a.title + ' module item', kind: 'module', date: a.due, dependsOn: a.id },
  { id: a.id + '-calendar', title: a.title + ' calendar entry', kind: 'calendar', date: a.due, dependsOn: a.id },
  { id: a.id + '-announcement', title: a.title + ' announcement', kind: 'announcement', date: shiftDate(a.due, -3), dependsOn: a.id },
  { id: a.id + '-reminder', title: a.title + ' reminder', kind: 'reminder', date: shiftDate(a.due, -1), dependsOn: a.id },
])
