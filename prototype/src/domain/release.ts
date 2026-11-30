import type { GradeRecord, Rubric } from './types'

export type ReleaseFields = { scores: boolean; comments: boolean }
export type ReleaseChange = { before: GradeRecord; after: GradeRecord; scoreChanged: boolean; commentChanged: boolean }

export function rubricTotal(rubric: Rubric, marks: (number | null)[]) {
  if (marks.length !== rubric.criteria.length || !marks.length) return null
  let total = 0
  for (const [index, criterion] of rubric.criteria.entries()) {
    const mark = marks[index]
    if (mark === null || !Number.isFinite(mark) || mark < 0 || mark > criterion.possible) return null
    total += mark
  }
  return Number(total.toFixed(6))
}

export function planRelease(records: GradeRecord[], assignmentId: string, studentId: string | null, fields: ReleaseFields): ReleaseChange[] {
  return records.flatMap(record => {
    if (record.assignmentId !== assignmentId || (studentId !== null && record.studentId !== studentId)) return []
    const scoreChanged = fields.scores && (record.draftScore?.points !== record.releasedScore?.points
      || record.draftScore?.adjustment !== record.releasedScore?.adjustment)
    const commentChanged = fields.comments && record.draftComment !== record.releasedComment
    if (!scoreChanged && !commentChanged) return []
    return [{ before: record, scoreChanged, commentChanged, after: { ...record,
      releasedScore: scoreChanged ? record.draftScore : record.releasedScore,
      releasedComment: commentChanged ? record.draftComment : record.releasedComment,
    } }]
  })
}

// Both the review and the commit use these same per-student snapshots.
export function replaceRecords(records: GradeRecord[], replacements: GradeRecord[]) {
  const byKey = new Map(replacements.map(record => [record.assignmentId + '/' + record.studentId, record]))
  return records.map(record => byKey.get(record.assignmentId + '/' + record.studentId) ?? record)
}
