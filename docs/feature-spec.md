# Canvas Redesign Feature Specification

Nov 29, 2026 · COMP 790 HCI Project

This specification turns our thematic analysis of eight instructors into a buildable feature list. Every feature traces back to a theme and to the interviews that support it, so each design choice can be defended with evidence.

## Prototype scope

We will build three matched workflows. Each one maps to a task instructors already perform in Canvas, so the redesign can be presented as a direct before-and-after comparison with the current experience, grounded in what our participants told us.

1. **Configure and release grades.** An instructor sets up a weighted grading policy, previews what a specific student will see, and then releases grades and comments on purpose. This workflow covers features G1 through G4 and D2.
2. **Change a deadline once.** An instructor moves one date, and every dependent due date, module item, calendar entry and reminder updates with any conflicts flagged for review. This workflow covers R2 and is where we demonstrate the AI schedule assistant, which drafts the change from a plain-language request and waits for approval.
3. **Shared staff inbox (optional).** Course staff triage student messages from one queue with a clear owner and status for each thread. This workflow covers C1 and will be built only if time allows.

We chose these three because they line up with the strongest themes in our data. Grading friction came up in all seven sessions and discoverability in six of seven, and each workflow lets us show several findings working together in a single, concrete flow.

## Must-have features

These features come from Priority 1 (flexible and transparent grading) and Priority 2 (contextual discoverability) in our thematic analysis.

| ID | Feature | What it does | Evidence |
| --- | --- | --- | --- |
| G1 | Grading policy builder | One screen to define category weights, drop rules, replacement rules (for example, a final exam that replaces the lowest midterm), bonus points and group rules, with the effect of each rule shown as it is set. | Theme 3, raised in 7 of 7 sessions. ST, AP and the joint CS instructors described weighting and scheme limitations. |
| G2 | Student-view grade preview | Shows the instructor exactly what a chosen student will see, including the running total, before anything is published. | ST: "Students who missed the announcement were shocked at their grade." |
| G3 | Release defaults and visibility status | A course-wide default for how grades and comments are posted, plus a clear status on every assignment showing whether students can see the score and the feedback. | P2: "The manual grade-posting setting is my biggest pet peeve." |
| G4 | Rubric total auto-transfer | Rubric scores fill the grade field automatically, with a visible indicator, so instructors never retype totals. | P2 described re-entering rubric totals by hand. |
| G5 | Mixed individual and group grading | Grade a group submission once while still adjusting individual scores and leaving individual comments. | P3, 10:19 to 11:29. |
| D1 | Task-oriented search | Lets instructors search by goal ("hide grades until Friday") instead of by product terminology. | Theme 2, raised in 6 of 7 sessions. |
| D2 | In-workflow feature surfacing | Offers the right tool where it is needed, such as prompting rubric creation before the instructor opens SpeedGrader. | Theme 2; P2, Excerpt 05. |

## Should-have features

These features address Priorities 3 through 5 (reuse and a single source of truth, ecosystem integration, and communication for teaching teams).

| ID | Feature | What it does | Evidence |
| --- | --- | --- | --- |
| G6 | Import reconciliation | When scores come in from Gradescope or a spreadsheet, shows what matched, what did not and what will change, with an explanation for each mismatch, before anything is applied. | EL and AP reported grade-import and Gradescope integration problems. |
| D3 | Course-type setup templates | Editable starting points and setup checklists for seminar, programming, quantitative and group-project courses, sensitive to size and staffing. | Theme 4; Priority 2. |
| R1 | Repeated assignments from a schedule | Creates a series of assignments (for example, twelve weekly lab reports) from one pattern or reusable template. | Theme 7 and Priority 3. |
| R2 | Single-change date propagation | One date change updates pages, modules and calendars together, and flags conflicts or unresolved choices instead of changing them silently. | Priority 3; shifting a timeline after a snow day was among the most supported automation tasks in Theme 7. |
| I1 | "Where this lives" map for students | A student-facing view that shows which system is authoritative for each item (Canvas, Gradescope, a course site). | Theme 1 and Priority 4; P1: "I want to minimize the number of distinct tools the students have to use." |
| C1 | Shared staff inbox | One queue for course staff with an owner, a status and one visible thread per student request. | CS-B, A09: "Everybody on the team can see it. There should be an inbox for that." |
| C2 | Private roster-keyed posting | Sends each student their own information (such as a seat assignment) with view confirmation and a student-view preview. | The joint CS instructors used a Google Sheet for private seat information. |
| C3 | Role-aware notification defaults | Notification behavior that adjusts to role, team size and ownership. | P2 found self-triggered notifications cluttered as a solo instructor (Excerpt 28). |

## Could-have features

These are worthwhile but either depend on the features above or are harder to demonstrate convincingly with mock data.

| ID | Feature | What it does | Evidence |
| --- | --- | --- | --- |
| A1 | Lecture record-and-post pipeline | Turns a recorded lecture into a posted, captioned module item in one step. | P3, 13:47: "The students can't rely on it because it's not uploaded in a timely fashion." |
| A2 | AI-drafted routine replies | Drafts answers to common student questions for staff to edit and send. Nothing is sent without approval. | Theme 7; Priority 6. |
| A3 | Natural-language course data queries | Answers questions such as "which students have not submitted Lab 4" from course data, showing the query it ran. | Theme 7; Priority 6. |
| G7 | Small-class and large-class grading views | An overview grid for small classes and a problem-by-problem view for large ones. | P1, Excerpt 10: "The larger the class is, the more the Gradescope setup would be preferable to the Canvas one." |
| R3 | Carry settings forward | Copies course settings, policies and structure into a new term with a review step. | Priority 3; Theme 7. |

## AI features

**Note on existing Canvas AI.** Canvas does offer AI capabilities through Instructure's IgniteAI, but they sit in paid Canvas tiers that UNC does not currently have. Under the tier structure Instructure announced on April 21, 2026, the agentic IgniteAI Agent is available only in Canvas Next, and Grading Assistance requires Canvas Plus or Canvas Next. Because UNC instructors cannot use these features today, our prototype explores comparable bounded automation and holds it to the requirements our participants described.

AI or automation came up in all seven sessions, including sessions where participants rejected it or saw no use case. Support was strongest for low-risk, structured and reviewable tasks, which is why the prototype uses AI only for the schedule assistant in R2 and, as stretch goals, for A2 and A3.

### Requirements for every AI feature

- The instructor sees a preview, can edit it and must explicitly approve before any consequential action takes place.
- Structured, reversible automation is preferred over open-ended generation whenever the task can be solved conventionally.
- The feature follows course-specific rules and templates rather than acting as a generic assistant. As CS-B put it, "If it were made to be useful or applicable to any type of course, I think it would not be useful to anyone."
- The interface shows what data the AI accessed and keeps an audit trail of what it proposed and what was approved.
- The instructor keeps every evaluative and pedagogical decision. P3 described AI grading as "an abdication of my job, which is to provide you feedback."

## Out of scope

These directions were weakly supported or actively resisted in the interviews, so we are deliberately not building them.

- A generic content-generation chatbot as the primary redesign.
- Autonomous AI grading.
- AI-based misconduct determination or AI detection presented as reliable evidence.
- Replacing specialist tools such as Gradescope just to make Canvas more feature-complete.
- A single fixed course template presented as appropriate across disciplines and class sizes.

## Verify in a Canvas sandbox first

Our analysis notes that some "missing" features may already exist but go unnoticed, which is itself Theme 2. Before we build, we should check these in a Canvas sandbox:

- A course-level grade posting policy (affects G3).
- The rubric option to use it for grading, which may already transfer totals (affects G4).
- Weighted assignment groups with drop-lowest rules (affects part of G1).
- Per-student grading on group assignments (affects G5).

If any of these already exist, the feature changes from "build it" to "surface it at the point of need," which still fits our findings. Final-exam replacement rules and import reconciliation appear to be genuine gaps.

## Sources

- Team thematic analysis of eight instructor interviews across seven sessions (Thematic_Analysis.pdf), Sections 3 through 12.
- [Instructure Introduces Simplified Canvas Tiers and Ecosystem Updates](https://www.nasdaq.com/press-release/instructure-introduces-simplified-canvas-tiers-and-ecosystem-updates-new-next), Instructure press release, April 21, 2026.
- [Feature Overview: IgniteAI Agent for Canvas](https://community.instructure.com/en/discussion/664514/feature-overview-igniteai-agent-for-canvas), Instructure Community.
