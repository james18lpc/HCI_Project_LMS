import { useEffect, useId, useRef, type ReactNode } from 'react'
import { ChevronDown, Layers, X } from 'lucide-react'
import { students } from '../fixtures/course'
import s from './ui.module.css'

export function Brand() {
  return <div className={s.brand}><span className={s.brandMark}><Layers size={22} strokeWidth={2.4}/></span>Teaching Tar Heels</div>
}

export function StudentSelect({ value, onChange, label = 'Sample student' }: { value: string; onChange: (id: string) => void; label?: string }) {
  const person = students.find(student => student.id === value)!
  return <label className={s.studentSelect}>
    <span className={s.avatar} aria-hidden="true">{person.name.split(' ').map(n => n[0]).join('')}</span>
    <span><span className={s.micro}>{label}</span><strong>{person.name}</strong></span>
    <ChevronDown size={16} aria-hidden="true"/>
    <select aria-label="Select student" value={value} onChange={e => onChange(e.target.value)}>
      {students.map(student => <option key={student.id} value={student.id}>{student.name}</option>)}
    </select>
  </label>
}

export function ConfirmDialog({ title, children, action, onConfirm, onClose }: {
  title: string; children: ReactNode; action: string; onConfirm: () => void; onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => element.close()
  }, [])
  return <dialog ref={dialog} className={s.dialog} aria-labelledby={id} onCancel={onClose}>
    <div className={s.cardHead}><h2 id={id}>{title}</h2><button className={s.iconButton} aria-label="Close dialog" onClick={onClose}><X size={20}/></button></div>
    {children}
    <div className={s.actions}><button className={s.secondary} autoFocus onClick={onClose}>Cancel</button><button className={s.primary} onClick={onConfirm}>{action}</button></div>
  </dialog>
}
