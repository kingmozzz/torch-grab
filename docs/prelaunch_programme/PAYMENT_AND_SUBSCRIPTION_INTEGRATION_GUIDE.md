# Myro Payment & Subscription Integration Guide

## 1. Authoritative Subscription Plans & Trial Policy (`platform_config.js`)
| Plan ID | Role | Customer-Facing Rate (USD) | Trial Duration | Billing Details Required at Signup |
| :--- | :--- | :--- | :--- | :--- |
| `student` | Student Learner | `$5.00 / month` | `3 days (72 hours UTC)` | No (`paymentDetailsRequiredForTrial: false`) |
| `independent_learning` | Independent Learner (+1 Parent) | `$10.00 / month` | `3 days (72 hours UTC)` | No (`paymentDetailsRequiredForTrial: false`) |
| `teacher_free` | Teacher | `Free` | None (`0`) | No |
| `headteacher_free` | Head Teacher / Admin | `Free` | None (`0`) | No |
| `parent` | Parent / Guardian | `Free` | None (`0`) | No |

All backend calculations (`time_service.js`, `assessment_db.js`, `server.js`, `pricing_config.js`, `email_service.js`, `legal_documents.js`) and frontend displays read or align strictly to these authoritative values.

## 2. Payment Provider Abstraction (`payment_service.js`)
Because Stripe and Safaricom M-Pesa API credentials are **not yet configured**:
- `GET /api/payments/status` returns `providerConfigured: false`, `autoBillingActive: false`, and `status: "pending_integration"` for both `stripe` and `mpesa`.
- `POST /api/payments/checkout-session` returns `501` (`status: "pending_integration"`) and **never simulates a fake payment charge**.
- Any request containing raw card or PIN fields (`cardNumber`, `cvv`, `pan`, `mpesaPin`, etc.) is rejected immediately with `400 RAW_PAYMENT_DETAILS_FORBIDDEN` and audited in `platform_audit_log`.

## 3. Webhook Verification & State Lifecycle
Endpoints:
- `POST /api/payments/webhook/stripe`
- `POST /api/payments/webhook/mpesa`

Security guarantees verified in automated testing:
1. Requires configured `STRIPE_WEBHOOK_SECRET` or `MPESA_WEBHOOK_SECRET` (returns `503` if unset).
2. Validates raw body HMAC-SHA256 signature via `crypto.timingSafeEqual` (returns `401` on invalid signature).
3. Enforces SQLite idempotency (`payment_webhook_events.event_id PRIMARY KEY`) inside `BEGIN IMMEDIATE` transactions so webhook retries never double-credit or corrupt state.
4. Supports state transitions (`payment_pending -> active_paid`, `payment_failed`, `cancelled`, `refunded`) without allowing second free trials (`trial_used` stays `1`).

## 4. Production Activation Checklist (External Blockers)
To enable live billing before commercial rollout:
1. Provision HTTPS public endpoints & set `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and/or `MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_PASSKEY`, `MPESA_WEBHOOK_SECRET` cleanly in secrets management (`.env` / platform secrets).
2. Configure provider hosted Checkout / STK Push redirects rather than collecting raw payment fields.
3. Run live sandbox end-to-end provider webhook replay tests in staging before enabling `autoBillingActive`.
