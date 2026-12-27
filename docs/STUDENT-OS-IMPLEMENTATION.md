# EduCore Student OS — consolidated implementation

## Product direction

The Student OS combines the compact navigation of a minimal learning hub with the specialist feature workspaces of a full academic suite. The experience is organized around five persistent navigation groups:

1. Start — Overview.
2. Learn — My courses, catalogue, Study Space, course workspace, classes, recordings, live classroom and whiteboards.
3. Practice — Daily practice, tests, assignments, question bank, exam-style papers, practice sets, revision, flashcards, mistakes, saved questions and test history.
4. Ask & Connect — Doubts, community, study assistant, mentorship and announcements.
5. More — Digital library, notes, books, downloads, formula sheets, NCERT, timetable, performance, progress, achievements, certificates, events, notifications, profile, preferences, help and store/account destinations.

On desktop, five expandable groups live in the persistent rail. On mobile, a five-destination bottom bar exposes Home, Learn, Practice, Ask and More. The More sheet contains secondary destinations.

## Workspace composition

The Student OS uses one shared shell (StudyFrame) for student destinations. The native course workspace (WorkspaceFrame) delegates student views to that shell and retains its organization/batch switcher as contextual navigation. Staff and administrator views keep their role-specific academic shell.

Individual activities retain purpose-built composition:

| Workspace | Composition |
|---|---|
| Overview | Learning summary, course cards, personal task queue, next classes and support |
| Learn / Study Space | Enrolled courses, subject/chapter access, lesson reader and classroom player |
| Practice | Filterable question bank, DPP, flashcards, revisions, mistake and saved-question views |
| Assessments | Dedicated exam catalogue, instructions, timed CBT attempt, answer review, results and assignment workflow |
| Library | Photographic bookshelf, digital book cards and resource catalogue |
| Ask & Connect | Shared navigation across doubts, community and source-based assistant; each has its own content behavior |
| Planner | Batch-scoped timetable and personal study tasks |
| Progress | Performance history, topic analysis, mastery and achievements |

## Single student learning journey

Discover or receive assigned learning → open an enrolled course → study a lesson or attend class → practise the topic → complete an assignment or eligible test → review released feedback → revise the topics that need work → continue the next learning activity.

The navigation is consolidated; academic state is not. Each activity keeps its own authoritative operation and authorization check.

## Data integrity boundaries

- Enrollments, institutional memberships, course access, class sessions, curriculum, official assessment attempts and released academic results must remain server-authorized.
- Personal study tasks and lesson completion are drawn from the student's scoped Supabase records when signed in.
- Some existing doubt/community, mentorship/event, performance, bookstore, and question-practice experiences use browser-local or demo data. Their preview state must remain visibly identified and must not be represented as a teacher response, real booking, verified grade, live event or accredited credential.
- The Study Assistant currently performs source-based lesson retrieval. It is not presented as a live generative tutor unless an approved AI provider and retrieval workflow are configured.
- Previous-year-question routes contain original exam-style sample questions where authentic licensed question papers are not available.
- Course and bookstore photographs are visual artwork only. They do not represent actual course completion or learner performance.

## Visual references applied

The interface uses the reviewed product patterns as role-specific references, not as one universal page template:

- Canvas and Moodle: course cards, timeline and schedule hierarchy.
- Khan Academy: priority learning queue and skill/mastery direction.
- Brilliant and Coursera: focused learning paths and lesson-player hierarchy.
- Quizlet: distinct study modes for recall and practice.
- Ed Discussion: question threads, replies and resolution states.
- Notion: searchable resource organization and a readable notes environment.
- ChatGPT Study Mode: guided learning behavior as a future AI-tutor direction, not a claim about the current source-search tool.

The implementation uses original EduCore components and its existing data contracts. It does not embed proprietary competitor screenshots or copy third-party brand assets.

## Photo credits

Photographic cover images currently use Unsplash image CDN assets, published as free-to-use under the Unsplash License on the source pages:

- Zoshua Colah — “Student studies at a library with books”: https://unsplash.com/photos/student-studies-at-a-library-with-books-klbApl9mxr0
- Yanhao Fang — “A person studying at a desk with books”: https://unsplash.com/photos/a-person-studying-at-a-desk-with-books-QR-XQbUVC1s
- Ashutosh Gupta — “Focused student studying at a library table with a laptop”: https://unsplash.com/photos/focused-student-studying-at-a-library-table-with-a-laptop-NASjMHJ9OhI

## Acceptance checklist

- [x] Five-group student navigation and adaptive mobile dock implemented.
- [x] Existing student destination routes remain available through the consolidated navigation.
- [x] Student course/class/assessment/calendar/whiteboard views use the shared student shell.
- [x] Course overview uses real enrollment records rather than promotional demo batch cards.
- [x] Digital Library has a dedicated bookshelf and separate resource desk.
- [x] Course and book covers use real study photography.
- [x] Preview/authoritative data boundaries are documented.
- [ ] npm run verify executed on the final commit.
- [ ] npm run build executed on the final commit.
- [ ] npm run cf:build executed on the final commit.
- [ ] Playwright and accessibility checks executed against a running browser.
- [ ] Live Worker deployment and visual screenshot comparison verified.

A source commit is not evidence of a successful build or deployment. Complete the release checks before treating the updated student experience as production-verified.
