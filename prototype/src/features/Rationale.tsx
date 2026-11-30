import { useDemo } from '../store/demo'
import styles from './grading.module.css'

const evidence = {
  C1: { theme: 'Priority 5 · Communication for teaching teams', text: '“Everybody on the team can see it. There should be an inbox for that.”', source: 'CS-B, A09' },
  R2: { theme: 'Theme 7 · Bounded automation / Priority 3 · Single source of truth', text: 'Shifting a timeline after a snow day was among the most supported automation tasks in the interviews.', source: 'Interview evidence summary' },
  G1: { theme: 'Theme 3 · Flexible and transparent grading', text: 'ST, AP and the joint CS instructors described limits on weighting and grading schemes. This theme appeared in all seven sessions.', source: 'Interview evidence summary' },
  G2: { theme: 'Theme 3 · Flexible and transparent grading', text: '“Students who missed the announcement were shocked at their grade.”', source: 'ST' },
  G3: { theme: 'Theme 3 · Flexible and transparent grading', text: '“The manual grade-posting setting is my biggest pet peeve.”', source: 'P2' },
  G4: { theme: 'Theme 3 · Flexible and transparent grading', text: 'P2 described re-entering rubric totals by hand.', source: 'Interview evidence summary' },
  D2: { theme: 'Theme 2 · Contextual discoverability', text: 'The spec links P2’s experience to surfacing rubric creation where grading begins.', source: 'Evidence summary · P2, Excerpt 05' },
}

export function Rationale({ id }: { id: keyof typeof evidence }) {
  const show = useDemo(state => state.rationale)
  if (!show) return null
  const item = evidence[id]
  return <aside className={styles.evidence} aria-label={'Design rationale for ' + id}>
    <strong>{id}</strong><div><b>{item.theme}</b><p>{item.text} <small>— {item.source}</small></p></div>
  </aside>
}
