# Agent Bazaar — AI Agents by Agent Bazaar, for the World

A **platform-owned** AI agent store by Rishi Jaishankar Jayapriya. Agent Bazaar
builds and owns every agent; users simply **subscribe or pay per use** — in any
language, at a fair local price. All revenue goes to Agent Bazaar/Rishi.

## Ownership model (important)
- All agents, prompts, branding and IP belong to **Agent Bazaar**.
- Users get a **use-only licence**: no export, clone, copy, resale,
  reverse-engineering, or taking an agent to another platform.
- Users do **not** create or own agents.
- **Idea box** (optional): anyone may suggest an idea. Submitting gives no
  ownership, partnership or revenue rights; anything built from it is owned by
  Agent Bazaar unless a separate written agreement says otherwise. The UI
  requires accepting this agreement before submitting.

## What works now (live PWA, zero cost)
- **Store**: 42 Agent Bazaar Original agents across 12 categories (Jobs,
  Business, Education, Creator, Finance, Health, Home, Travel, Productivity,
  Tech, Family, Fun) — incl. Resume Pro, Kadai Bill AI, Coding Mentor,
  Translator Pro, Trip Planner, Email Writer, Fitness Coach and 3 free agents
  (Story Maker, Daily Planner, Quiz Master)
- **Search + categories**, favorites, ratings and reviews (post your own)
- **Agent chat demo**: language auto-detect incl. Tanglish + Tamil/Hindi/
  Arabic/CJK scripts; replies adapt to your language; credits deduct per message
- **Pricing**: Free / Plus / Pro subscriptions + credit top-ups, country-tiered
  across 20 countries/currencies (same agent, local price)
- **32-language selector** (UI translated for EN, Tanglish, Tamil, Hindi,
  Spanish, Arabic, French, Portuguese; others fall back gracefully)
- **Idea submission** with ownership agreement; submissions saved on-device
- **Local persistence**: credits, plan, favorites, reviews, chats, ideas
  (localStorage). Installable PWA, works offline.

## Demo vs real (honest)
- Payments are **simulated** — clearly labeled DEMO. No real money moves.
- Agent replies are a local simulated brain, not a live LLM.
- Seed uses/reviews are launch content, not real store traffic.
- To go fully live: LLM API (paid per use from subscription revenue), payment
  gateway (Razorpay/Stripe), backend accounts, moderation, terms/privacy pages.
  Operating cost target: ≤10% of revenue; ₹0 before revenue.

## Economics
- 100% of subscription + per-use revenue → Agent Bazaar/Rishi
- Country tiering: India ~0.35×, Nigeria ~0.30×, USA 1.0× of base price
- Free tier: 20 credits/month hard cap — free users cannot create a bill
- Exact prices: per use ₹6–₹29 in India / $0.19–$0.99 in USA (e.g. a $0.49
  agent = ₹14 / $0.49; 17 credits IN, 49 credits US). Plus ₹147/mo IN /
  $4.99 US (500 credits); Pro ₹353/mo IN / $11.99 US (2,000 credits).
  Top-ups: 100◉ ₹29/$1 · 500◉ ₹147/$5 · 1,000◉ ₹294/$10.

## Run / test
Open `index.html` via any static server. Tests: `node tests/test.js`.

Standalone product (not listed on Tech Career Studio products page).

## Ultra layer (v5)
- Sunlit Souk redesign: Fraunces serif + Space Grotesk, ivory/ink/saffron,
  awning stripes, ticker, side-rail menu (desktop), ticket dock (mobile),
  collectible poster cards, floating spotlight stack.
- Voice: mic input (Web Speech API where supported) + read-replies-aloud toggle.
- Smart "For you" recommendations from favorites/usage (on-device).
- 4 bundles/workflows (Job Hunter, Shop Owner, Student, Creator) with demo checkout.
- Analytics panel with category demand bars + illustrative projection (demo data).
