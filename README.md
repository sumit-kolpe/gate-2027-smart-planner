# GATE 2027 — Smart Preparation Planner

Study Smarter. Stay Consistent. Score Higher.

Research & Prepared by Sumit Kolpe. An independent CS and IT study planner with 218 trackable topics, six recent papers, a local adaptive calendar and two raw-marks calculators.

## Run locally

Requires Node.js 20 or later. The application and production build have no npm dependencies.

```sh
npm run dev
```

Open http://127.0.0.1:4173. To validate and build:

```sh
npm run lint
npm test
npm run build
npm run preview
```

The build creates the static site in `dist/` and a portable `dist/GATE-2027-Planner.html` that opens directly in a browser. Export your progress before changing devices, browser profiles, file locations or hosting origins.

## Use the planner

1. Open Settings to choose your target date and time in India, study start, budget, rest days, target marks, learning priority and subject-hour estimates.
2. In Syllabus tracker, enable prior-progress entry for concepts already learned. Turn it off when you begin tracking daily work.
3. Log today’s sessions on the dashboard or study plan. A split session saves its minutes. Completing its last block marks the topic learned. Topic and subject checkboxes let you record learning accomplished outside a scheduled session.
4. Use the weekly calendar and roadmap to compare original, projected and actual subject finish dates. Practice and revision have independent records.
5. Export and import JSON in Settings to transfer or back up your work. All data stays in the browser. There is no account, analytics service or cloud sync.

## How scheduling works

The engine budgets integer minutes from the later of today and the selected start through the day before the exam. Rest days and logged session time reduce available capacity. It reserves a scaled aptitude and mathematics allocation, then chooses unfinished core work using sequence, prerequisites, topic priority and historical marks per estimated hour. Time pressure increases the emphasis on marks per hour. Mathematics modules begin with discrete mathematics. Prerequisites guide recommendations while all tracker controls remain available.

Session estimates divide an editable subject budget across its topics. A simulated schedule carries partial topics across days. Completed concepts leave the conceptual queue immediately. Small revision allocations grow near the deadline, with mixed drills and full-paper sessions once the conceptual workload is complete. When capacity is insufficient, the plan reports the number of uncovered concepts.

The baseline is established on first use. Initial preferences and prior-progress entry can adjust it before the first logged activity. After activity starts it survives reloads and subsequent settings changes. Study days saved are measured against the original deadline, once per subject. The baseline daily budget converts those days to nominal hours. Future sessions are forecasts. Existing progress never creates a streak entry.

## Research and exam target

Data reviewed on 7 December 2026. Each session contains 65 questions and 100 marks. The six sessions total 390 questions and 600 marks. Subject averages, ties, ranges and cumulative coverage are computed from the underlying cells. The original recent marks matrix passed the audit without a balancing adjustment.

- Official [2027 dates](https://gate2027.iitm.ac.in/important_dates), [paper pattern](https://gate2027.iitm.ac.in/question_paper_pattern), [syllabi](https://gate2027.iitm.ac.in/exam_papers_and_syllabus) and [historical papers](https://gate2027.iitm.ac.in/download) are published by IIT Madras.
- Recent cell-by-cell marks and question counts follow [ProSyllabus](https://www.prosyllabus.com/hub/gate-cs-topic-wise-weightage). The separate 2012–2026 series uses [Practice PYQ](https://practicepyq.com/blog/gate-cse-subject-wise-weightage). Mathematics module estimates use the six recent columns in [Lemyte](https://lemyte.com/gate/blog/gate-cs-weightage).
- The published dates list February 6, 7, 13, 14, 20 and 21. The default of February 6 at 09:30 IST is a conservative provisional preparation deadline. A specific CS sitting was unverified at review time.
- The supplied 2027 CS syllabus and the separately listed aptitude syllabus govern the tracker. The changes page compares official 2026 and 2027 wording. Pipeline hazards were already explicit in 2026.
- Subject tagging varies by publisher. Historical comparisons predate the syllabus revision. The partial-coverage model assumes equal shares within a subject. No individual topic marks, predicted ranks or scaled GATE scores are inferred.

## Source layout and updates

| Location | Responsibility |
| --- | --- |
| `src/data.js` | Marks, question counts, long-term averages, study-order rationale and reference links |
| `src/syllabus.js` | Permanent topic identifiers, module membership, labels and editorial priorities |
| `src/engine.js` | Calendar, budgets, historical coverage, score math, milestones and activity |
| `src/storage.js` | Versioned state validation, prior-schema defaults and recovery |
| `src/app.js` | Hash routes, shared state and user actions |
| `src/*views.js`, `dashboard.js`, `settings.js`, `ui.js` | Dashboard, accessible controls, charts, tables and page views |
| `style.css` | Responsive layout, theme tokens and reduced-motion rules |
| `tests/planner.test.js` | Data invariants and scheduling regressions |
| `scripts/browser-check.js` | Browser workflows, backup restoration, offline edition and responsive QA |

Keep topic IDs stable when renaming or reordering topics. Add unique IDs for new topics. Preserve the versioned storage key and migrate old records when changing data shapes. Update the review date, references and data assertions together. Existing users keep their chosen target date when defaults change.

The browser check optionally uses an existing Playwright installation. Set `QA_BROWSER_MODULE` to its package path and `QA_BROWSER_EXECUTABLE` to Chromium if needed, run the build, then run `node scripts/browser-check.js`. The test serves the built files at a simulated Pages project path and checks the portable edition separately.

## GitHub Pages

The workflow in `.github/workflows/pages.yml` runs source checks and tests, builds the app and deploys `dist/` on pushes to `main`. Select **GitHub Actions** as the Pages source in repository settings. Relative asset URLs and hash routes support project subpaths and refreshed deep links. To update the live site, push a tested change to `main` and check the Pages environment deployment.

The expected project address is https://sumit-kolpe.github.io/gate-2027-smart-planner/.

