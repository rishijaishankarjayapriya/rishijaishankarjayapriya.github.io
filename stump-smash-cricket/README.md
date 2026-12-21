# Stump Smash Cricket 🏏

Original arcade cricket batting game — built for worldwide players, low running cost,
and Play Store monetization with ads + in-app purchases.

**Play:** open `index.html` (or the GitHub Pages link). Mobile-first, works in any browser.

## How to play
1. Pick a shot: Defend / Drive / Cut / Pull / Loft (tap or keys 1–5).
2. Watch the delivery (yorker, full, good length, short, wide).
3. Tap **HIT!** (or Space) as the ball reaches the glowing timing zone.
4. Perfect timing + the right shot for that ball = fours and sixes.
   Wrong shot / wild timing = wicket risk.
5. Modes: Big Score (2/5/10 overs) or Chase Target. Difficulty: Easy/Normal/Hard.
6. Boundaries earn coins → buy bat cosmetics in the shop.

## What's in this prototype
- Canvas stadium scene: bowler, batsman, stumps, ball flight, shot animations
- Shot selection + timing mechanic, ball types, score/overs/target HUD
- Scorecard (ball-by-ball), commentary line, sound toggle (WebAudio, no audio files)
- Coins + bat cosmetics shop (earned coins only)
- **Demo ad slots, clearly labelled** — banner placeholder + rewarded-ad demo modal.
  No real ads, no real revenue, no real payments in this prototype.
- Best score / coins / owned bats saved in localStorage

## Original IP
100% original name, art (drawn in code), and gameplay. No league, team, player,
or other game's names, likenesses, logos, or assets are used.

## Run / test
```bash
python3 -m http.server 8000   # then open http://localhost:8000
node -e "const g=require('./index.html')"  # logic is exported for tests via test.js
node test.js
```

See [PLAN.md](PLAN.md) for the Play Store, ads, IAP, localization and low-cost architecture plan.
