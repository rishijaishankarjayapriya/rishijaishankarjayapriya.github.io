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
