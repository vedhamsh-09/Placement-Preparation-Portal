# Placement Preparation Portal

Pathway is a React / Express / tRPC / Drizzle placement-preparation workspace adapted from the Sandbox `web-db-user` template.

## Commands

- `pnpm dev`: development server; honors `PORT` (default 3000).
- `pnpm build` / `pnpm start`: build and serve `dist/index.js` and `dist/public/`.
- `pnpm db:migrate`: apply checked-in migrations. `pnpm db:push`: generate and apply a schema change.
- `pnpm exec tsx server/seed.ts`: idempotently insert editorial content.
- `pnpm check` / `pnpm test`: TypeScript and application tests.

## Working features

The first connected release supports the supplied Manus OAuth session; account-scoped profile, goal, study-session, roadmap, bookmark/resource-completion, note, practice-attempt, feedback, notification and data-export flows; dark/light settings; search; career/roadmap and learning-resource discovery; dashboard and progress analytics; and role-checked resource and feedback administration. The Overview date aggregation was corrected for the managed TiDB grouping mode and verified with a read-only router call against the actual database.

**My Courses** contains eight editorial courses. Students enroll for themselves and mark individual lessons complete; enrolled, in-progress, completed, average-progress and completed-lesson counts are derived from those real records. No enrollment is seeded. Dashboard and analytics course totals are server-derived from the signed-in user's course records.

**Practice Sets** supports topic filters and company-selectable representative sets for Accenture, Amazon, Cognizant, Infosys, TCS and Wipro. The 12 company-tagged questions are original editorial examples based on common patterns, not official or current employer tests. Student answers are evaluated on the server and stored as account-owned attempts; the answer key is not sent before submission.

**Coding practice** lets students choose Python, Java, C++, C, JavaScript or SQL, see a focused prompt and open topic sets on the official [LeetCode problem set](https://leetcode.com/problemset/) and [CodeChef practice page](https://www.codechef.com/practice). Coding runs on those external services. Pathway does not execute, submit, or grade source code, and does not mirror external account history.

The eight courses, 14 career paths and roadmaps, 14 resources, and 20 multiple-choice questions are editorial starter content. They do not imply student activity, user completion, official company material, or placement outcomes. No student profiles, sessions, goals, enrollments, attempts or feedback are seeded.

The dashboard counts only explicitly self-reported study minutes as study time. Practice attempts and course lessons do not invent durations. The activity visualization distinguishes logged minutes from other saved learning events. Admin procedures enforce server-side roles; student records are scoped to the authenticated user. The process-local mutation limit is 60 authenticated writes per user per minute and is not distributed across replicas.

## Setup

The managed MySQL/TiDB database is shared by development and published deployments. The checked-in migrations are additive and do not reset the database. Do not use destructive reset commands.

```sh
pnpm install --frozen-lockfile
pnpm db:migrate
pnpm exec tsx server/seed.ts
pnpm check
pnpm test
pnpm build
pnpm dev
```

`server/seed.ts` is idempotent and inserts 14 career paths, their roadmap phases, 14 resources, eight courses and 20 practice questions. It never seeds users, profiles, goals, attempts, progress, feedback, notes, course enrollments or study sessions. Existing editorial records are not overwritten.

## Authentication and first administrator

Login uses the supplied Manus OAuth flow; there is no simulated Preview user, password account or Google login. The application retains the starter's `webdev_app_session` cookie name and cross-site HTTPS Preview settings.

Admin APIs use server-side `adminProcedure` authorization. Establish the first administrator as a project operator:

1. Sign in once with the intended owner's Manus account so its user record exists.
2. Obtain that account's exact Manus `openId` from its authorized server-side user record.
3. Set the protected server environment variable `OWNER_OPEN_ID` to that exact identifier. Never expose it through a `VITE_` variable or client config.
4. Sign out and back in; the OAuth upsert grants `admin` only to the matching `openId`.
5. Confirm the Content Studio works for that account and returns a server-side forbidden response to an ordinary student.

Do not create a public self-promotion endpoint. The owner identity must be established by the project operator.

## Deliberately not connected

No isolated code-execution provider or credentials are configured, so the app does not claim to run code or grade coding submissions. Timed test series, resume/PDF builder, full interview and company preparation, customized general 12-month placement plan, file uploads, embedded coding editor/problem catalog, and full admin CRUD for careers/questions/tests/companies remain unimplemented. The practice set is untimed multiple choice, not a full exam system. Notifications currently cover material feedback updates. Do not treat those phased capabilities as available until implemented and integrated.

## Validation evidence

The delivered application was checked with `pnpm check`, `pnpm test`, `pnpm build`, static route-manifest validation and an unauthenticated health check. Read-only router smoke tests against the managed database verified Overview, Progress Analytics, the eight-course catalog, six company filters, hidden answer keys and course search. Mutating authenticated course/enrollment flows should still be exercised by the project owner using a real signed-in account before production publication.
