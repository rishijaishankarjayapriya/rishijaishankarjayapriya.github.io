# KadaiMate Backend + License Architecture

## Goal
Demo unlimited, Live mode Rishi approve panna dhaan. Real enforcement server-la dhaan mudiyum; browser local check demo mattum.

## Architecture (zero-cost start)
- Frontend: PWA (current), APK/desktop wrappers later.
- Backend: FastAPI/Node API on free-tier hosting (Render/Railway/Oracle Always Free), HTTPS.
- Database: Postgres (Supabase/Neon free tier) — shops, users, products, orders, udhaar, licenses, audit log.
- Auth: phone OTP / WhatsApp OTP, staff PIN, role permissions (Owner/Manager/Cashier/Rider).
- License: customer request → Rishi admin panel approve → server signed license (shop id, plan, expiry) → app verify on login + periodic check; revoke/expire server-side.
- Payments: UPI gateway webhook verify, subscription billing, invoice.
- WhatsApp: Meta Cloud API webhook → order parser → bill/reminder templates (opt-in only).
- Cost guard: free-tier caps, no paid API before revenue; spend max 10% revenue.
- Security: secrets in env only, rate limit, backups, audit log, data export/delete per shop.
- Sync: offline queue in app, conflict resolution last-write + server timestamps.

## Pilot sequence
1. 1 shop manual setup (products, UPI, WhatsApp number).
2. Backend + license for that shop, daily summary check.
3. 10 Salem shops, feedback, pricing confirm.
4. APK closed testing, supplier marketplace real onboarding.
