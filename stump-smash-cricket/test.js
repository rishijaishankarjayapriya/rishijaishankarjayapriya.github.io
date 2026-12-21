// Logic tests: extract the <script> from index.html and exercise pure functions.
const fs=require("fs"),assert=require("assert");
const html=fs.readFileSync(__dirname+"/index.html","utf8");
const m=html.match(/<script>([\s\S]*)<\/script>/);
assert(m,"script block found");
const mod={exports:{}};
new Function("module","exports",m[1])(mod,mod.exports);
const {SHOTS,pickBall,resolveShot}=mod.exports;
assert.strictEqual(SHOTS.length,5,"5 shots");
// seeded rng
let seed=42;const rng=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
const types=new Set();for(let i=0;i<5000;i++)types.add(pickBall(rng));
assert.strictEqual(types.size,5,"all 5 ball types appear");
// perfect timing + right shot should score well and rarely get out
let runs=0,wkts=0,N=4000;
for(let i=0;i<N;i++){const r=resolveShot("drive","full",0,rng);runs+=r.runs;if(r.wicket)wkts++;}
assert(runs/N>2.2,"perfect drive avg runs "+(runs/N).toFixed(2));
assert(wkts/N<0.06,"perfect drive wicket rate "+(wkts/N).toFixed(3));
// wild timing = mostly dots/wickets
runs=0;wkts=0;
for(let i=0;i<N;i++){const r=resolveShot("loft","yorker",0.95,rng);runs+=r.runs;if(r.wicket)wkts++;}
assert(runs/N<0.4,"wild loft vs yorker avg runs "+(runs/N).toFixed(2));
assert(wkts/N>0.4,"wild loft wicket rate "+(wkts/N).toFixed(3));
// defend is safe
wkts=0;for(let i=0;i<N;i++){if(resolveShot("defend","good",0.2,rng).wicket)wkts++;}
assert(wkts/N<0.04,"defend wicket rate "+(wkts/N).toFixed(3));
// every outcome valid
for(const s of SHOTS)for(const b of ["yorker","full","good","short","wide"])for(let t=-1;t<=1;t+=0.1){
  const r=resolveShot(s.id,b,t,rng);
  assert([0,1,2,3,4,6].includes(r.runs)&&typeof r.wicket==="boolean"&&r.label,"valid outcome");
}
// no forbidden IP strings
for(const bad of ["WCC","Real Cricket","IPL","BCCI","Virat","Dhoni","Rohit"])
  assert(!html.includes(bad),"no IP string: "+bad);
// demo ads honestly labelled
assert(html.includes("AD SLOT — DEMO")&&html.includes("Demo rewarded ad"),"demo ad labels present");
console.log("ALL TESTS PASS ✔ shots=5 ballTypes=5 outcomes valid, IP-clean, demo ads labelled");
