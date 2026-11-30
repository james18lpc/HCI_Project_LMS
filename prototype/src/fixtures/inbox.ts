import type { InboxThread } from '../domain/inbox'
import { course, students, teachingAssistants } from './course'

export const courseStaff = [course.instructor, ...teachingAssistants]

export const inboxThreads: InboxThread[] = [
  {
    id: 'portfolio', studentId: 's1', subject: 'Portfolio critique submission format', owner: null, status: 'new', revision: 0,
    messages: [{ author: 'student', name: students[0].name, body: 'Can I submit a link to my interactive prototype alongside the portfolio PDF? I’d like you to be able to try the transitions.', time: '2026-11-30T14:42:00Z' }],
  },
  {
    id: 'feedback', studentId: 's2', subject: 'Usability report feedback', owner: teachingAssistants[0], status: 'in-progress', revision: 0,
    messages: [
      { author: 'student', name: students[1].name, body: 'I can see my usability report score but not the feedback. Is there somewhere else I should look?', time: '2026-11-30T13:20:00Z' },
      { author: 'staff', name: teachingAssistants[0], body: 'Thanks for checking. I’ll confirm whether the comments have been released and follow up here.', time: '2026-11-30T14:10:00Z' },
    ],
  },
  {
    id: 'exam', studentId: 's5', subject: 'Final exam study materials', owner: null, status: 'new', revision: 0,
    messages: [{ author: 'student', name: students[4].name, body: 'Should we review the accessibility audit readings for the final exam?', time: '2026-11-30T13:50:00Z' }],
  },
  {
    id: 'office', studentId: 's8', subject: 'Studio office hours location', owner: teachingAssistants[1], status: 'resolved', revision: 0,
    messages: [
      { author: 'student', name: students[7].name, body: 'Is Friday’s office hour in the usual studio?', time: '2026-11-27T13:15:00Z' },
      { author: 'staff', name: teachingAssistants[1], body: 'Yes, we’ll be in the usual studio. The location is also on the course calendar.', time: '2026-11-27T13:31:00Z' },
    ],
  },
]
