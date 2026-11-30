import { categories, type Assignment, type Category, type GradePolicy, type GradeRecord, type Score } from './types'

export type GradeRow = { assignment: Assignment; score: Score | null; comment: string }
export type GradeSnapshot = 'current' | 'proposed'

export function studentRows(studentId: string, assignments: Assignment[], records: GradeRecord[], snapshot: GradeSnapshot): GradeRow[] {
  const byAssignment = new Map(records.filter(r => r.studentId === studentId).map(r => [r.assignmentId, r]))
  return assignments.map(assignment => {
    const record = byAssignment.get(assignment.id)
    return {
      assignment,
      score: (snapshot === 'current' ? record?.releasedScore : record?.draftScore) ?? null,
      comment: (snapshot === 'current' ? record?.releasedComment : record?.draftComment) ?? '',
    }
  })
}

export function weightTotal(policy: GradePolicy) {
  return categories.reduce((sum, category) => sum + policy.weights[category.id], 0)
}

export function validWeights(policy: GradePolicy) {
  return categories.every(({ id }) => Number.isFinite(policy.weights[id]) && policy.weights[id] >= 0 && policy.weights[id] <= 100)
    && Math.abs(weightTotal(policy) - 100) < 0.000001
}

export function scorePoints(row: GradeRow, policy: GradePolicy) {
  if (!row.score) return null
  const adjustment = row.assignment.group && policy.individualAdjustments ? row.score.adjustment : 0
  return Math.max(0, Math.min(row.assignment.possible, row.score.points + adjustment))
}

export function calculateGrade(rows: GradeRow[], policy: GradePolicy) {
  const notes: string[] = []
  const graded = rows.flatMap(row => {
    const points = scorePoints(row, policy)
    return points === null ? [] : [{ ...row.assignment, points, ratio: points / row.assignment.possible }]
  })
  const inCategory = (id: Category) => graded.filter(item => item.category === id).sort((a, b) => a.ratio - b.ratio)
  const lowest = inCategory('midterms')[0]
  const final = inCategory('final')[0]
  if (policy.replaceMidterm && final && lowest && final.ratio > lowest.ratio) {
    lowest.ratio = final.ratio
    lowest.points = lowest.possible * final.ratio
    notes.push(final.title + ' replaces ' + lowest.title + '.')
  }
  const groups = categories.map(category => {
    const sorted = inCategory(category.id)
    // Keep at least one graded item per category in a running total.
    const drop = Math.min(policy.dropLowest[category.id], Math.max(0, sorted.length - 1))
    for (const item of sorted.slice(0, drop)) notes.push('Dropped ' + item.title + '.')
    const kept = sorted.slice(drop)
    const possible = kept.reduce((sum, item) => sum + item.possible, 0)
    const average = possible ? 100 * kept.reduce((sum, item) => sum + item.points, 0) / possible : null
    return { ...category, average, weight: policy.weights[category.id] }
  })
  const activeWeight = groups.reduce((sum, group) => sum + (group.average === null ? 0 : group.weight), 0)
  const breakdown = groups.map(group => ({
    ...group,
    contribution: group.average === null || !activeWeight ? null : group.average * group.weight / activeWeight,
  }))
  const total = validWeights(policy) && activeWeight > 0
    ? breakdown.reduce((sum, group) => sum + (group.contribution ?? 0), policy.bonus)
    : null
  return { total, breakdown, notes }
}

export function letterGrade(total: number | null) {
  if (total === null) return '—'
  for (const [cutoff, letter] of [[93, 'A'], [90, 'A−'], [87, 'B+'], [83, 'B'], [80, 'B−'], [77, 'C+'], [73, 'C'], [70, 'C−'], [60, 'D']] as const) {
    if (total >= cutoff) return letter
  }
  return 'F'
}
