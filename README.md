# Sofia at Sea — Multi-Gateway Candidate Portal

Vercel + MongoDB candidate intake portal with a US$500 CV Generation, Professional Design & Application Travel Documents Facilitation checkout flow. Payment amount is fixed server-side; the browser cannot change it.

## Included payment methods

- Stripe Checkout (USD)
- PayPal Orders v2 (USD; capture on return and webhook verification)
- Flutterwave Standard checkout (USD; webhook secret-hash validation and transaction verification)
- Binance Pay hosted checkout (USD fiat quote; signed API request and signed webhook verification)
- Bank transfer (instructions are populated from Vercel environment variables; manually reviewed)
- Direct crypto wallet transfer: BTC, USDT TRC20, USDT BEP20, USDT ERC20, USDC ERC20. BTC and USDC quotes use Binance spot tickers and expire after 15 minutes; stablecoin USDT is quoted 1:1 to USD. Blockchain transaction hashes are submitted for manual verification.

All payment records are stored in MongoDB collection `payments`; candidate applications are stored in `applications`. Payment states include Pending, Pending Verification, Paid and Rejected. Do not treat a redirect or a candidate-submitted transaction hash as proof of payment.

## Deploy to Vercel

1. Push the complete `sofia-at-sea-portal` folder to GitHub.
2. Import the repository into Vercel (Framework Preset: Other; Node.js 20+).
3. Add all required variables from `.env.example` in Vercel → Project → Settings → Environment Variables. Use live credentials only after sandbox tests pass.
4. Set `APP_BASE_URL` to the final HTTPS domain and `MONGODB_URI` to the production MongoDB Atlas connection string. `MONGODB_DB=sofia_at_sea` is recommended.
5. Redeploy after saving environment variables.

## Provider webhook URLs

Configure these exact HTTPS endpoints in each provider dashboard:

- Stripe: `https://YOUR_DOMAIN/api/payments/webhooks/stripe`
- PayPal: `https://YOUR_DOMAIN/api/payments/webhooks/paypal`
- Flutterwave: `https://YOUR_DOMAIN/api/payments/webhooks/flutterwave`
- Binance Pay: `https://YOUR_DOMAIN/api/payments/webhooks/binancepay`

Webhook signing secrets/IDs must match the corresponding environment variables. Binance Pay's newer certificate headers are supported by querying `/binancepay/openapi/certificates-new`; the older public-key environment variable is a compatibility fallback for legacy webhook headers. Keep server clocks synchronized.

## Local currency display/conversion

The checkout price is anchored at USD 500. Stripe, PayPal and Flutterwave receive a USD-denominated order; any local-currency conversion/issuer fee is shown or applied by the provider, card issuer or payer's bank according to that provider's supported countries and payment methods. Binance Pay receives a USD fiat amount and quotes the supported crypto amount. Bank transfers are requested in USD; intermediary bank conversion/fees may apply. Direct wallet BTC/USDC quotes use a 15-minute Binance spot quote. Confirm provider account settings and supported currencies for every target country before launch; this is not a universal guaranteed local-currency charge.

## Manual bank and direct-wallet review

Bank transfer and direct wallet payments remain unconfirmed until reconciled against the actual bank statement or blockchain explorer. The applicant proof form only creates a `Pending Verification` record.

An authorised operator can review a pending payment through `POST /api/payments/admin-review` with header `Authorization: Bearer ADMIN_REVIEW_TOKEN` and JSON body:

```json
{"orderId":"SAS...","decision":"approve","note":"Verified against bank statement / block explorer"}
```

Use `decision: "reject"` to reject a mismatched/unreceived payment. Never approve based only on a screenshot or applicant assertion. Keep the admin token private; do not put it in frontend code.

## Provider setup references

- Stripe Checkout: https://docs.stripe.com/api/checkout/sessions/create
- Stripe webhooks: https://docs.stripe.com/webhooks
- PayPal Orders v2: https://developer.paypal.com/api/orders/v2/
- Flutterwave Standard: https://developer.flutterwave.com/docs/collecting-payments/standard
- Flutterwave webhooks: https://developer.flutterwave.com/docs/webhooks
- Binance Pay create order: https://developers.binance.info/en/docs/products/binance-pay-merchant/api-order-create-v3
- Binance Pay webhooks: https://developers.binance.me/en/docs/products/binance-pay-merchant/webhook-common
- Binance Pay new webhook certificates: https://developers.binance.info/en/docs/products/binance-pay-merchant/webhook-query-certificate-new

## Important go-live checks

- Test each gateway in its sandbox/test mode first. This package cannot be live-tested without your merchant credentials and webhook registration.
- Check that each merchant account is approved for the legal entity receiving the funds, the stated service, and the countries from which payments will be accepted. Some providers restrict recruitment, immigration, travel or crypto-related services; get written provider approval where required.
- Confirm your legal basis for each charge and each recruitment jurisdiction. The portal labels the charge as a training/documentation facilitation package; publish an accurate itemised service schedule, third-party provider details, refund/cancellation terms, tax treatment and receipt process before enabling live collection.
- Do not promise employment, visa approval, or cruise placement in exchange for payment. Keep recruitment/placement fees separate from any legally permitted training/documentation services.
- Complete a security review, rate limiting, abuse controls, data protection notice, retention schedule, candidate account access controls and admin dashboard before public launch. This package is a payment integration foundation, not a full recruitment ERP/admin dashboard.

## Application and payment flow

1. Candidate submits application; server stores a random reference.
2. Candidate selects one of the available payment methods.
3. Server creates a fixed USD 500 payment order linked to that application.
4. Hosted providers redirect to their checkout. Webhooks/verification update paid status.
5. Bank and direct crypto transfers remain pending until staff independently verify them.


## Candidate profile and application download UI

The public site now includes a candidate registration/profile panel and an account-details view. After a successful application submission, the browser stores a candidate-readable copy and enables a download of the completed application as an HTML document that opens in a browser and can be printed or saved as PDF. The profile and downloadable copy in this starter UI are stored in the current browser's local storage only. They are not an authenticated account, are not synchronised across devices, and can be cleared with browser data. Do not present this local-only experience as secure account access. Before production, implement server-side registration and login, password hashing, verified email, authenticated application ownership, session expiry, CSRF/rate limiting, and a protected application-download endpoint; move application data out of local storage.


## Candidate accounts and administration starter

This package adds `/account.html` for candidate registration/login and `/admin.html` for a read-only administrator overview.

### Account API
- `POST /api/auth/register` — creates a candidate account and starts a session.
- `POST /api/auth/login` — verifies a password and starts a session.
- `GET /api/auth/me` — returns the signed-in candidate profile.
- `POST /api/auth/logout` — revokes the current session.
- `GET /api/candidate/dashboard` — returns applications and payments matching the signed-in account email.
- `GET /api/admin/overview` — read-only metrics and recent applications, protected by `ADMIN_DASHBOARD_TOKEN`.

Passwords are hashed using Node.js `scrypt`; session identifiers are random, stored hashed in MongoDB, and sent in Secure, HttpOnly, SameSite cookies. The account pages require HTTPS because cookies are marked Secure. Candidate applications must be submitted using the same email address as the account to appear in the dashboard.

### Required setup before deployment
1. Configure `MONGODB_URI`, `MONGODB_DB`, `APP_BASE_URL`, payment provider settings and a strong random `ADMIN_DASHBOARD_TOKEN`.
2. Deploy to HTTPS on Vercel. Set all secrets in Vercel Environment Variables, never in frontend files.
3. Create MongoDB indexes: unique `users.email`; unique `sessions.tokenHash`; TTL index on `sessions.expiresAt`.
4. Add email verification, password reset, rate limiting, CAPTCHA/abuse controls, CSRF review, audit logging, backups, retention controls and security testing before public launch.
5. Add authenticated ownership checks to any future application edit, document upload, status update and PDF endpoint. The current application intake and payment workflows remain as supplied; the account dashboard matches their records by email.
6. The admin overview is read-only. Candidate review actions, vacancy CRUD, interview scheduling and status-change audit trails still need to be built and tested before calling this a complete recruitment management system.

### Deployment and legal checks
Payment gateways cannot be activated without merchant credentials, webhook setup and sandbox testing. Verify provider eligibility, fees, refund terms, data protection obligations and recruitment rules in every operating country. Do not imply that a payment guarantees a job, visa or placement. Do not collect recruitment or placement fees unless permitted by applicable law.
