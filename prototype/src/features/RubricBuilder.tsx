import { useState } from 'react'
import { ListPlus } from 'lucide-react'
import type { Assignment, Rubric } from '../domain/types'
import { Rationale } from './Rationale'
import s from '../app/ui.module.css'
import g from './grading.module.css'

export function RubricBuilder({ assignment, attach }: { assignment: Assignment; attach: (rubric: Rubric) => void }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(assignment.title + ' rubric')
  const [criteria, setCriteria] = useState([{ name: 'Evidence', possible: assignment.possible / 2 }, { name: 'Application', possible: assignment.possible / 2 }])
  const possible = criteria.reduce((total, c) => total + c.possible, 0)
  const valid = Math.abs(possible - assignment.possible) < .000001 && !!name.trim() && criteria.every(c => c.name.trim() && c.possible > 0)
  return <section className={g.editCard}><div className={s.titleGroup}><span className={s.iconTile}><ListPlus size={19}/></span><div><h3>Add a rubric first?</h3><p>Set criteria here to transfer their total into the grade field.</p></div></div>
    <Rationale id="D2"/>
    {!open ? <button className={s.secondary} onClick={() => setOpen(true)}>Create rubric</button> :
      <form className={g.form} onSubmit={e => { e.preventDefault(); if (valid) attach({ name: name.trim(), criteria }) }}>
        <label className={g.label}>Rubric name<input value={name} required onChange={e => setName(e.target.value)}/></label>
        {criteria.map((criterion, index) => <div className={g.criterion} key={index}>
          <label className={g.label}>Criterion {index + 1}<input value={criterion.name} required onChange={e => setCriteria(criteria.map((c, i) => i === index ? { ...c, name: e.target.value } : c))}/></label>
          <label className={g.label}>Maximum points<input aria-label={'Maximum points for criterion ' + (index + 1)} type="number" min=".01" step="any" value={criterion.possible || ''} onChange={e => setCriteria(criteria.map((c, i) => i === index ? { ...c, possible: Number(e.target.value) } : c))}/></label>
          <button type="button" className={s.secondary} disabled={criteria.length === 1} aria-label={'Remove criterion ' + (index + 1)} onClick={() => setCriteria(criteria.filter((_, i) => i !== index))}>Remove</button>
        </div>)}
        <p className={s.small} role="status">Criteria allocate {possible} of {assignment.possible} assignment points.</p>
        <div className={g.buttons}><button type="button" className={s.secondary} onClick={() => setCriteria([...criteria, { name: '', possible: 0 }])}>Add criterion</button><button type="button" className={s.secondary} onClick={() => setOpen(false)}>Cancel</button><button className={s.primary} disabled={!valid}>Attach rubric</button></div>
      </form>}
  </section>
}
