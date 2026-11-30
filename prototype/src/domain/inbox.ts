export const threadStatuses = {
  new: 'New',
  'in-progress': 'In progress',
  resolved: 'Resolved',
} as const

export type ThreadStatus = keyof typeof threadStatuses
export type InboxMessage = { author: 'student' | 'staff'; name: string; body: string; time: string }
export type InboxThread = {
  id: string
  studentId: string
  subject: string
  owner: string | null
  status: ThreadStatus
  revision: number
  messages: InboxMessage[]
}

export function appendReply(thread: InboxThread, author: string, body: string, expectedRevision: number, time: string): InboxThread | null {
  const text = body.trim()
  if (!text || thread.owner !== author || thread.status === 'resolved' || thread.revision !== expectedRevision) return null
  return {
    ...thread,
    revision: thread.revision + 1,
    messages: [...thread.messages, { author: 'staff', name: author, body: text, time }],
  }
}
