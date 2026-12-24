# Sofia at Sea — deployment and registration troubleshooting

## Important: deploy the project root correctly
This archive has the project files at its top level. In Vercel, the project Root Directory must be the folder containing `index.html`, `package.json`, `vercel.json`, and the `api/` directory. If you keep the original enclosing `sofia-at-sea-main/` folder in GitHub, set Vercel Root Directory to `sofia-at-sea-main`. Do not set the root to a parent folder that does not contain `api/`.

The registration endpoint is `POST /api/auth/register` and its source is `api/auth/register.js`. If the response says “The page could not be found” or is HTML instead of JSON, the deployed API route is not being reached; check the Vercel Root Directory and deployment logs. The candidate page now reports non-JSON responses clearly instead of showing a JSON parser exception.

## Required Vercel environment variables
- `MONGODB_URI` — MongoDB Atlas connection string; allow Vercel's deployment/network access in Atlas.
- `MONGODB_DB` — recommended `sofia_at_sea`.
- `APP_BASE_URL` — exact public HTTPS site origin.
- `ADMIN_DASHBOARD_TOKEN` — long random secret for `/admin.html` overview access.
- `ADMIN_REVIEW_TOKEN` — separate long random secret for manual payment review endpoint.
- Payment gateway credentials and bank/wallet settings only for payment methods you intend to enable.

Never put admin tokens or provider secrets in browser JavaScript, HTML, GitHub, or screenshots. Configure them only in Vercel Environment Variables and redeploy after changes.

## Registration smoke test
1. Deploy the correct project root to Vercel over HTTPS.
2. Confirm `https://YOUR_DOMAIN/api/auth/me` returns JSON (401 is expected when signed out; a Vercel HTML 404 means route deployment/root is wrong).
3. Register a test candidate at `/account.html` using a unique email and a password of at least 10 characters.
4. Confirm the browser receives the `sas_session` Secure/HttpOnly cookie and redirects to the dashboard view.
5. Confirm the user document is created in the configured MongoDB database.
6. Sign out and sign back in. Delete test data only after confirming the test is complete.

## Security and production notes
- HTTPS is required because the session cookie is Secure, HttpOnly and SameSite=Lax.
- Restrict MongoDB network access appropriately; do not expose credentials.
- Add email verification, password reset, rate limiting, abuse protection, CSRF review, audit logs, backups and a retention policy before public launch.
- The current admin overview is read-only. Payment review is a separate token-protected API; a complete admin workflow with application status actions and audit history still needs implementation.
- Test all payment providers in sandbox with verified webhooks before enabling live payment collection.
- The US$500 service fee must be accompanied by a clear itemised scope, provider details, exclusions, refund terms and legal review for every recruitment jurisdiction. It does not guarantee a job, visa or placement.
