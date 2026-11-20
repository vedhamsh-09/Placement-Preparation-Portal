# Placement Preparation Portal — Implementation Proposal

## Product outcome
Build a cohesive placement-preparation workspace that is genuinely usable end-to-end, not a collection of decorative pages. Preserve the user's full feature intent: landing/auth, personalized dashboard and analytics, career paths and roadmaps, resources, coding, aptitude, quizzes/tests, interview/company prep, placement roadmap, resume builder, feedback, admin, goals/gamification, notifications, search, profile and settings. Every shipped navigation item must lead to a useful working route; activity-based numbers must come from actual stored activity, not invented student analytics.

## 2026-11-20 requested work
Fix the reproduced Overview query failure on the managed TiDB database, then verify both Overview and Progress Analytics against the real read-only router. Add a persisted course catalog/enrollment/lesson-progress flow and a “My Courses” workspace page whose counts come only from the signed-in student's enrollments. Add filterable representative company-style multiple-choice practice sets; clearly state that these are original editorial questions, not official or current employer test questions. Add a Coding workspace with language filters and focused topic links to the official [LeetCode problem set](https://leetcode.com/problemset/) and [CodeChef practice](https://www.codechef.com/practice). It must not pretend to execute or grade code inside Pathway. Keep the changes within the existing free managed stack and avoid paid execution services or generative assets.

External-page review confirmed LeetCode's official problem set exposes topic/tag problem collections and CodeChef's official practice site exposes topic-specific sets, including arrays, strings, sorting, and stack/queue practice. The workspace links directly to those provider pages; submissions and language/runtime settings stay on the external provider.

## Credit-conscious delivery approach
Use the already-initialized managed React/Express/tRPC/Drizzle project, server and MySQL database; avoid adding paid services or image/model generation. Implement a durable core around real Manus OAuth identity, role-checked tRPC procedures and user-owned database records. Reuse seeded career/resource/practice content but clearly distinguish it from user activity. First complete the connected workflows that underpin the portal—identity/profile, dashboard/activity, career roadmap progress, resources/bookmarks, practice/quiz attempts, feedback, and admin content—then add the remaining module workflows on the same data model within the available task budget. Favor working narrow flows over many empty or fake surfaces.

No user-supplied third-party provider or execution-service credentials are present in the initialized project. Until the required service is configured, do not display email/password or Google login as operational, do not claim email verification/password recovery is working, and do not simulate code execution. Keep those service-dependent capabilities clearly explained/unavailable, while supporting real Manus OAuth and all implemented nondependent workflows. Any future Google/SMTP/Judge0/Piston integration must be explicitly configured and securely stored; never run student code on the application server.

## Technical approach
- Frontend: existing React + TypeScript + Tailwind + Wouter, responsive dark-first design, Lucide, Framer Motion/Recharts only where useful.
- Backend: existing Express + tRPC, Zod input validation, protected procedures, per-user ownership checks, and admin checks on every admin mutation.
- Auth: preserve the starter's Manus OAuth flow, validated application session and `webdev_app_session` cookie behavior; add profile/onboarding around the authenticated identity. Do not invent development users or bypass auth.
- Persistence: add additive Drizzle MySQL schema/migrations and query helpers for profiles, goals/activity/study sessions, career paths/roadmap phases/progress, resources/bookmarks/completions, course catalog/enrollments/lesson completions, company-tagged practice questions/attempts, notes, feedback/replies, notifications, resumes and achievements as actual implemented flows require. Seed editorial content idempotently; never seed student activity or course enrollment as if real.
- Uploads: only implement when the platform storage runtime is available; validate type, size and ownership server-side, retain object metadata in the database and use stable `/manus-storage/...` references.
- Service-dependent capabilities: isolate code-execution and external-auth entry points behind explicit configuration/status. No browser-only mock execution, canned output, or false “Accepted” result.

## Experience and visual system
- Movement: cinematic editorial SaaS, with Linear/Vercel restraint and a subtle sci-fi atmosphere, based on the user's chosen dark cinematic reference.
- Principles: high signal-to-noise; strong hierarchy; activity-informed personalization; subtle, purposeful motion.
- Color: midnight/near-black surfaces with electric crimson/pink as the ownable action color and blue/violet for secondary information; green only for genuine success; muted silver text and restrained glass borders.
- Layout: persistent collapsible workspace rail on desktop, compact drawer on mobile, broad editorial content canvas, asymmetric hero and data panels instead of a generic centered dashboard grid.
- Signature elements: thin luminous crimson progress strokes; softly layered dark glass panels; compact orbital/trajectory motifs to echo a student's placement journey.
- Interaction: every button/action has a meaningful outcome or a clear unavailable reason; forms validate and confirm; focus, keyboard and mobile states remain clear.
- Animation: brief ease-out transitions and low-amplitude ambient gradients; respect reduced-motion and avoid constant particle or gaming effects.
- Typography: use a clean editorial sans for headlines and legible UI sans for labels/body; use available system fonts first to avoid font/network dependencies.
- Brand: an ambitious, focused preparation studio for university students; precise, encouraging and credible. Sample voice: “Build the signal behind your next opportunity.” / “One focused session moves the whole path forward.”
- Mark: compact rising-path monogram paired with a refined wordmark; signature brand color is electric crimson.

## Project structure
- `client/src/App.tsx`, `pages/`, `components/`, `contexts/`, `lib/`: routes, shared layout, feature views, theme and typed tRPC client.
- `server/routers.ts`: top-level feature routers and route composition.
- `server/portalRouter.ts`, `server/seed.ts`: account-scoped feature procedures and idempotent editorial seeding.
- `server/db.ts`: database connection and typed persistence helpers.
- `drizzle/schema.ts`, `drizzle/`: relational schema and committed additive migrations.
- `shared/`: reusable Zod contracts/constants consumed by client and server.
- `client/public/manus-routes.json`: synchronized page route manifest and brand asset location for all actual page paths.

## Delivery constraints
This is a large product brief and one available-credit task cannot honestly guarantee every advanced enterprise subsystem plus third-party infrastructure. Delivery will prioritize working end-to-end pathways, clearly label seeded editorial material, and report any provider-dependent features that remain gated rather than spending credits on simulated functionality. No paid external provider, public shared code-execution endpoint, or model/image generation will be introduced without a separate user-approved decision.
