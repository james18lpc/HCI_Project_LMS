import { BookOpen, ExternalLink, Eye, LockKeyhole } from 'lucide-react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Brand, StudentSelect } from '../app/components'
import { calculateGrade, letterGrade, scorePoints, studentRows, type GradeSnapshot } from '../domain/grades'
import { assignments, course, students } from '../fixtures/course'
import { Rationale } from './Rationale'
import { useDemo } from '../store/demo'
import { categories } from '../domain/types'
import s from '../app/ui.module.css'

export function GradeView({ studentId, snapshot }: { studentId: string; snapshot: GradeSnapshot }) {
  const policy = useDemo(state => snapshot === 'current' ? state.released : state.draft)
  const gradeRecords = useDemo(state => state.records)
  const student = students.find(item => item.id === studentId)!
  const rows = studentRows(studentId, assignments, gradeRecords, snapshot)
  const grade = calculateGrade(rows, policy)
  return <section className={s.gradeView} aria-label={'Grades for ' + student.name}>
    <div className={s.gradeHead}><div><span className={s.courseCode}><BookOpen size={15}/>{course.code}</span><h2>{student.name}’s grades</h2><p>{course.name} · {course.term}</p></div>
      <div className={s.gradeTotal}><small>Running total</small><strong>{grade.total === null ? '—' : grade.total.toFixed(1) + '%'} <b>{letterGrade(grade.total)}</b></strong></div>
    </div>
    <p className={s.gradeExplanation}>{grade.total === null ? 'A total requires weights of 100% and a scored category with a positive weight.' : 'Running total uses scored categories, weighted in proportion to their course weights.'}</p>
    {grade.notes.length > 0 && <ul className={s.notes}>{grade.notes.map(note => <li key={note}>{note}</li>)}</ul>}
    {policy.bonus > 0 && <p className={s.gradeExplanation}>Course bonus adds {policy.bonus} percentage points.</p>}
    <div className={s.tableWrap}><table className={s.table}><caption className={s.srOnly}>Assignment scores and feedback</caption><thead><tr><th scope="col">Assignment</th><th scope="col">Score</th><th scope="col">Feedback</th></tr></thead>
      <tbody>{rows.map(row => {
        const points = scorePoints(row, policy)
        return <tr key={row.assignment.id}><th scope="row">{row.assignment.title}<small>{categories.find(c => c.id === row.assignment.category)?.name}</small></th>
          <td>{points === null ? <span className={s.held}><LockKeyhole size={13}/>Awaiting release</span> : points + ' / ' + row.assignment.possible}</td><td>{row.comment || 'No visible feedback'}</td></tr>
      })}</tbody></table></div>
  </section>
}

export function Preview() {
  const { studentId = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const selectStudent = useDemo(state => state.selectStudent)
  const snapshot = params.get('view') === 'proposed' ? 'proposed' : 'current'
  if (!students.some(student => student.id === studentId)) return <Navigate replace to="/grading/preview/s1"/>
  return <><div className={s.pageTitle}><h2>Student preview</h2><p>Inspect a student’s grades and feedback before you release changes.</p></div>
    <Rationale id="G2"/>
    <div className={s.previewToolbar}><StudentSelect value={studentId} onChange={id => { selectStudent(id); navigate('/grading/preview/' + id + '?view=' + snapshot) }}/>
      <div className={s.segments} role="group" aria-label="Preview snapshot">{(['current', 'proposed'] as const).map(mode => <button key={mode} aria-pressed={mode === snapshot} onClick={() => setParams({ view: mode })}>{mode === 'current' ? 'Currently visible' : 'After proposed release'}</button>)}</div>
      <Link className={s.textLink} to={'/student/' + studentId + '/grades'}>Open student route<ExternalLink size={14}/></Link>
    </div>
    {snapshot === 'proposed' && <p className={s.previewNotice}><Eye size={16}/>Previewing the draft policy and all scores and feedback if released together.</p>}
    <GradeView studentId={studentId} snapshot={snapshot}/>
  </>
}

export function StudentRoute() {
  const { studentId = '' } = useParams()
  if (!students.some(student => student.id === studentId)) return <main className={s.container}><h1>Student unavailable</h1><p>Check the student link and try again.</p></main>
  return <><header className={s.top}><div className={s.topInner}><Brand/><span className={s.workspace}>Student workspace</span><Link className={s.textLink} to="/student/schedule">Course schedule</Link></div></header><main className={s.container}><GradeView studentId={studentId} snapshot="current"/></main></>
}
