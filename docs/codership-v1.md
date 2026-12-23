# Codership v1 release plan

## Release acceptance criteria
Two separate student accounts can collaborate on a project: an owner creates a project and invites a member; the member accepts, sees assigned tasks, updates status and submits a contribution link; the owner reviews the work and sees real progress. An unrelated account cannot read or alter private project data. The entire demo and tests are reproducible from a fresh checkout.

## Verified repository baseline
- Existing client manifest: Next.js 16, TypeScript, React 19, Tailwind 4, Axios, React Hook Form and Zod.
- Existing server manifest: NestJS 11, TypeScript, Prisma 6, PostgreSQL, Passport/JWT, bcrypt, cookie handling, Jest and Supertest.
- Existing Prisma models: User, Project and Task; project ownership, status and task priority/status already have fields. Membership, invitations, task assignee and feedback require explicit modeling and access checks.
- Build, runtime, test database and feature behavior must be established from execution; presence of manifests does not establish that they pass.

## Fifteen development milestones
| Day | Goal | Acceptance evidence |
|---|---|---|
| 1 | Repository audit, dependency installation, environment checklist and baseline tests | Document actual build and test results, missing configuration, type/API gaps. |
| 2 | Align client types, API configuration and error states; repair build issues | Production build/type checks and successful project loading. |
| 3 | Stabilize registration, login, refresh and logout | Real test accounts and negative cases; no secrets checked in. |
| 4 | Stabilize project/task CRUD and ownership checks | Persistence, validation, unauthorized access tests. |
| 5 | Add membership model and migration; enforce owner/member policies | Membership access and outsider denial tests. |
| 6 | Add invitations and acceptance/decline flows | Owner and recipient can use separate sessions; duplicates and revocation handled. |
| 7 | Complete team interface and role management | Membership state persists after reload; owner-only management. |
| 8 | Add task assignment and personal task view | Member sees only assigned or permitted tasks; invalid assignment rejected. |
| 9 | Task comments, contribution links and review feedback | Two accounts can discuss a submission; outsiders cannot view it. |
| 10 | Real dashboard, analytics and project progress | Empty state and live data reflect actual records. |
| 11 | Profile/settings and navigation | Validations, clear errors and persisted settings as applicable. |
| 12 | Responsive UI, accessibility and failure states | Core paths work at narrow and wide viewport sizes. |
| 13 | Security and integration regression tests | Repeatable isolated-database owner/member/outsider scenarios. |
| 14 | Fresh checkout verification, seed/demo, and documentation | Another developer can reproduce the demo; no production dependencies. |
| 15 | Final fixes and release review | Record actual checks, demonstrated features, known limitations, and ready-for-review status only if criteria pass. |

## Engineering workflow
Use branch `dot/codership-v1`; leave `main` unchanged. Preserve existing working behavior. Commit only meaningful changes, with a descriptive message and relevant test evidence. Maintain a progress log with commit IDs and blockers. No force pushing or automatic merge, no production migrations, no paid services or public deployment as part of this release. Use isolated, disposable test credentials and document required configuration without committing secrets.

Scope prioritizes working team collaboration and project management. Public discovery, automated teammate matching, real-time chat and full GitHub OAuth inside Codership are distinct follow-on features unless added explicitly. Contribution links to GitHub suffice for the first release.
