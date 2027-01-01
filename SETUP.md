# Local API configuration

The default development URLs are client http://localhost:3000 and API http://localhost:3001.

- Copy `client/env.example` to `client/.env.local` if you need to change the API URL. Set `NEXT_PUBLIC_API_URL` to the backend URL. Next.js embeds this public variable at build time; restart development or rebuild production when it changes. Never put secrets in public variables.
- Copy `server/env.example` to `server/.env` for a new local setup. Preserve existing local settings. Replace the database and JWT placeholders with your own local database connection and a strong random secret.
- Set `CLIENT_ORIGINS` to a comma-separated list of exact permitted frontend HTTP(S) origins (no paths or wildcard). Credentialed CORS is restricted to these origins.
- Keep both services on the same site for cookie authentication (for local use, prefer localhost consistently). In production, set NODE_ENV=production, serve both services over HTTPS on the same site, and configure exact CLIENT_ORIGINS. Cookies become Secure. Do not deploy example database credentials or JWT_SECRET.
- Keep real environment files and credentials outside Git.

## Integration checks

- Client: `npm run build` and `node --experimental-strip-types --test tests/api-error.test.mjs` (Node 22.6+).
- Server: `npm run build` and `npm test -- --runInBand config/cors.spec.ts`.
- With both services running, open the Projects and Tasks pages. Stop the API and retry: a connection error should replace the empty state. Restart the API and click Try again. For project details, check the task list's independent loading/retry state.


## Session behavior

Sign up and sign in normally. Auth tokens are HttpOnly cookies, not browser storage or JSON response fields. The short-lived access token is automatically refreshed; refresh tokens rotate and the previous token is rejected. Logging out revokes the matching server-side session, even when the access token has expired. One active login per account is supported; a new login revokes the previous session. Older pre-upgrade sessions require a fresh sign-in. Password recovery and multi-device sessions are not implemented yet.

## Project and task access

Projects retain their original owner via `Project.ownerId`. Each accepted collaborator has at most one `ProjectMember` row (unique project and user), with role ADMIN or MEMBER. Deleting a project or a collaborator account removes its memberships. Existing projects and tasks require no backfill.

| Capability | Owner | Admin | Member | Outsider |
| --- | --- | --- | --- | --- |
| List/read project and tasks | Yes | Yes | Yes | No |
| Edit project settings | Yes | Yes | No | No |
| Create/edit/delete tasks | Yes | Yes | No | No |
| Delete project | Yes | No | No | No |

Denied or missing records return 404. Project/task updates cannot transfer ownership, add members or move tasks between projects. Project deletion also deletes its tasks. Membership is granted through the invitation/application lifecycle below; there is no direct client API to create a membership or choose its role. Members may update only the status of tasks assigned to them, using the dedicated status endpoint.

After reviewing the new migration, apply it only to your configured development database with `npx prisma migrate deploy`, then run `npx prisma generate` from `server`. Back up valuable data before migrating. The migration is additive and has no data deletion or owner backfill.

Project names (120 characters), task titles (160 characters), descriptions (4,000 characters), six-digit hex colors and enum statuses/priorities are validated by the API. Empty titles and unknown fields are rejected. Run the project/task HTTP contract tests using `npm test -- --runInBand projects/ownership.spec.ts`.

## Invitations and applications

New projects are closed to applications by default. The owner may opt an active
project into the limited discovery list (only ID and name). Project details and
tasks remain private until a request is accepted. Invitations are in-app to
existing accounts; no email is sent. All endpoints require a signed-in user.

| Method and route | Body / access |
| --- | --- |
| POST /projects/:id/invitations | Owner, `{"email":"developer@example.test"}` |
| PATCH /projects/:id/applications/settings | Owner, `{"acceptingApplications":true}` |
| GET /collaboration/open-projects | Signed-in users, active opt-in project summaries |
| POST /projects/:id/applications | Applicant, empty body `{}` |
| GET /projects/:id/requests | Owner, current invitation/application records |
| GET /collaboration/requests | Invitee/applicant, own records |
| PATCH /collaboration/requests/:id | `{"decision":"ACCEPTED"}`, REJECTED or CANCELLED |

The invitee accepts/rejects an invitation; the owner accepts/rejects an
application. The initiator may cancel a pending request. Only an active project
can accept a request. Closing applications blocks new applications, not already
pending decisions. Admins and members cannot manage requests. Accepting atomically
creates a MEMBER link; clients cannot inject an Admin role. Duplicate pending
requests and repeated decisions return 409; strangers receive 404. Reissuing
after a terminal decision replaces the current record with a new request ID
so stale decisions cannot act on it. No membership is granted on rejection or
cancellation. These APIs form the backend for the team workspace UI.

The additional migration is additive; existing memberships and projects stay
intact and closed to applications. Review and apply it to your own development
database as above, then regenerate Prisma Client. Run
`npm test -- --runInBand collaboration.spec.ts ownership.spec.ts`.

### Team workspace (Day 7)

After applying the existing migrations to your development database, start both services, sign in, open **Projects**, select **Open** on a project and find **Project Team**. The owner can invite an existing account by email, open/close applications, decide join requests, promote/demote admins, and remove collaborators. The owner cannot be edited or removed. Admins manage projects and tasks but not team membership; members can view the team and tasks. The Team sidebar page contains invitations, applications, joined teams and opt-in project discovery. To test invitations, sign in as a different registered account in a separate browser profile, open Team, accept the invitation, and open the project; refresh the owner's team list to see the new member. Invitations are in-app, not emailed. Role changes and removal are enforced on subsequent server requests. Refresh the project to update visible controls after another account changes your access.

Team endpoints (authenticated): GET /projects/:projectId/members, PATCH /projects/:projectId/members/:userId with `{"role":"ADMIN"}` or `{"role":"MEMBER"}`, DELETE /projects/:projectId/members/:userId. Member lists expose only name, ID, role and joined date; no email, password or token. Project list/detail responses include the current viewer's role. No new migration is needed for Day 7.


### Task workflow (Day 8)

Apply the additive task-assignee migration to your configured development database and regenerate Prisma Client before starting the API. Existing tasks remain unassigned. From a project, create a task and select **Assign task**, choose its owner or an accepted collaborator, and save. Owners and admins can assign, reassign or clear assignments. The **Tasks** sidebar opens **My tasks** (tasks currently assigned to you), with a separate **All team tasks** view. Use the status selector to move between To do, In progress and Done. Assigned members can change status only; generic edits, assignment and deletion remain manager-only. Removing a collaborator clears their assignments in that project atomically. Accounts outside the project cannot access or update its tasks. Refresh the task list after another account changes access.

Authenticated endpoints: PATCH /tasks/:id/assignee with {"assigneeId":"user-id"} or {"assigneeId":null}; PATCH /tasks/:id/status with {"status":"IN_PROGRESS"} (TODO, IN_PROGRESS, DONE). Assignment and status responses expose assignee ID and name only. Run `npm test -- --runInBand task-workflow.spec.ts team.spec.ts ownership.spec.ts`.


### Contribution and discussion workflow (Day 9)

After reviewing/backing up your local database, apply the additive Day 9 migration with `npx prisma migrate deploy` and regenerate the client with `npx prisma generate` from server. Existing projects and tasks are unchanged. Open a task from Projects or My tasks and select **Discussion & contributions**. Accepted teammates and project managers can post plain-text comments; outsiders cannot read or write them. The current assignee can submit an HTTPS link and a short description of their work. Links are stored, never fetched by the server, and open in a separate tab. One pending contribution per assignee/task; after review, the assignee may submit another version. Owners/admins may approve or request changes with feedback, but cannot review their own contribution. Review decisions are final for that submission; history stays with the task if a collaborator leaves. Task workflow status remains separate, so approval does not silently mark a task done. Deleting a task removes associated comments and contributions. The panel shows the latest 100 comments and up to 50 submissions, pending first, with an explicit limit note.

Authenticated endpoints:
- GET /tasks/:taskId/collaboration
- POST /tasks/:taskId/comments with {"body":"..."}
- POST /tasks/:taskId/contributions with {"url":"https://...","summary":"..."}
- PATCH /tasks/:taskId/contributions/:contributionId/review with {"decision":"APPROVED","feedback":"..."} or CHANGES_REQUESTED.

Run `npm test -- --runInBand task-collaboration.spec.ts task-workflow.spec.ts`. To test manually, sign in separately as owner and member, invite/accept, assign a task to the member, comment, submit a link, request changes, submit again, then approve. A separate unrelated account should receive 404 and a removed member should lose all access.

### Live dashboard and project progress (Day 10)

The dashboard reads the signed-in user's existing authorized project and task
lists; it has no separate dashboard endpoint or migration. Totals include
owned and joined projects, including archived and completed projects.
Team completion is DONE tasks divided by all visible tasks (rounded to the
nearest percent); projects without tasks have no completion rate. My open
tasks count only unfinished tasks assigned to the signed-in user.
Recent project/task rows use saved update timestamps, not a fabricated activity
log. A task's actual workflow status, not contribution review approval,
determines completion. Project details show the same progress formula.
Use Refresh dashboard after another account changes access or task status;
reopening the dashboard fetches fresh data. On a failed request, the
dashboard shows a retryable error rather than sample or stale totals.

Run `node --experimental-strip-types --test tests/dashboard-summary.test.mjs tests/api-error.test.mjs` from client.
Check an empty account, owner/member with a shared project, and an unrelated
account. Assign a task, change its status to DONE, reopen or refresh the
dashboard, and compare the team totals, personal assignments, and project
progress. The unrelated account must not see the private project's records.
No additional database migration is required by this milestone.
