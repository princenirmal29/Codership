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

Currently only a project's owner can list, read, edit or delete it and its tasks. A different signed-in user receives the same 404 response as for missing records. Project/task updates cannot transfer ownership or move a task to another project. Project deletion also deletes its tasks. Team membership and shared project permissions are introduced separately.

Project names (120 characters), task titles (160 characters), descriptions (4,000 characters), six-digit hex colors and enum statuses/priorities are validated by the API. Empty titles and unknown fields are rejected. Run the project/task HTTP contract tests using `npm test -- --runInBand projects/ownership.spec.ts`.
