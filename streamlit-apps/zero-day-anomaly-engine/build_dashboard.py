"""Generate dashboard.html from results.json + plots (self-contained)."""
import base64
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
r = json.loads((HERE / "results.json").read_text())


def img(name):
    p = HERE / "plots" / name
    if not p.exists():
        return ""
    b64 = base64.b64encode(p.read_bytes()).decode()
    return f'<img alt="{name}" src="data:image/png;base64,{b64}">'


def pct(x):
    return f"{x:.1%}"


fam_rows = "".join(
    f"<tr data-group='{v['group']}'><td>{k}</td><td>{v['group']}</td>"
    f"<td>{pct(v['ensemble_detection'])}</td>"
    f"<td>[{pct(v['ensemble_ci95'][0])}, {pct(v['ensemble_ci95'][1])}]</td>"
    f"<td>{pct(v['rf_detection'])}</td></tr>"
    for k, v in r["families"].items())
burden_rows = "".join(
    f"<tr><td>{float(k):.1%}</td><td>{pct(v['precision'])}</td>"
    f"<td>{v['alerts_per_100k_flows']:,.0f}</td>"
    f"<td>{v['false_alerts_per_100k']:,.0f}</td></tr>"
    for k, v in r["alert_burden"].items())

html = f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Zero-Day Anomaly Detection Engine</title>
<style>
 body{{margin:0;font-family:system-ui,Segoe UI,Roboto,sans-serif;background:#0b1220;color:#e8eef7}}
 header,main{{max-width:1100px;margin:auto;padding:1.2rem}}
 .honesty{{background:#3b2f10;border:1px solid #e8b34b;color:#fde68a;padding:.8rem 1rem;border-radius:.6rem}}
 .grid{{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1rem;margin:1rem 0}}
 .card{{background:#111c30;border:1px solid #24344d;border-radius:.8rem;padding:1rem}}
 .big{{font-size:2rem;font-weight:700;color:#2dd4bf}} .sub{{color:#9fb3c8}}
 table{{width:100%;border-collapse:collapse}} td,th{{padding:.5rem;border-bottom:1px solid #24344d;text-align:left}}
 img{{width:100%;border-radius:.8rem;margin:.6rem 0}}
 button{{background:#1e3a5f;color:#e8eef7;border:1px solid #2dd4bf;border-radius:.5rem;padding:.45rem .9rem;cursor:pointer}}
</style></head><body>
<header><h1>🛡️ Zero-Day Anomaly Detection Engine</h1>
<div class="honesty"><b>Honest scope:</b> trained &amp; evaluated on
<b>synthetic telemetry</b>; 4 attack families held out completely.
Not real-world detection proof - retrain on real captures before use.</div>
<div class="grid">
 <div class="card"><div class="big">{pct(r['zero_day']['ensemble']['detection_rate'])}</div>
  <div class="sub">Zero-day detection (ensemble) vs {pct(r['zero_day']['random_forest']['detection_rate'])} supervised RF</div></div>
 <div class="card"><div class="big">{pct(r['known']['ensemble']['detection_rate'])}</div>
  <div class="sub">Known-attack detection vs {pct(r['known']['random_forest']['detection_rate'])} RF</div></div>
 <div class="card"><div class="big">{r['operating_point']['test_normal_fpr']:.2%}</div>
  <div class="sub">False positive rate (target 1%)</div></div>
 <div class="card"><div class="big">{r['latency']['ms_per_flow']:.2f} ms</div>
  <div class="sub">Per flow · {r['latency']['flows_per_second']:,.0f} flows/s</div></div>
</div></header><main>
<h2>Per-family detection @ 1% FPR</h2>
<p><button onclick="filter('all')">All</button>
<button onclick="filter('known')">Known</button>
<button onclick="filter('zero_day')">Zero-day</button></p>
<table><tr><th>Family</th><th>Group</th><th>Ensemble</th><th>95% CI</th><th>RF</th></tr>
{fam_rows}</table>
{img('roc.png')}{img('per_family.png')}{img('scores.png')}
<h2>Alert burden at realistic prevalence</h2>
<table><tr><th>Attack prevalence</th><th>Precision</th>
<th>Alerts / 100k flows</th><th>False alerts / 100k</th></tr>{burden_rows}</table>
{img('robustness.png')}{img('pca_map.png')}
<p class="sub">Live scoring: run the Streamlit app or FastAPI backend
(see README_DEPLOYMENT.md). This static page is the evaluation snapshot.</p>
</main><script>
function filter(g){{document.querySelectorAll('tr[data-group]').forEach(
 tr=>tr.style.display=(g==='all'||tr.dataset.group===g)?'':'none')}}
</script></body></html>"""
(HERE / "dashboard.html").write_text(html)
print("dashboard.html", len(html), "bytes")
