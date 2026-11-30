import { describe, expect, it } from 'vitest'
import { assignments, basePolicy, gradeRecords, rubrics } from '../fixtures/course'
import { calculateGrade, studentRows } from './grades'
import { planRelease, replaceRecords, rubricTotal } from './release'

describe('rubric grading', () => {
  it('transfers instructor-entered points, including an earned zero', () => {
    expect(rubricTotal(rubrics[0], [23, 37, 29])).toBe(89)
    expect(rubricTotal(rubrics[0], [0, 0, 0])).toBe(0)
  })
  it('requires a valid mark for each criterion before transferring', () => {
    for (const marks of [[30, 40], [30, null, 30], [31, 40, 30], [30, -1, 30]]) {
      expect(rubricTotal(rubrics[0], marks)).toBeNull()
    }
  })
})

describe('grade release review', () => {
  const assignmentId = 'a15'
  const held = gradeRecords.filter(r => r.assignmentId === assignmentId)
  it('counts the union of students exactly once when both fields change', () => {
    expect(planRelease(held, assignmentId, null, { scores: true, comments: true })).toHaveLength(40)
    expect(planRelease(held, assignmentId, null, { scores: false, comments: false })).toHaveLength(0)
  })
  it('publishes only the approved score and leaves other students and comments private', () => {
    const changes = planRelease(held, assignmentId, 's1', { scores: true, comments: false })
    expect(changes).toHaveLength(1)
    const updated = replaceRecords(held, changes.map(c => c.after))
    const current = studentRows('s1', assignments, updated, 'current')
    expect(current.at(-1)?.comment).toBe('')
    expect(calculateGrade(current, basePolicy).total).toBe(93)
    expect(held[0].releasedScore).toBeNull()
    expect(updated[1].releasedScore).toBeNull()
    expect(planRelease(updated, assignmentId, null, { scores: true, comments: false })).toHaveLength(39)
    expect(planRelease(updated, assignmentId, 's1', { scores: true, comments: false })).toHaveLength(0)
  })
  it('publishes a comment independently of a held score', () => {
    const [change] = planRelease(held, assignmentId, 's1', { scores: false, comments: true })
    expect(change.after.releasedScore).toBeNull()
    expect(change.after.releasedComment).toBe(held[0].draftComment)
  })
  it('previews clearing previously published feedback and preserves a newer held score', () => {
    const record = { ...gradeRecords[0], draftComment: '', draftScore: { points: 0, adjustment: 0 } }
    const [change] = planRelease([record], record.assignmentId, null, { scores: false, comments: true })
    expect(change.after.releasedComment).toBe('')
    expect(change.after.releasedScore).toEqual(record.releasedScore)
    expect(change.after.draftScore?.points).toBe(0)
  })
})
