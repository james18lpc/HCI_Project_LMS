import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Shell } from './app/Shell'
import { Policy } from './features/Policy'
import { Preview, StudentRoute } from './features/StudentGrades'
import { Gradebook } from './features/Gradebook'
import { AssignmentGrading } from './features/AssignmentGrading'
import { useDemo } from './store/demo'

window.addEventListener('storage', event => {
  if (event.key === useDemo.persist.getOptions().name) void useDemo.persist.rehydrate()
})

createRoot(document.getElementById('root')!).render(<React.StrictMode><BrowserRouter><Routes>
  <Route element={<Shell/>}>
    <Route path="/grading" element={<Gradebook/>}/>
    <Route path="/grading/assignments/:assignmentId" element={<AssignmentGrading/>}/>
    <Route path="/grading/policy" element={<Policy/>}/>
    <Route path="/grading/preview/:studentId" element={<Preview/>}/>
  </Route>
  <Route path="/student/:studentId/grades" element={<StudentRoute/>}/>
  <Route path="*" element={<Navigate replace to="/grading/policy"/>}/>
</Routes></BrowserRouter></React.StrictMode>)
