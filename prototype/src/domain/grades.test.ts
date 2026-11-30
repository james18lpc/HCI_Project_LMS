import { describe, expect, it } from 'vitest'
import { basePolicy, assignments, gradeRecords } from '../fixtures/course'
import { calculateGrade, letterGrade, studentRows, validWeights, type GradeRow } from './grades'
import type { Category, GradePolicy } from './types'

const policy: GradePolicy = { ...basePolicy, weights: { studio: 0, exercises: 0, midterms: 40, final: 60 } }
function row(id: string, category: Category, points: number, possible = 100): GradeRow {
  return {
    assignment: { id, title: id, category, possible, group: false, due: '2026-10-30' },
    score: { points, adjustment: 0 }, comment: '',
  }
}
const example = [row('Midterm I', 'midterms', 60), row('Midterm II', 'midterms', 80), row('Final', 'final', 90)]

describe('worked course grade', () => {
  it('moves from 82 to 88 when a higher final replaces the lowest midterm', () => {
    expect(calculateGrade(example, policy).total).toBe(82)
    const replaced = calculateGrade(example, { ...policy, replaceMidterm: true })
    expect(replaced.total).toBe(88)
    expect(replaced.notes).toEqual(['Final replaces Midterm I.'])
    expect(calculateGrade(example, policy).total).toBe(82)
  })
  it('changes immediately to 80 with two equal weights', () => {
    expect(calculateGrade(example, { ...policy, weights: { ...policy.weights, midterms: 50, final: 50 } }).total).toBe(80)
  })
  it('flags invalid weights and withholds the total', () => {
    const invalid = { ...policy, weights: { ...policy.weights, midterms: 41 } }
    expect(validWeights(invalid)).toBe(false)
    expect(calculateGrade(example, invalid).total).toBeNull()
  })
  it('compares percentages on different point scales and keeps a better midterm', () => {
    const smallExam = [row('Midterm', 'midterms', 16, 20), row('Final', 'final', 7, 10)]
    const result = calculateGrade(smallExam, { ...policy, replaceMidterm: true })
    expect(result.total).toBe(74)
    expect(result.notes).toEqual([])
  })
  it('drops the lowest percentage, preserves one graded item, and adds the bonus last', () => {
    const result = calculateGrade(example, { ...policy, dropLowest: { ...policy.dropLowest, midterms: 1, final: 1 }, bonus: 2 })
    expect(result.total).toBe(88)
    expect(result.notes).toEqual(['Dropped Midterm I.'])
  })
  it('applies individual adjustments only to group work', () => {
    const group = row('Group project', 'studio', 80)
    group.assignment.group = true
    group.score!.adjustment = 5
    const individual = row('Individual project', 'studio', 90)
    individual.score!.adjustment = -10
    expect(calculateGrade([group, individual], basePolicy).total).toBe(85)
    expect(calculateGrade([group, individual], { ...basePolicy, individualAdjustments: true }).total).toBe(87.5)
  })
  it('distinguishes an earned zero from a hidden score', () => {
    const zero = row('Midterm', 'midterms', 0)
    expect(calculateGrade([zero], policy).total).toBe(0)
    expect(calculateGrade([{ ...zero, score: null }], policy).total).toBeNull()
    expect(letterGrade(0)).toBe('F')
    expect(letterGrade(null)).toBe('—')
  })
})

describe('student visibility', () => {
  it('reweights released categories without counting held final exam points', () => {
    const policy = { ...basePolicy, weights: { studio: 0, exercises: 0, midterms: 25, final: 75 } }
    const current = studentRows('s1', assignments, gradeRecords, 'current')
    const proposed = studentRows('s1', assignments, gradeRecords, 'proposed')
    expect(calculateGrade(current, policy).total).toBe(76)
    expect(calculateGrade(proposed, policy).total).toBe(88.75)
  })
  it('keeps draft changes private even for a previously released score or comment', () => {
    const record = { ...gradeRecords[0], draftScore: { points: 0, adjustment: 0 }, draftComment: 'Unreleased feedback' }
    const current = studentRows('s1', assignments, [record], 'current')[0]
    const proposed = studentRows('s1', assignments, [record], 'proposed')[0]
    expect(current.score).toEqual(record.releasedScore)
    expect(current.comment).toBe(record.releasedComment)
    expect(proposed.score?.points).toBe(0)
    expect(proposed.comment).toBe('Unreleased feedback')
  })
  it('filters independent score and comment releases and the selected student', () => {
    const records = [
      { ...gradeRecords[0], releasedScore: null, releasedComment: 'Visible comment' },
      { ...gradeRecords[1], releasedComment: '' },
      { ...gradeRecords[0], studentId: 's2', releasedComment: 'Another student' },
    ]
    const [first, second] = studentRows('s1', assignments, records, 'current')
    expect(first.score).toBeNull()
    expect(first.comment).toBe('Visible comment')
    expect(second.score).not.toBeNull()
    expect(second.comment).toBe('')
  })
})
