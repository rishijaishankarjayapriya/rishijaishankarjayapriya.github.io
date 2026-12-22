# Agent Bazaar — AI Agents by People, for the World

A global marketplace where anyone creates an AI agent and earns **70% every time
the world uses it**. Platform keeps 30%. All languages, country-fair pricing.

## What works now (live PWA, zero cost)
- **Store**: 12 useful seed agents from global creators (Resume, Interview,
  Kadai Bill, Maths Tutor, Reel Script, Speak English, Money Mentor, Shop
  Poster, Exam Planner, WhatsApp Sales, Home Chef, free Story Maker)
- **Search + categories**, favorites, ratings and reviews (post your own)
- **Agent chat demo**: language auto-detect incl. Tanglish + Tamil/Hindi/
  Arabic/CJK scripts; replies adapt to your language; credits deduct per message
- **Create / publish**: name, promise, category, icon, price slider with live
  earnings projection — your agent appears in the store instantly
- **Creator dashboard**: 70/30 split visual, earnings simulator, your agents
- **Pricing**: Free / Plus / Pro subscriptions + credit top-ups, country-tiered
  across 20 countries/currencies (same agent, local price)
- **32-language selector** (UI translated for EN, Tanglish, Tamil, Hindi,
  Spanish, Arabic, French, Portuguese; others fall back gracefully)
- **Local persistence**: credits, plan, favorites, your agents, reviews, chats
  saved on-device (localStorage). Installable PWA, works offline.

## Demo vs real (honest)
- Payments are **simulated** — clearly labeled DEMO. No real money moves.
- Agent replies are a local simulated brain, not a live LLM.
- Seed agents/uses/reviews are launch content, not real marketplace traffic.
- To go fully live: LLM API (paid per use, covered by the 30%), payment
  gateway (Razorpay/Stripe), creator KYC + payouts, backend accounts,
  moderation. Operating cost target: ≤10% of revenue; ₹0 before revenue.

## Economics
- Creator 70% / Bazaar 30% on every paid use and subscription-attributed use
- Country tiering: India ~0.35×, Nigeria ~0.30×, USA 1.0× of base price
- Free tier: 20 credits/month hard cap — free users cannot create a bill

## Run / test
Open `index.html` via any static server. Tests: `node tests/test.js` (72 checks).

Built for Rishi Jaishankar Jayapriya · Tech Career Studio ecosystem (standalone product).
