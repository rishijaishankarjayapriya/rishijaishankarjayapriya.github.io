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
  Translator Pro, Trip Planner, Email Writer, Fitness Coach incl. starter agents
  (Story Maker, Daily Planner, Quiz Master)
- **Search + categories**, favorites, ratings and reviews (post your own)
- **Agent chat demo**: language auto-detect incl. Tanglish + Tamil/Hindi/
  Arabic/CJK scripts; replies adapt to your language; one session (up to 10 messages) deducts credits once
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
- Country groups: India fixed low price; developed countries (USA, UK, EU,
  UAE, Singapore, Japan, South Korea, Australia, Canada) premium; developing
  countries moderate (~42–50% of developed); emerging markets lower (~26–30%).
- Free trial: 49 credits (one starter session) hard cap — free users cannot create a bill
- Exact prices: one session (up to 10 messages) ₹49–₹129 in India /
  $4.99–$12.99 in the USA (same USD-equivalent range across developed
  countries, converted to local currency). Credits are universal
  (49–129◉ per session; 1◉ = ₹1 in India).
  Plus ₹294/mo IN / $19.99 US (350 credits); Pro ₹588/mo IN / $39.99 US
  (800 credits). Top-ups: 100◉ ₹100/$9.99 · 350◉ ₹350/$34.99 ·
  800◉ ₹800/$79.99 (India/USA). Bundles from ₹149 / $14.99.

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

## v6 mobile fix
- Clean responsive header/nav, side rail desktop-only, versioned assets and
  network-first service worker to prevent old/new CSS cache mixing.
- Every agent card/detail shows outcomes, example prompts and session price.

## v7 developed-country pricing
- India unchanged: sessions ₹49–₹129, Plus ₹294/mo, Pro ₹588/mo.
- Developed countries upgraded to $4.99–$12.99 USD-equivalent sessions,
  Plus $19.99/mo and Pro $39.99/mo equivalent, converted to local currency.
- Developing countries moderate, emerging markets lower; bundles and
  top-ups use the same country-group credit conversion as sessions.
