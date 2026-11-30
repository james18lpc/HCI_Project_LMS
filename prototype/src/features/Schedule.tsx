import { useEffect, useRef, useState } from 'react'
import { CalendarDays, CircleAlert, ClipboardList, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Brand, ConfirmDialog } from '../app/components'
import { getScheduleConflicts, isDate, proposeDateChange, type DateChange, type ScheduleProposal } from '../domain/schedule'
import type { ScheduleItem } from '../domain/types'
import { course, courseHolidays, demoScheduleDate } from '../fixtures/course'
import { scheduleAssistant } from '../providers/scheduleAssistant'
import { useDemo } from '../store/demo'
import { Rationale } from './Rationale'
import s from '../app/ui.module.css'
import g from './grading.module.css'
import styles from './schedule.module.css'

const kinds: Record<ScheduleItem['kind'], string> = {
  assignment: 'Assignment due date', page: 'Course page', module: 'Module item', calendar: 'Calendar event', announcement: 'Scheduled announcement', reminder: 'Reminder',
}
const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
function formatScheduleDate(date: string) {
  return dateFormat.format(new Date(date + 'T00:00:00Z'))
}

function ScheduleList({ items }: { items: ScheduleItem[] }) {
  const [kind, setKind] = useState<ScheduleItem['kind']>('assignment')
  const rows = items.filter(item => item.kind === kind).sort((a, b) => a.date.localeCompare(b.date))
  return <section className={g.panel}>
    <div className={g.sectionHead}><h3>Published schedule</h3><label className={g.label}>Item type<select value={kind} onChange={event => setKind(event.target.value as ScheduleItem['kind'])}>
      {Object.entries(kinds).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
    </select></label></div>
    <div className={s.tableWrap}><table className={s.table}><thead><tr><th scope="col">Course item</th><th scope="col">Published date</th></tr></thead><tbody>
      {rows.map(item => <tr key={item.id}><th scope="row">{item.title}</th><td><time dateTime={item.date}>{formatScheduleDate(item.date)}</time></td></tr>)}
    </tbody></table></div>
  </section>
}

function Review({ proposal, close, completed }: { proposal: ScheduleProposal; close: () => void; completed: (count: number) => void }) {
  const approve = useDemo(state => state.approveSchedule)
  const [rows, setRows] = useState(proposal.proposed.map(change => ({ ...change, included: true })))
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [])
  const items = new Map(proposal.base.map(item => [item.id, item]))
  const approved: DateChange[] = rows.filter(row => row.included && isDate(row.after) && row.after !== row.before)
    .map(({ id, before, after }) => ({ id, before, after }))
  const conflicts = getScheduleConflicts(proposal.base, approved, courseHolidays)
  const invalid = rows.some(row => row.included && !isDate(row.after))
  function update(id: string, change: { after?: string; included?: boolean }) {
    setRows(current => current.map(row => row.id === id ? { ...row, ...change } : row))
  }
  return <section className={g.panel} aria-labelledby="date-review">
    <div className={g.sectionHead}><div><h3 id="date-review" tabIndex={-1} ref={heading}>Review proposed dates</h3><p className={s.small}>{proposal.source} · {proposal.request}</p></div><button className={s.secondary} onClick={close}>Discard proposal</button></div>
    <div className={styles.reviewSummary}><p><strong>Data accessed</strong> · {proposal.accessed}</p>
      <p role="status">{approved.length} changes selected · {conflicts.length} {conflicts.length === 1 ? 'conflict' : 'conflicts'}</p>
      <p>Edit dates or uncheck items to keep their published dates. Conflicts reflect the selected changes together.</p>
    </div>
    <div className={s.tableWrap}><table className={s.table}><thead><tr><th scope="col">Apply</th><th scope="col">Course item</th><th scope="col">Published date</th><th scope="col">Proposed date</th><th scope="col">Conflicts</th></tr></thead><tbody>
      {rows.map(row => {
        const item = items.get(row.id)!
        const warnings = conflicts.filter(conflict => conflict.id === row.id)
        return <tr key={row.id} className={row.included ? undefined : styles.excluded}>
          <td><input type="checkbox" aria-label={'Apply change to ' + item.title} checked={row.included} onChange={event => update(row.id, { included: event.target.checked })}/></td>
          <th scope="row">{item.title}<small>{kinds[item.kind]}</small></th>
          <td><time dateTime={row.before}>{formatScheduleDate(row.before)}</time></td>
          <td><input className={styles.dateInput} type="date" aria-label={'Proposed date for ' + item.title} disabled={!row.included} value={row.after} onChange={event => update(row.id, { after: event.target.value })}/></td>
          <td>{warnings.length ? <ul className={styles.conflicts}>{warnings.map((warning, index) => <li key={index}><strong>{warning.kind}</strong> · {warning.message}</li>)}</ul> : '—'}</td>
        </tr>
      })}
    </tbody></table></div>
    <div className={styles.reviewFooter}>
      {invalid && <p role="status">Enter a valid date for each selected item.</p>}
      {error && <p role="alert">{error}</p>}
      <button className={s.primary} disabled={invalid || !approved.length || !!error} onClick={() => setConfirm(true)}>Approve selected changes</button>
    </div>
    {confirm && <ConfirmDialog title="Publish schedule changes?" action="Confirm and publish" onClose={() => setConfirm(false)} onConfirm={() => {
      if (approve(proposal, approved)) completed(approved.length)
      else { setConfirm(false); setError('The published schedule changed during review. Discard this proposal and build a new one.') }
    }}>
      <p>Publish {approved.length} {approved.length === 1 ? 'date change' : 'date changes'} to the course schedule.</p>
      {conflicts.length > 0 && <p className={styles.confirmWarning}><CircleAlert size={16}/> {conflicts.length} flagged {conflicts.length === 1 ? 'conflict will' : 'conflicts will'} be recorded in the audit log.</p>}
    </ConfirmDialog>}
  </section>
}

const examples = [
  'We had a snow day on Tuesday, push everything from Tuesday onward back two days.',
  'Move Portfolio critique to 2026-12-08',
  'Push everything after 2026-12-02 by 1 day',
]

export function Schedule() {
  const items = useDemo(state => state.schedule)
  const [assignmentId, setAssignment] = useState('a14')
  const [date, setDate] = useState('')
  const [request, setRequest] = useState('')
  const [proposal, setProposal] = useState<ScheduleProposal | null>(null)
  const [feedback, setFeedback] = useState('')
  const assignment = items.find(item => item.id === assignmentId)!
  function preview(source: ScheduleProposal['source'], text: string, create: () => DateChange[]) {
    try {
      const proposed = create()
      if (!proposed.length) { setFeedback('That request produces no date changes.'); return }
      setFeedback('')
      setProposal({
        source, request: text, proposed, base: items,
        accessed: source === 'Schedule assistant'
          ? 'Assignment titles and course dates, item types, and dependency links for ' + items.length + ' schedule entries. Conflict checks also use the course holiday list.'
          : 'Selected assignment and its linked course items. Conflict checks also use other due dates and the course holiday list.',
      })
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'The assistant couldn’t prepare a proposal.')
    }
  }
  return <div className={s.stack}>
    <div className={styles.heading}><div className={s.pageTitle}><h2>Course schedule</h2><p>Change a deadline once and review where the new date will appear.</p></div>
      <div className={g.buttons}><Link className={s.secondary} to="/schedule/audit"><ClipboardList size={15}/>Audit log</Link><Link className={s.secondary} to="/student/schedule">Student schedule</Link></div>
    </div>
    <Rationale id="R2"/>
    <p role="status" className={s.small}>{feedback}</p>
    {proposal ? <Review proposal={proposal} close={() => { setProposal(null); setFeedback('Proposal discarded.') }} completed={count => {
      setProposal(null); setDate(''); setFeedback(count + (count === 1 ? ' change published.' : ' changes published.'))
    }}/> : <div className={styles.editors}>
      <form className={g.editCard} onSubmit={event => { event.preventDefault(); preview('Manual deadline edit', assignment.title + ' to ' + formatScheduleDate(date), () => proposeDateChange(items, assignmentId, date)) }}>
        <div className={s.titleGroup}><span className={s.iconTile}><CalendarDays size={19}/></span><div><h3>Move a deadline</h3><p>Preview the affected course items.</p></div></div>
        <label className={g.label}>Assignment<select value={assignmentId} onChange={event => { setAssignment(event.target.value); setDate('') }}>
          {items.filter(item => item.kind === 'assignment').map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select></label>
        <label className={g.label}>New due date<input type="date" value={date} onChange={event => setDate(event.target.value)} required/></label>
        <p className={s.small}>Published due date · {formatScheduleDate(assignment.date)}</p>
        <button className={s.primary} disabled={!isDate(date) || date === assignment.date}>Preview date change</button>
      </form>
      <form className={g.editCard} onSubmit={event => { event.preventDefault(); preview('Schedule assistant', request.trim(), () => scheduleAssistant.propose(request, items)) }}>
        <div className={s.titleGroup}><span className={s.iconTile}><Sparkles size={19}/></span><div><h3>Schedule assistant</h3><p>Describe a deadline change in plain language.</p></div></div>
        <label className={g.label}>Schedule request<textarea rows={3} placeholder={examples[0]} value={request} onChange={event => setRequest(event.target.value)} required/></label>
        <div className={g.buttons}>{['Snow day', 'Move assignment', 'Shift date range'].map((example, index) => <button className={styles.example} type="button" key={example} onClick={() => setRequest(examples[index])}>{example}</button>)}</div>
        <p className={s.small}>Weekdays refer to the demo week of {formatScheduleDate(demoScheduleDate)}.</p>
        <button className={s.primary} disabled={!request.trim()}>Preview assistant proposal</button>
        <p className={styles.note}>This prototype demonstrates bounded automation. The project spec notes that comparable Canvas AI is available in paid tiers that UNC does not currently have.</p>
      </form>
    </div>}
    <ScheduleList items={items}/>
  </div>
}

export function StudentSchedule() {
  const items = useDemo(state => state.schedule)
  return <><header className={s.top}><div className={s.topInner}><Brand/><span className={s.workspace}>Student workspace</span></div></header>
    <main className={s.container}><div className={s.pageTitle}><h2>Course schedule</h2><p>{course.name} · {course.term}</p></div><ScheduleList items={items}/></main>
  </>
}

export function ScheduleAudit() {
  const audit = useDemo(state => state.scheduleAudit)
  const items = useDemo(state => state.schedule)
  return <div className={s.stack}>
    <div className={styles.heading}><div className={s.pageTitle}><h2>Schedule audit log</h2><p>Review original proposals and the dates staff approved.</p></div><Link className={s.secondary} to="/schedule">Course schedule</Link></div>
    <Rationale id="R2"/>
    {audit.length === 0 && <section className={g.editCard}><h3>No published changes yet</h3><p>Approved changes will appear here with their original proposals.</p></section>}
    {audit.map((entry, index) => {
      const approved = new Map(entry.approved.map(change => [change.id, change.after]))
      return <details className={g.panel} key={entry.time + index} open={index === 0}>
        <summary className={styles.auditHeading}><strong>{entry.source}</strong><span>{entry.approved.length} approved of {entry.proposed.length} proposed · <time dateTime={entry.time}>{new Date(entry.time).toLocaleString('en-US', { timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short' })} ET</time></span></summary>
        <div className={styles.reviewSummary}><p><strong>Request</strong> · {entry.request}</p><p><strong>Data accessed</strong> · {entry.accessed}</p></div>
        <div className={s.tableWrap}><table className={s.table}><thead><tr><th scope="col">Course item</th><th scope="col">Previous date</th><th scope="col">Originally proposed</th><th scope="col">Approved date</th></tr></thead><tbody>
          {entry.proposed.map(change => {
            const date = approved.get(change.id)
            return <tr key={change.id}><th scope="row">{items.find(item => item.id === change.id)?.title ?? change.id}</th><td>{formatScheduleDate(change.before)}</td><td>{formatScheduleDate(change.after)}</td><td>{date ? formatScheduleDate(date) : 'Not applied'}</td></tr>
          })}
        </tbody></table></div>
        {entry.conflicts.length > 0 && <div className={styles.reviewSummary}><strong>Conflicts at approval</strong><ul className={styles.conflicts}>{entry.conflicts.map((conflict, i) => <li key={i}>{items.find(item => item.id === conflict.id)?.title} · {conflict.kind} · {conflict.message}</li>)}</ul></div>}
      </details>
    })}
  </div>
}
