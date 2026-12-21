# Stump Smash Cricket — Launch & Monetization Plan

Goal: worldwide cricket game, **minimum running cost**, revenue from **ads first**,
in-app purchases second. No paid servers at launch.

## Why cricket / why this shape
- Cricket has a huge global audience (India, Pakistan, Bangladesh, Sri Lanka,
  Australia, England, South Africa, NZ, West Indies + diaspora) and far less
  competition than battle-royale shooters.
- A timing-based batting game is fun in 30-second sessions, tiny to download,
  and needs **no multiplayer servers** → near-zero running cost.
- Offline-first: the whole game runs on-device. Ads/IAP are the only network calls.

## Low-cost architecture
| Piece | Choice | Cost |
|---|---|---|
| Game engine | Single HTML5 canvas file (this prototype) → Capacitor Android wrap (same route as Rishu) | Free |
| Hosting (web demo) | GitHub Pages | Free |
| Backend | None at launch. Scores/coins in localStorage / Android storage | ₹0 |
| Leaderboards (later) | Google Play Games Services (free) before any custom server | Free |
| Analytics/crash | Firebase free tier (Analytics + Crashlytics) | Free at our scale |
| Ads | Google AdMob | Revenue, no cost |
| Payments | Google Play Billing | Google takes commission only on sales |
| Art/audio | Drawn in code / WebAudio beeps; later commissioned sprites if revenue comes | ₹0 now |

Rule: **no server bill until ad/IAP revenue is bigger than the bill.**

## Monetization (Play Store version)
1. **Rewarded ads (main earner)** — "Watch ad → +1 wicket / +coins / continue innings".
   Player chooses to watch, highest eCPM, doesn't annoy.
2. **Interstitial ads** — only between matches (never mid-over), frequency-capped
   (e.g. max 1 per 3 minutes, none in first session).
3. **Banner ad** — menu/shop screens only, not during gameplay.
4. **IAP (Google Play Billing)**
   - Remove Ads (one-time, e.g. ₹149 / $1.99)
   - Coin packs (₹29–₹499 tiers)
   - Cosmetic bats / kits / stadium themes (earned coins OR paid)
   - Season pass later only if retention proves it
5. **No pay-to-win**: purchases are cosmetics/convenience; skill decides scores.

Honest note: ad revenue depends on installs, retention and country eCPM.
India eCPM is lower than US/UK/AU; worldwide release + rewarded ads is the lever.
No revenue is guaranteed.

## AdMob / Play policy checklist (before upload)
- [ ] AdMob account + app ID, rewarded/interstitial/banner unit IDs
- [ ] Consent (UMP SDK) for EEA/UK users; Families policy if targeting kids — we target 13+/general, not kids
- [ ] Data safety form: ads SDK data collection declared honestly
- [ ] Privacy policy URL (GitHub Pages) mentioning AdMob + Play Billing
- [ ] Target API level current Play requirement; signed AAB via CI (same as Rishu)
- [ ] Closed testing 12 testers / 14 days (same developer account — one-time $25 already paid,
      extra apps have no extra registration fee)
- [ ] Store listing: original icon/screenshots, no real player/team/league names or likenesses
- [ ] IAP products created in Play Console, tested with license testers

## Worldwide localization
- Launch: English (simple, icon-heavy UI so language barrier is low)
- Next by cricket audience: Hindi, Tamil, Telugu, Bengali, Urdu, Sinhala, then
  Spanish/Portuguese for wider reach
- All strings in one table; numbers/scores are universal; RTL layout check for Urdu
- Store listing localized for IN/PK/BD/LK/AU/GB/ZA/NZ first

## Roadmap
1. **Now:** playable prototype (this repo) + feedback from friends/testers
2. Polish: better animations, tournament mode, daily challenge, more cosmetics
3. Capacitor Android build + AdMob + Play Billing + privacy/data-safety
4. Closed testing (12 testers, 14 days) → production staged rollout
5. Post-launch: Play Games leaderboards, events, localization, seasonal content —
   only spend on servers/art after revenue covers it

## Risks
- Retention is everything: if Day-1 retention is weak, ads earn little → iterate gameplay first.
- Ad policy strikes if ads are placed deceptively → keep placements clean and labelled.
- Trademark: keep everything original; never use real leagues/players/teams.
