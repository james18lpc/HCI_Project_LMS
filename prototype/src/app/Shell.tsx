import { useState } from 'react'
import { BookOpen, CalendarDays, ClipboardList, Eye, GraduationCap, Inbox, RotateCcw, SlidersHorizontal, UsersRound } from 'lucide-react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { course, students } from '../fixtures/course'
import { useDemo } from '../store/demo'
import { Brand, ConfirmDialog } from './components'
import s from './ui.module.css'

export function Shell() {
  const [confirm, setConfirm] = useState(false)
  const [resetKey, setResetKey] = useState(0)
  const [notice, setNotice] = useState('')
  const studentId = useDemo(state => state.studentId)
  const reset = useDemo(state => state.reset)
  const { rationale, toggleRationale } = useDemo()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const preview = pathname.includes('/preview/')
  const policy = pathname === '/grading/policy'
  const scheduling = pathname.startsWith('/schedule')
  const inbox = pathname === '/inbox'
  const gradebook = pathname === '/grading' || pathname.startsWith('/grading/assignments/')
  return <>
    <a href="#main" className={s.skip} onClick={event => {
      event.preventDefault()
      document.getElementById('main')?.focus()
    }}>Skip to workspace</a>
    <header className={s.top}><div className={s.topInner}><Brand/><span className={s.workspace}>Faculty workspace</span>
      <div className={s.profile}><span><strong>{course.instructor}</strong><small>Instructor</small></span><b aria-hidden="true">AR</b></div>
    </div></header>
    <div className={s.container}>
      <section className={s.banner} aria-label="Course information">
        <div className={s.bannerText}><div className={s.courseCode}><GraduationCap size={16}/>{course.code}</div>
          <h1>{course.name}</h1><div className={s.courseMeta}><span><CalendarDays size={15}/>{course.term}</span><i/><span><UsersRound size={16}/>{students.length} students</span></div>
        </div>
        <div className={s.art} aria-hidden="true"><div className={s.grid}/><div className={s.sheetBack}/><div className={s.sheet}><div className={s.sheetLine}/><div className={s.shapes}><i/><b/><em/></div><div className={s.sheetFoot}/></div><div className={s.crossOne}>+</div><div className={s.crossTwo}>+</div></div>
      </section>
      <div className={s.toolRow}><nav className={s.nav} aria-label="Course tools"><Link className={policy ? s.active : ''} aria-current={policy ? 'page' : undefined} to="/grading/policy"><SlidersHorizontal size={17}/>Grading policy</Link>
        <Link className={gradebook ? s.active : ''} aria-current={gradebook ? 'page' : undefined} to="/grading"><ClipboardList size={17}/>Gradebook</Link>
        <Link className={preview ? s.active : ''} aria-current={preview ? 'page' : undefined} to={'/grading/preview/' + studentId}><Eye size={18}/>Student preview</Link>
        <Link className={scheduling ? s.active : ''} aria-current={scheduling ? 'page' : undefined} to="/schedule"><CalendarDays size={17}/>Schedule</Link>
        <Link className={inbox ? s.active : ''} aria-current={inbox ? 'page' : undefined} to="/inbox"><Inbox size={17}/>Staff inbox</Link></nav>
        <label className={s.rationaleSwitch}><input type="checkbox" role="switch" checked={rationale} onChange={toggleRationale}/>Design rationale</label></div>
      <main id="main" key={resetKey} tabIndex={-1}><Outlet/></main>
      <footer className={s.footer}><span><BookOpen size={15}/>{course.code} · Course workspace</span><button onClick={() => setConfirm(true)}><RotateCcw size={14}/>Reset demo data</button></footer>
      <div role="status" className={s.small}>{notice}</div>
    </div>
    {confirm && <ConfirmDialog title="Reset demo data?" action="Reset demo data" onClose={() => setConfirm(false)} onConfirm={() => {
      reset(); setConfirm(false); setResetKey(k => k + 1); setNotice('Demo data reset.'); navigate('/grading/policy')
    }}><p>Restore the original grades, course policy, schedule, and inbox, and clear demo activity.</p></ConfirmDialog>}
  </>
}
