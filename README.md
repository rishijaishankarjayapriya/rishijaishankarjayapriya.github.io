# Rishi Jaishankar Jayapriya — Portfolio Site

Single-file, dependency-free professional portfolio for **Rishi Jaishankar
Jayapriya** (AI/ML Engineer · Generative AI · RAG · LangGraph · FastAPI,
Chennai).

- `index.html` — the entire site: inline CSS/JS, system font stack, no build
  step, no external assets. The portrait photo is embedded in the HTML as a
  compressed JPEG data URI (720×900, ~62 KB, straight professional headshot in navy blazer), so the page renders
  standalone from `index.html` alone. Total file size is ~148 KB.
- `assets/rishi-professional.jpg` + source `.webp` — professional headshot
  (navy blazer, straight pose), kept locally as source images. It is **not** required by the site and does not need to be
  deployed (useful because the GitHub snapshot push is UTF-8 text only and
  cannot carry the binary PNG).

## Preview locally

```bash
cd portfolio-site
python3 -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` directly in a browser also works — there are no external
requests.

## Deploy to GitHub Pages

Target repository: **`rishijaishankarjayapriya.github.io`** (the GitHub user
site), which serves at <https://rishijaishankarjayapriya.github.io>.

1. Create a public repository named exactly
   `rishijaishankarjayapriya.github.io`.
2. Push `index.html` to the repository root on the `main` branch.
   (`README.md` may be pushed alongside it; `assets/` is optional and not
   needed for the site to render.)
3. In the repository, go to **Settings → Pages** and set:
   - Source: **Deploy from a branch**
   - Branch: `main`, folder: `/ (root)`
4. Wait about a minute, then open
   <https://rishijaishankarjayapriya.github.io>.

To update the site later, edit `index.html` and push again — Pages redeploys
automatically. If the portrait ever changes, re-embed a compressed JPEG data
URI (head-and-shoulders crop, ~640 px wide, quality ~80) in place of the
existing one in the hero `<img>` tag, keeping the file well under 600 KB.

## Content notes

- Contact is email and GitHub only — no phone number anywhere on the site.
- Four flagship projects are presented as engineering case studies, each
  linking to its repository:
  - `agent-eval-observatory`
  - `voice-interview-coach-ai`
  - `autonomous-research-analyst`
  - `prompt-shield-ai`
- Metrics are limited to verifiable facts (four flagship systems, offline
  demos, automated tests, role since August 2024) — no invented users,
  revenue, or performance claims.
- The page is responsive, keyboard-accessible, respects
  `prefers-reduced-motion`, and includes print styles.
