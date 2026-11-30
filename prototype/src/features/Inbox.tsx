import { useState, type FormEvent } from 'react'
import { Inbox as InboxIcon, MessageSquare, UsersRound } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { ConfirmDialog } from '../app/components'
import { threadStatuses, type InboxThread, type ThreadStatus } from '../domain/inbox'
import { courseStaff } from '../fixtures/inbox'
import { useDemo } from '../store/demo'
import { Rationale } from './Rationale'
import s from '../app/ui.module.css'
import g from './grading.module.css'
import styles from './inbox.module.css'

const timestamp = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short' })
const statuses = Object.entries(threadStatuses) as [ThreadStatus, string][]
const lastMessage = (thread: InboxThread) => thread.messages[thread.messages.length - 1]

function Status({ status }: { status: ThreadStatus }) {
  return <span className={styles.status} data-status={status}>{threadStatuses[status]}</span>
}

function Conversation({ thread, staff, draft, setDraft }: {
  thread: InboxThread; staff: string; draft: string; setDraft: (text: string) => void
}) {
  const { updateThread, sendReply } = useDemo()
  const [review, setReview] = useState<{ body: string; revision: number } | null>(null)
  const [notice, setNotice] = useState('')
  const studentName = thread.messages[0].name
  const open = thread.status !== 'resolved'
  const canReply = open && thread.owner === staff
  function reviewReply(event: FormEvent) {
    event.preventDefault()
    if (canReply && draft.trim()) setReview({ body: draft.trim(), revision: thread.revision })
  }
  function confirmReply() {
    if (!review) return
    const sent = sendReply(thread.id, staff, review.body, review.revision)
    setReview(null)
    if (sent) setDraft('')
    setNotice(sent ? 'Demo reply added to the shared conversation.' : 'The conversation changed during review. Check its current owner, status, and messages before replying.')
  }
  return <section className={g.panel} aria-labelledby="conversation-title">
    <div className={styles.conversationHeader}>
      <div className={styles.threadHeading}><div><h3 id="conversation-title">{thread.subject}</h3><p>Student request from {studentName}</p></div><Status status={thread.status}/></div>
      <div className={styles.threadControls}><label className={g.label}>Owner<select value={thread.owner ?? ''} onChange={event => updateThread(thread.id, { owner: event.target.value || null })}>
        <option value="">Unassigned</option>{courseStaff.map(name => <option key={name}>{name}</option>)}
      </select></label><label className={g.label}>Status<select value={thread.status} onChange={event => updateThread(thread.id, { status: event.target.value as ThreadStatus })}>
        {statuses.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
      </select></label>
      {open && !thread.owner && <button className={s.secondary} onClick={() => updateThread(thread.id, { owner: staff, status: 'in-progress' })}>Claim and start</button>}</div>
    </div>
    <ol className={styles.messages} aria-label="Shared conversation">
      {thread.messages.map((message, index) => <li key={index} data-author={message.author}>
        <div><strong>{message.name}</strong><time dateTime={message.time}>{timestamp.format(new Date(message.time))} ET</time></div>
        <p>{message.body}</p>
      </li>)}
    </ol>
    <form className={styles.reply} onSubmit={reviewReply}>
      {canReply ? <><label className={g.label}>Reply as {staff}<textarea rows={3} value={draft} onChange={event => { setDraft(event.target.value); setNotice('') }}/></label>
        <button className={s.primary} disabled={!draft.trim()}>Review reply</button></>
        : <p>{open ? thread.owner ? thread.owner + ' owns this request and can reply here.' : 'Claim this request or assign an owner to enable replies.' : 'This request is resolved. Set it to In progress to continue the conversation.'}</p>}
      <p className={s.small} role="status">{notice}</p>
    </form>
    {review && <ConfirmDialog title={'Send demo reply to ' + studentName + '?'} action="Send demo reply" onClose={() => setReview(null)} onConfirm={confirmReply}>
      <p>From {staff} in the shared conversation for {thread.subject}.</p><blockquote className={styles.replyPreview}>{review.body}</blockquote>
    </ConfirmDialog>}
  </section>
}

export function Inbox() {
  const threads = useDemo(state => state.inbox)
  const [params, setParams] = useSearchParams()
  const [staff, setStaff] = useState(courseStaff[0])
  const [filter, setFilter] = useState<ThreadStatus | 'all'>('all')
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const filtered = threads.filter(thread => filter === 'all' || thread.status === filter)
    .sort((a, b) => lastMessage(b).time.localeCompare(lastMessage(a).time))
  const requested = threads.find(thread => thread.id === params.get('thread'))
  const selected = requested ?? filtered[0]
  const draftKey = selected?.id + '/' + staff
  function changeFilter(value: ThreadStatus | 'all') {
    setFilter(value)
    setParams({}, { replace: true })
  }
  return <>
    <div className={styles.heading}><div className={s.pageTitle}><h2>Shared staff inbox</h2><p>Assign student requests and follow the whole conversation in one place.</p></div>
      <label className={g.label}>View inbox as<select value={staff} onChange={event => setStaff(event.target.value)}>{courseStaff.map(name =>
        <option key={name} value={name}>{name} · {name === courseStaff[0] ? 'Instructor' : 'TA'}</option>)}</select></label>
    </div>
    <Rationale id="C1"/>
    <div className={styles.layout}>
      <section className={g.panel} aria-labelledby="queue-title">
        <div className={styles.queueHeader}><div className={s.titleGroup}><span className={s.iconTile}><InboxIcon size={18}/></span><h3 id="queue-title">Course queue</h3></div>
          <label className={g.label}>Filter by status<select value={filter} onChange={event => changeFilter(event.target.value as ThreadStatus | 'all')}>
            <option value="all">All requests</option>{statuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select></label>
        </div>
        <ul className={styles.queue}>
          {filtered.map(thread => <li key={thread.id}><Link className={styles.queueLink} aria-current={thread.id === selected?.id ? 'page' : undefined} to={'?thread=' + thread.id}>
            <div><span>{thread.messages[0].name}</span><Status status={thread.status}/></div>
            <strong>{thread.subject}</strong>
            <small><UsersRound size={14}/>{thread.owner ?? 'Unassigned'}</small>
          </Link></li>)}
        </ul>
        {!filtered.length && <p className={g.inset}>No requests match this status.</p>}
      </section>
      {selected ? <Conversation key={draftKey} thread={selected} staff={staff} draft={drafts[draftKey] ?? ''} setDraft={text => setDrafts(previous => ({ ...previous, [draftKey]: text }))}/>
        : <section className={g.editCard}><div className={s.titleGroup}><MessageSquare size={19}/><h3>No conversation to display</h3></div><p>Choose another status to see more requests.</p></section>}
    </div>
  </>
}
