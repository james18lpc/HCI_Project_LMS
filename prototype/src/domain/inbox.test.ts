import { describe, expect, it } from 'vitest'
import { inboxThreads } from '../fixtures/inbox'
import { appendReply } from './inbox'

const thread = inboxThreads[1]
const time = '2026-11-30T16:00:00Z'

describe('shared inbox replies', () => {
  it('appends the owner’s reply to the existing conversation', () => {
    const updated = appendReply(thread, 'Emery Shaw', ' Feedback is posted now. ', 0, time)
    expect(updated?.messages).toEqual([...thread.messages, {
      author: 'staff', name: 'Emery Shaw', body: 'Feedback is posted now.', time,
    }])
    expect(updated?.revision).toBe(1)
    expect(thread.messages).toHaveLength(2)
  })
  it('blocks duplicate submission from an earlier review and replies by another staff member', () => {
    const updated = appendReply(thread, 'Emery Shaw', 'Feedback is posted now.', 0, time)!
    expect(appendReply(updated, 'Emery Shaw', 'Feedback is posted now.', 0, time)).toBeNull()
    expect(appendReply(thread, 'Lina Ortiz', 'I’ll follow up.', 0, time)).toBeNull()
    expect(appendReply(thread, 'Emery Shaw', '   ', 0, time)).toBeNull()
  })
  it('blocks replies to resolved or unassigned requests', () => {
    expect(appendReply({ ...thread, status: 'resolved' }, 'Emery Shaw', 'Follow-up', 0, time)).toBeNull()
    expect(appendReply({ ...thread, owner: null }, 'Emery Shaw', 'Follow-up', 0, time)).toBeNull()
  })
})
