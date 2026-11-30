import { useState } from 'react'
import { BookCheck, ChevronLeft, History, Send } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ConfirmDialog, StudentSelect } from '../app/components'
import { assignments, rubrics, students } from '../fixtures/course'
import { planRelease, rubricTotal, type ReleaseChange, type ReleaseFields } from '../domain/release'
import type { Assignment, GradeRecord, Rubric, Score, ScoreSource } from '../domain/types'
import { useDemo } from '../store/demo'
import { Rationale } from './Rationale'
import { RubricBuilder } from './RubricBuilder'
import s from '../app/ui.module.css'
import g from './grading.module.css'

const studentNames = new Map(students.map(student => [student.id, student.name]))
const sources = { entered: 'Entered by instructor', rubric: 'From rubric', override: 'Manual override' }
type Review = { draft: GradeRecord | null; changes: ReleaseChange[]; details: string[] }
type Editor = { points: string; comment: string; marks: (number | null)[]; source: ScoreSource }

function fromRecord(record: GradeRecord): Editor {
  return { points: record.draftScore?.points.toString() ?? '', comment: record.draftComment, marks: record.marks ?? [], source: record.source ?? 'entered' }
}

function scoreText(score: Score | null, assignment: Assignment, applyAdjustments: boolean) {
  if (!score) return 'Awaiting release'
  const adjustment = assignment.group && applyAdjustments ? score.adjustment : 0
  return Math.min(assignment.possible, Math.max(0, score.points + adjustment)) + ' / ' + assignment.possible
}

function ReleasePanel({ assignment, studentId, dirty, review }: {
  assignment: Assignment; studentId: string; dirty: boolean; review: (changes: ReleaseChange[]) => void
}) {
  const { records, activity } = useDemo()
  const [all, setAll] = useState(false)
  const [fields, setFields] = useState<ReleaseFields>({ scores: true, comments: true })
  const changes = planRelease(records, assignment.id, all ? null : studentId, fields)
  const events = activity.filter(e => e.assignmentId === assignment.id)
  return <aside className={g.sidebar}>
    <section className={g.panel}><div className={s.sampleHead}><Send size={18}/><h3>Release saved grades</h3></div>
      <div className={g.formBody}><Rationale id="G3"/>
        <label className={g.label}>Release to<select value={all ? 'all' : 'student'} onChange={e => setAll(e.target.value === 'all')}>
          <option value="student">{studentNames.get(studentId)}</option><option value="all">All {students.length} students</option></select></label>
        <fieldset className={g.checks}><legend>Include in release</legend>
          <label><input type="checkbox" checked={fields.scores} onChange={e => setFields({ ...fields, scores: e.target.checked })}/>Assignment scores</label>
          <label><input type="checkbox" checked={fields.comments} onChange={e => setFields({ ...fields, comments: e.target.checked })}/>Feedback comments</label>
        </fieldset>
        <p className={s.small} role="status">{dirty ? 'Save your edits to include them in this review.' : changes.length + (changes.length === 1 ? ' student has' : ' students have') + ' changes to review.'}</p>
        <button className={s.primary} disabled={dirty || !changes.length} onClick={() => review(changes)}>Review release</button>
        <Link className={g.assignmentLink} to={'/grading/preview/' + studentId}>View current student preview</Link>
      </div>
    </section>
    <section className={g.editCard}><div className={s.titleGroup}><History size={18}/><h3>Grading activity</h3></div>
      {events.length === 0 ? <p className={s.small}>Saved grading decisions and releases appear here.</p> :
        <ul className={g.history}>{events.map((event, i) => <li key={event.time + i}><details><summary>{event.message}</summary><time dateTime={event.time}>{new Date(event.time).toLocaleString()}</time><ul>{event.details.map((detail, j) => <li key={j}>{detail}</li>)}</ul></details></li>)}</ul>}
    </section>
  </aside>
}

function Workspace({ assignment }: { assignment: Assignment }) {
  const { records, studentId, selectStudent, customRubrics, posting, addRubric, commitGrades, released } = useDemo()
  const rubric: Rubric | undefined = customRubrics[assignment.id] ?? rubrics.find(r => r.id === assignment.rubricId)
  const record = records.find(r => r.assignmentId === assignment.id && r.studentId === studentId)!
  const [editors, setEditors] = useState<Record<string, Editor>>({})
  const [review, setReview] = useState<Review | null>(null)
  const [notice, setNotice] = useState('')
  const saved = fromRecord(record)
  const form = editors[studentId] ?? saved
  const dirty = JSON.stringify(form) !== JSON.stringify(saved)
  const total = rubric ? rubricTotal(rubric, form.marks) : null
  const incomplete = !!rubric && form.marks.some(mark => mark !== null) && total === null
  const marksInRange = form.marks.every((mark, i) => mark === null || (Number.isFinite(mark) && mark >= 0 && mark <= (rubric?.criteria[i]?.possible ?? 0)))
  const points = Number(form.points)
  const valid = marksInRange && form.points !== '' && Number.isFinite(points) && points >= 0 && points <= assignment.possible && (!incomplete || form.source === 'override')
  function edit(change: Partial<Editor>) {
    setEditors(current => ({ ...current, [studentId]: { ...form, ...change } }))
    setNotice('')
  }
  function changeMark(index: number, value: string) {
    if (!rubric) return
    const marks = rubric.criteria.map((_, i) => i === index ? (value === '' ? null : Number(value)) : form.marks[i] ?? null)
    const sum = rubricTotal(rubric, marks)
    if (form.source === 'override') edit({ marks })
    else edit({ marks, points: sum === null ? '' : String(sum), source: 'rubric' })
  }
  function clearEditor() {
    setEditors(current => { const rest = { ...current }; delete rest[studentId]; return rest })
  }
  function save() {
    if (!valid) return
    const draft = { ...record, draftScore: { points, adjustment: record.draftScore?.adjustment ?? 0 }, draftComment: form.comment.trim(), marks: form.marks, source: form.source }
    const details = [studentNames.get(studentId) + ' · ' + sources[form.source] + ' · ' + points + ' / ' + assignment.possible]
    if (rubric && form.marks.length) details.push(rubric.name + ' · ' + rubric.criteria.map((c, i) => c.name + ' ' + (form.marks[i] ?? '—') + '/' + c.possible).join(', '))
    if (posting === 'automatic') {
      const changes = planRelease([draft], assignment.id, studentId, { scores: true, comments: true })
      if (changes.length) { setReview({ draft, changes, details }); return }
    }
    commitGrades(assignment.id, draft, [], 'Saved draft for ' + studentNames.get(studentId), details)
    clearEditor()
    setNotice('Draft saved for ' + studentNames.get(studentId) + '.')
  }
  function describe(change: ReleaseChange) {
    const details = []
    if (change.scoreChanged) details.push('Score: ' + scoreText(change.before.releasedScore, assignment, released.individualAdjustments) + ' → ' + scoreText(change.after.releasedScore, assignment, released.individualAdjustments))
    if (change.commentChanged) details.push('Comment: ' + (change.before.releasedComment || 'No visible feedback') + ' → ' + (change.after.releasedComment || 'No visible feedback'))
    return details.join(' · ')
  }
  function approve() {
    if (!review) return
    const count = review.changes.length
    const message = 'Released changes to ' + count + (count === 1 ? ' student' : ' students')
    const details = [...review.details, ...review.changes.map(c => studentNames.get(c.before.studentId) + ' · ' + describe(c))]
    commitGrades(assignment.id, review.draft, review.changes, message, details)
    clearEditor(); setReview(null); setNotice(message + '.')
  }
  const pendingForStudent = planRelease([record], assignment.id, studentId, { scores: true, comments: true }).length > 0
  return <>
    <div className={s.pageTitle}><Link className={g.back} to="/grading"><ChevronLeft size={15}/>Gradebook</Link><h2>{assignment.title}</h2><p>{assignment.possible} possible points · {assignment.group ? 'Group submission' : 'Individual submission'}</p></div>
    <div className={s.columns}><div className={s.stack}>
      <StudentSelect label="Grading student" value={studentId} onChange={id => { selectStudent(id); setNotice('') }}/>
      {rubric ? <section className={g.editCard}><div className={s.titleGroup}><span className={s.iconTile}><BookCheck size={20}/></span><div><h3>{rubric.name}</h3><p>Enter the points earned for each criterion.</p></div></div>
        <Rationale id="G4"/>
        {rubric.criteria.map((criterion, i) => <label className={g.mark} key={i}><span>{criterion.name}</span><input type="number" min="0" max={criterion.possible} step="any" aria-label={criterion.name + ' points'} value={form.marks[i] ?? ''} onChange={e => changeMark(i, e.target.value)}/><span>/ {criterion.possible}</span></label>)}
        <div className={g.subtotal} aria-live="polite"><strong>Rubric total</strong><span>{total === null ? 'Complete all criteria' : total + ' / ' + assignment.possible}</span></div>
      </section> : <RubricBuilder assignment={assignment} attach={r => { addRubric(assignment.id, r); setNotice('Rubric attached to ' + assignment.title + '.') }}/>}
      <form className={g.editCard} onSubmit={e => { e.preventDefault(); save() }}><h3>Score and feedback</h3>
        <div className={g.gradeField}><label className={g.label}>Grade field<input type="number" min="0" max={assignment.possible} step="any" required value={form.points} onChange={e => edit({ points: e.target.value, source: rubric ? 'override' : 'entered' })}/></label>
          <span className={form.source === 'override' ? g.held : g.visible}>{sources[form.source]}</span>
          {form.source === 'override' && total !== null && <button type="button" className={s.secondary} onClick={() => edit({ points: String(total), source: 'rubric' })}>Use rubric total</button>}</div>
        {assignment.group && released.individualAdjustments && <p className={s.small}>The released policy applies an individual adjustment of {record.draftScore?.adjustment ?? 0} points to this score.</p>}
        <label className={g.label}>Feedback comment<textarea rows={3} value={form.comment} onChange={e => edit({ comment: e.target.value })}/></label>
        <div className={g.buttons}><button className={s.primary} disabled={!valid || (!dirty && !(posting === 'automatic' && pendingForStudent))}>{posting === 'automatic' ? 'Review save and release' : 'Save draft'}</button>
          {dirty && <button className={s.secondary} type="button" onClick={clearEditor}>Discard edits</button>}
          <span className={s.small}>{dirty ? 'Unsaved edits' : 'Saved draft'}</span></div>
        {!valid && <p className={s.small}>Complete the rubric or enter an override from 0 to {assignment.possible} points.</p>}
      </form>
      <p role="status" className={s.small}>{notice}</p>
    </div><ReleasePanel assignment={assignment} studentId={studentId} dirty={dirty} review={changes => setReview({ draft: null, changes, details: [] })}/></div>
    {review && <ConfirmDialog title="Release assignment grades?" action="Confirm release" onConfirm={approve} onClose={() => setReview(null)}>
      <p><strong>{assignment.title}</strong> · {review.changes.length} {review.changes.length === 1 ? 'student' : 'students'} affected.</p>
      <p>Review the saved and proposed student-visible values.</p>
      <ul className={g.reviewList}>{review.changes.map(change => <li key={change.before.studentId}><strong>{studentNames.get(change.before.studentId)}</strong><p>{describe(change)}</p></li>)}</ul>
    </ConfirmDialog>}
  </>
}

export function AssignmentGrading() {
  const { assignmentId } = useParams()
  const assignment = assignments.find(a => a.id === assignmentId)
  return assignment ? <Workspace key={assignment.id} assignment={assignment}/> : <Navigate replace to="/grading"/>
}
