import { useState } from 'react'
import { ChevronRight, Eye, EyeOff, Settings2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categories } from '../domain/types'
import { planRelease } from '../domain/release'
import { assignments } from '../fixtures/course'
import { useDemo } from '../store/demo'
import { Rationale } from './Rationale'
import s from '../app/ui.module.css'
import g from './grading.module.css'

export function Visibility({ visible, total }: { visible: number; total: number }) {
  const Icon = visible ? Eye : EyeOff
  return <span className={visible ? g.visible : g.held}><Icon size={14}/>{visible === total ? 'Visible' : visible === 0 ? 'Held' : visible + ' of ' + total + ' visible'}</span>
}

export function Gradebook() {
  const { records, posting, setPosting } = useDemo()
  const [pendingOnly, setPendingOnly] = useState(false)
  const rows = assignments.map(assignment => {
    const grades = records.filter(record => record.assignmentId === assignment.id)
    const pending = planRelease(grades, assignment.id, null, { scores: true, comments: true }).length
    return { assignment, grades, pending }
  }).sort((a, b) => b.pending - a.pending || b.assignment.due.localeCompare(a.assignment.due))
  return <>
    <div className={s.pageTitle}><h2>Gradebook</h2><p>Grade an assignment and review what students can see.</p></div>
    <Rationale id="G3"/>
    <section className={g.settings}><div className={s.titleGroup}><span className={s.iconTile}><Settings2 size={20}/></span><div><h3>Course release default</h3><p>{posting === 'hold' ? 'Save grades privately, then release selected scores and comments together.' : 'Saving a student’s grade opens a release review for their score and feedback.'}</p></div></div>
      <label className={g.label}>Default for grading<select value={posting} onChange={e => setPosting(e.target.value === 'hold' ? 'hold' : 'automatic')}>
        <option value="hold">Hold until released</option><option value="automatic">Release automatically on confirmed save</option></select></label>
    </section>
    <section className={g.panel}><div className={g.sectionHead}><h3>Assignment visibility</h3><label className={g.inline}><input type="checkbox" checked={pendingOnly} onChange={e => setPendingOnly(e.target.checked)}/>Pending releases only</label></div>
      <div className={s.tableWrap}><table className={s.table}><caption className={s.srOnly}>Current student visibility by assignment</caption><thead><tr><th scope="col">Assignment</th><th scope="col">Scores</th><th scope="col">Comments</th><th scope="col">Pending changes</th></tr></thead>
        <tbody>{rows.filter(r => !pendingOnly || r.pending > 0).map(({ assignment, grades, pending }) => <tr key={assignment.id}>
          <th scope="row"><Link className={g.assignmentLink} to={'/grading/assignments/' + assignment.id}>{assignment.title}<ChevronRight size={14}/></Link><small>{categories.find(c => c.id === assignment.category)?.name} · {assignment.possible} points</small></th>
          <td><Visibility visible={grades.filter(r => r.releasedScore !== null).length} total={grades.length}/></td>
          <td><Visibility visible={grades.filter(r => !!r.releasedComment).length} total={grades.length}/></td>
          <td>{pending ? pending + (pending === 1 ? ' student' : ' students') : 'Up to date'}</td>
        </tr>)}</tbody></table></div>
      {pendingOnly && !rows.some(r => r.pending) && <p className={g.inset}>All saved grades and feedback are up to date.</p>}
    </section>
  </>
}
