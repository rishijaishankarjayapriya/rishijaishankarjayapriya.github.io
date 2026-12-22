# KadaiMate Worldwide Payment — Auto Access Design

## Flow (real, backend connect panna apram)
1. Customer app-la shop + email + plan select panni Pay tap.
2. India: Razorpay Checkout (UPI/GPay/FamPay/cards/netbanking). Worldwide: Stripe Checkout. Android: Google Play Billing.
3. Payment success → gateway webhook backend-ku varum (Razorpay `payment.captured` / Stripe `checkout.session.completed` / Play RTDN).
4. Backend webhook signature verify panni, email-tied license generate + database-la save.
5. Auto-email (Resend/SendGrid free tier) + WhatsApp (Business API) license anuppum.
6. App license verify panni auto-unlock. Renewal fail/refund/chargeback webhook vandha license auto-deactivate.
7. Rishi admin panel: ella customers, plan, expiry, revenue paakalam; manual approve/revoke-um irukkum.

## Cost
- Razorpay/Stripe: transaction fee mattum (~2% India UPI/cards), monthly fee illa.
- Backend: free tier start (Render/Oracle), revenue vandha apram scale.
- Play Billing: Google commission subscriptions-ku 15%.

## Ippo status (honest)
Demo flow app-la irukku: Pay tap → demo success → license auto-generate → auto-unlock → email/WhatsApp prefilled.
Real amount cut aagaadhu, gateway connect aagala. Pilot customer + KYC/bank ready aana Razorpay first connect pannalam.


## ₹10 / 1-day trial

- Plan: **Trial ₹10 / 1 day** — full Live Mode for exactly 24 hours from payment confirmation.
- Flow: customer enters shop + registered email + WhatsApp → pays ₹10 (Razorpay UPI/GPay/FamPay in India; Stripe/Play Billing where applicable) → payment webhook confirms → server generates an expiry-encoded, email-tied trial code → code is sent automatically to the registered email and WhatsApp number → customer enters email + code in Access (or the app auto-unlocks on the paying device).
- Expiry: at 24 hours the trial auto-expires, Live Mode locks, and unlimited demo mode continues. Paying ₹10 again starts a fresh 24-hour trial. Expired trial codes are rejected.
- Honest status: gateway/backend not connected yet, so the current in-app flow is a demo payment confirmation (no amount is cut) with prefilled email/WhatsApp code delivery. True automatic sending needs the payment webhook + email/WhatsApp provider connected in pilot.
