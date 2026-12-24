SOFIA AT SEA — WEBSITE PAGE UPDATE

Included files
- index.html: updated US$500 service description and payment checkout copy.
- account.html: candidate account payment-fee explanation and payment-record download for records whose API status is Paid.
- payment-return.html: updated payment-return explanation and clearer verified-payment message.

US$500 SERVICE SCOPE
The service fee covers:
1. CV generation and professional design.
2. Facilitation and preparation of the application-related travel documents agreed with the candidate.

The website now explains that government fees, visa charges, tickets, accommodation and other third-party/travel costs are excluded unless expressly itemised in writing. The fee does not guarantee a job, visa approval or placement. Ensure your written service agreement, refund policy, payment recipient and actual service delivery match this description before accepting payments.

IMPORTANT TECHNICAL LIMITATIONS
This upload contained only the three HTML pages. It did not include styles.css, app.js, the server/API source, database schema, or payment-provider configuration. Keep your existing supporting files when deploying these updated pages.

The candidate account expects the existing backend endpoints:
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/logout
- GET /api/candidate/dashboard
- POST /api/payments/confirm
- GET /api/payments/status

The payment record download is a candidate-generated summary of backend payment data; it is NOT a substitute for the official receipt issued by the payment provider or merchant.

ADMIN SECURITY
No admin dashboard or review API source was supplied, so admin access cannot safely be implemented by editing browser HTML alone. Do not put ADMIN_REVIEW_TOKEN or ADMIN_DASHBOARD_TOKEN in index.html, account.html, JavaScript bundles, or any publicly served file. Store them only as server-side environment variables and validate them on protected server routes. Use authenticated admin sessions, role checks, rate limiting, audit logs, and token rotation. A front-end-only token check is not security.

DEPLOYMENT CHECKLIST
1. Back up the live website.
2. Replace the three corresponding HTML pages with these updated versions.
3. Retain the existing styles.css, app.js, server code, and all other required assets.
4. Test registration/login, application submission, each payment provider return, payment verification, and candidate dashboard on a staging site.
5. Confirm the backend returns payment status and amount accurately; only verified Paid records should expose the candidate payment-record download.
6. Confirm your written itemised service schedule and refund terms are available to candidates before checkout.
