import { useState } from 'react'
import { Calculator, ChartPie, Check, ChevronRight, CircleAlert, Equal, Eye, GitBranch, Minus, Plus, SlidersHorizontal, UsersRound, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { categories, type Category, type GradePolicy } from '../domain/types'
import { calculateGrade, letterGrade, studentRows, validWeights, weightTotal } from '../domain/grades'
import { assignments, students } from '../fixtures/course'
import { Rationale } from './Rationale'
import { useDemo } from '../store/demo'
import { ConfirmDialog, StudentSelect } from '../app/components'
import s from '../app/ui.module.css'

function Sample() {
  const { draft, released, studentId, selectStudent, records: gradeRecords } = useDemo()
  const rows = studentRows(studentId, assignments, gradeRecords, 'proposed')
  const result = calculateGrade(rows, draft)
  const baseline = calculateGrade(rows, released).total
  const delta = result.total !== null && baseline !== null ? result.total - baseline : null
  return <aside className={s.sample} aria-label="Worked grade example">
    <div className={s.sampleHead}><span className={s.sampleIcon}><Calculator size={19}/></span><h3>Worked example</h3><span className={s.live}><i/>Live</span></div>
    <div className={s.sampleBody}><StudentSelect value={studentId} onChange={selectStudent}/>
      <div className={s.scorePanel}><span>Projected course grade</span>
        <div className={s.score} aria-live="polite">{result.total?.toFixed(1) ?? '—'}{result.total !== null && <small>%</small>}<b>{letterGrade(result.total)}</b></div>
        <small>{delta === null ? 'Set weights to 100% to calculate' : Math.abs(delta) < 0.005 ? 'Matches the current policy' : (delta > 0 ? '+' : '') + delta.toFixed(2) + ' points vs. current policy'}</small>
      </div>
      <div className={s.breakTitle}><h4>Category contribution</h4><span>Points</span></div>
      {result.breakdown.map(group => <div className={s.breakRow} key={group.id}><span><i style={{ background: group.color }}/>{group.name}</span><b>{group.contribution?.toFixed(2) ?? '—'}</b></div>)}
      {draft.bonus > 0 && <div className={s.breakRow}><span>Bonus points</span><b>+{draft.bonus}</b></div>}
      {result.notes.length > 0 && <ul className={s.notes}>{result.notes.map(note => <li key={note}>{note}</li>)}</ul>}
      <p className={s.hint}>Includes all scored work, including held grades.</p>
      <Link className={s.previewLink} to={'/grading/preview/' + studentId + '?view=proposed'}><Eye size={16}/>Preview as student<ChevronRight size={15}/></Link>
    </div>
  </aside>
}

function Rule({ icon: Icon, title, detail, children }: { icon: LucideIcon; title: string; detail: string; children: React.ReactNode }) {
  return <div className={s.rule}><Icon size={18}/><div><strong>{title}</strong><small>{detail}</small></div>{children}</div>
}

function Toggle({ on, label, change }: { on: boolean; label: string; change: () => void }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className={s.toggle} onClick={change}><i/></button>
}

function policyChanges(draft: GradePolicy, released: GradePolicy) {
  const changes: string[] = []
  for (const { name, id } of categories) {
    if (draft.weights[id] !== released.weights[id]) changes.push(name + ' weight: ' + released.weights[id] + '% → ' + draft.weights[id] + '%')
    if (draft.dropLowest[id] !== released.dropLowest[id]) changes.push(name + ' scores dropped: ' + released.dropLowest[id] + ' → ' + draft.dropLowest[id])
  }
  if (draft.replaceMidterm !== released.replaceMidterm) changes.push('Final replaces lowest midterm: ' + (draft.replaceMidterm ? 'on' : 'off'))
  if (draft.bonus !== released.bonus) changes.push('Bonus points: ' + released.bonus + ' → ' + draft.bonus)
  if (draft.individualAdjustments !== released.individualAdjustments) changes.push('Individual group adjustments: ' + (draft.individualAdjustments ? 'on' : 'off'))
  return changes
}

export function Policy() {
  const { draft, released, edit, release } = useDemo()
  const [dropCategory, setDropCategory] = useState<Category>('exercises')
  const [confirm, setConfirm] = useState(false)
  const [notice, setNotice] = useState('')
  const sum = weightTotal(draft)
  const valid = validWeights(draft)
  const changes = policyChanges(draft, released)
  const dropLimit = assignments.filter(a => a.category === dropCategory).length - 1
  return <>
    <div className={s.pageTitle}><h2>Grading policy</h2><p>Set the rules for course grades and see how they affect a student’s total.</p></div>
    <Rationale id="G1"/>
    <div className={s.columns}><div className={s.stack}>
      <section className={s.card}><div className={s.titleGroup}><span className={s.iconTile}><ChartPie size={20}/></span><div><h3>Category weights</h3><p>Allocate the course grade across assignment groups.</p></div></div>
        <div className={s.weightSummary}><div><strong>Total weight</strong><span aria-live="polite" className={valid ? s.valid : s.invalid}>{valid ? <Check size={14}/> : <CircleAlert size={14}/>} {Number(sum.toFixed(2))}% of 100%</span></div>
          <div className={s.bar} aria-hidden="true">{categories.map(c => <i key={c.id} style={{ width: draft.weights[c.id] + '%', background: c.color }}/>)}</div>
          {!valid && <small role="status">{sum < 100 ? 'Add ' + Number((100 - sum).toFixed(2)) : 'Remove ' + Number((sum - 100).toFixed(2))} percentage points to reach 100%.</small>}
        </div>
        <div className={s.weightList}>{categories.map(category => <label key={category.id} className={s.weightRow}>
          <i style={{ background: category.color }}/><span><strong>{category.name}</strong><small>{assignments.filter(a => a.category === category.id).length} {category.id === 'final' ? 'assignment' : 'assignments'}</small></span>
          <span className={s.numberField}><input type="number" min="0" max="100" step="any" aria-label={category.name + ' weight'} value={draft.weights[category.id]} onChange={e => edit({ weights: { ...draft.weights, [category.id]: Math.max(0, Math.min(100, Number(e.target.value))) } })}/>%</span>
        </label>)}</div>
      </section>
      <section className={s.card}><div className={s.titleGroup}><span className={s.iconTile}><SlidersHorizontal size={20}/></span><div><h3>Grading rules</h3><p>Adjust how scores count toward the final grade.</p></div></div>
        <Rule icon={Minus} title="Drop lowest scores" detail="Drop the lowest percentages, keeping at least one score per category.">
          <div className={s.ruleControls}><select aria-label="Drop-lowest category" value={dropCategory} onChange={e => setDropCategory(e.target.value as Category)}>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <input aria-label={'Scores to drop in ' + dropCategory} type="number" min={0} max={dropLimit} value={draft.dropLowest[dropCategory]} onChange={e => edit({ dropLowest: { ...draft.dropLowest, [dropCategory]: Math.max(0, Math.min(dropLimit, Math.floor(Number(e.target.value)))) } })}/></div></Rule>
        <Rule icon={GitBranch} title="Replace lowest midterm" detail="Use the final exam percentage if it is higher, before dropping scores."><Toggle label="Replace lowest midterm" on={draft.replaceMidterm} change={() => edit({ replaceMidterm: !draft.replaceMidterm })}/></Rule>
        <Rule icon={Plus} title="Course bonus" detail="Add percentage points to the weighted total."><input type="number" aria-label="Course bonus points" min="0" step="any" value={draft.bonus} onChange={e => edit({ bonus: Math.max(0, Number(e.target.value)) })}/></Rule>
        <Rule icon={UsersRound} title="Individual group adjustments" detail="Apply each student’s recorded adjustment to shared group scores."><Toggle label="Individual group adjustments" on={draft.individualAdjustments} change={() => edit({ individualAdjustments: !draft.individualAdjustments })}/></Rule>
      </section>
      <div className={s.releaseBar}><span><Equal size={16}/>{changes.length ? 'Draft saved on this device' : 'Policy is up to date'}</span><button className={s.primary} disabled={!changes.length || !valid} onClick={() => setConfirm(true)}>Review policy changes</button></div><div className={s.small} role="status">{notice}</div>
    </div><Sample/></div>
    {confirm && <ConfirmDialog title="Release grading policy?" action="Release policy" onClose={() => setConfirm(false)} onConfirm={() => { release(); setConfirm(false); setNotice('Policy released to all ' + students.length + ' students.') }}>
      <p>Recalculate running totals for {students.length} students using their released scores. Held scores and feedback stay private.</p><ul>{changes.map(change => <li key={change}>{change}</li>)}</ul>
    </ConfirmDialog>}
  </>
}
