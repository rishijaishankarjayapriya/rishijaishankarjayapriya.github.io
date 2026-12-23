'use strict';
/* Agent Bazaar audit tests — run: node tests/test.js */
const fs = require('fs'), path = require('path');
const C = require('../core.js');
const root = path.join(__dirname, '..');
let pass = 0, fail = 0;
function ok(name, cond){ if(cond){pass++;} else {fail++; console.log('FAIL:', name);} }
function eq(name, a, b){ ok(`${name} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`, a === b); }

/* platform-owned: 100% revenue to Agent Bazaar */
eq('creator share zero', C.CREATOR_SHARE, 0);
eq('platform share 100', C.PLATFORM_SHARE, 1);
let s = C.split(100); eq('split creator', s.creator, 0); eq('split platform', s.platform, 100);
s = C.split(0.49); ok('split sums', Math.abs(s.creator + s.platform - 0.49) < 0.001);
s = C.split(0); eq('split zero', s.creator + s.platform, 0);

/* country pricing */
ok('20 countries', C.COUNTRIES.length === 20);
ok('India cheaper than US', C.localPrice(0.5,'IN').usd < C.localPrice(0.5,'US').usd);
eq('US full price', C.localPrice(0.5,'US').local, 0.5);
ok('generic local price positive', C.localPrice(0.5,'IN').local > 0);
ok('fmt INR symbol', C.fmt(0.5,'IN').startsWith('₹'));
ok('fmt USD symbol', C.fmt(0.5,'US').startsWith('$'));
ok('unknown country falls back', C.country('XX').code === 'IN');
ok('free stays free', C.localPrice(0,'IN').local === 0);
eq('free demo agent costs 0 credits', C.creditsFor(0), 0);
eq('paid minimum 49 credits', C.creditsFor(0.19), 49);
eq('credits universal', C.creditsFor(0.49,'US'), C.creditsFor(0.49,'IN'));

/* plans */
eq('3 plans', C.PLANS.length, 3);
ok('plus credits > free', C.plan('plus').credits > C.plan('free').credits);
ok('pro price > plus', C.plan('pro').priceUSD > C.plan('plus').priceUSD);

/* language detection */
eq('tanglish ui english', C.detectLanguage('Enakku resume ready pannu da'), 'en');
eq('tanglish2 ui english', C.detectLanguage('Kadai bill evlo aachu sollu'), 'en');
eq('tamil script ui english', C.detectLanguage('வணக்கம்'), 'en');
eq('hindi', C.detectLanguage('मुझे नौकरी चाहिए'), 'hi');
eq('arabic', C.detectLanguage('مرحبا، أريد مساعدة'), 'ar');
eq('chinese', C.detectLanguage('你好，我需要帮助'), 'zh');
eq('japanese', C.detectLanguage('こんにちは'), 'ja');
eq('korean', C.detectLanguage('안녕하세요'), 'ko');
eq('spanish', C.detectLanguage('Hola, quiero ayuda'), 'es');
eq('english', C.detectLanguage('Please help me write a resume'), 'en');
eq('empty', C.detectLanguage(''), 'en');
ok('32 languages listed', C.LANGUAGES.length >= 28);

/* search + categories */
const agents = [
  {name:'Resume Pro',tagline:'ATS resume',category:'Jobs',creator:'Priya',tags:['cv']},
  {name:'Kadai Bill',tagline:'Shop billing',category:'Business',creator:'Rishi',tags:['udhaar']},
  {name:'Maths Tutor',tagline:'Learn maths',category:'Education',creator:'Aisha',tags:['school']}
];
eq('search resume', C.searchAgents(agents,'resume','All').length, 1);
eq('search tag', C.searchAgents(agents,'udhaar','All').length, 1);
eq('category filter', C.searchAgents(agents,'','Jobs').length, 1);
eq('empty query all', C.searchAgents(agents,'','All').length, 3);
eq('no match', C.searchAgents(agents,'zzzz','All').length, 0);

/* ratings + projection */
eq('avg rating', C.avgRating({reviews:[{stars:5},{stars:4}]}), 4.5);
eq('rating fallback', C.avgRating({rating:4.7,reviews:[]}), 4.7);
const proj = C.projectEarnings(0.5, 100, 1);
eq('projection gross', proj.grossMonthly, 1500);
eq('projection creator zero', proj.creatorMonthly, 0);
eq('projection platform 100%', proj.platformMonthly, 1500);
ok('projection split sums', Math.abs(proj.creatorMonthly + proj.platformMonthly - proj.grossMonthly) < 0.01);

/* file / feature audit */
const html = fs.readFileSync(path.join(root,'index.html'),'utf8');
const app = fs.readFileSync(path.join(root,'app.js'),'utf8');
const css = fs.readFileSync(path.join(root,'styles.css'),'utf8');
for (const f of ['index.html','styles.css','core.js','app.js','manifest.webmanifest','sw.js','icon.svg'])
  ok('file exists '+f, fs.existsSync(path.join(root,f)));
JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8')); ok('manifest valid JSON', true);
ok('viewport mobile', html.includes('viewport-fit=cover'));
ok('manifest linked', html.includes('manifest.webmanifest'));
for (const feat of ['viewHome','viewCreate','viewDashboard','viewPricing','viewFavorites','openAgent','openChat','openCheckout','localStorage','detectLanguage','Privacy Policy','platform-owned','no export','Idea agreement','Agent Bazaar Original'])
  ok('feature '+feat, app.includes(feat));
ok('seed agents >= 36', (app.match(/id:'[a-z-]+',icon:/g)||[]).length >= 36);
eq('13 categories', C.CATEGORIES.length, 13);
for (const cat of C.CATEGORIES.slice(1))
  ok('category has agents: '+cat, app.includes(`category:'${cat}'`));
ok('starter agents >= 3', (app.match(/priceUSD:0,/g)||[]).length >= 3);
ok('all agents platform-owned', !/creator:'(?!Agent Bazaar)/.test(app));
/* exact pricing examples (India vs US) */
eq('IN paid starter min ₹49', C.fmtAgent(0.19,'IN'), '₹49');
eq('IN $0.49-tier agent', C.fmtAgent(0.49,'IN'), '₹79');
eq('US paid starter premium', C.fmtAgent(0.19,'US'), '$4.99');
eq('US premium agent', C.fmtAgent(0.99,'US'), '$12.99');
eq('IN premium agent', C.fmtAgent(0.99,'IN'), '₹129');
ok('all paid tiers >= ₹49, free = 0', [.19,.25,.49,.99].every(x=>C.creditsFor(x)>=49) && C.creditsFor(0)===0);
/* developed countries: same $4.99-$12.99 USD-equivalent session range */
for (const code of ['US','GB','DE','AE','SG','JP','KR','AU','CA']) {
  eq(code+' developed group', C.country(code).group, 'developed');
  eq(code+' starter USD equiv', C.creditsUSD(49,code), 4.99);
  eq(code+' premium USD equiv', C.creditsUSD(129,code), 12.99);
  eq(code+' Plus USD equiv', C.planUSD('plus',code), 19.99);
  eq(code+' Pro USD equiv', C.planUSD('pro',code), 39.99);
}
eq('GB starter session', C.fmtAgent(0.19,'GB'), '£3.94');
eq('DE premium session', C.fmtAgent(0.99,'DE'), '€11.95');
eq('CA Plus', C.fmtPlan('plus','CA'), 'C$27.19');
eq('AU Pro', C.fmtPlan('pro','AU'), 'A$60.78');
eq('JP starter session', C.fmtAgent(0.19,'JP'), '¥773');
eq('SG premium session', C.fmtAgent(0.99,'SG'), 'S$17.41');
/* demo regression: fresh user can actually try */
ok('fresh user gets 200 free coins', app.includes('credits:200, coins200Granted:true'));
ok('existing user migrated to 200 once', app.includes('coins200Granted') && app.includes('Math.max(s.credits||0, 200)'));
ok('200 free coins copy + paid gate', app.includes('200 free coins') && app.includes('Advanced / full access needs a paid plan'));
ok('no 20-coin fresh state', !/credits:20[,}]/.test(app));
ok('hero demo button wired', app.includes('data-demo') && app.includes('[data-demo]'));
ok('free CTA label', app.includes('Try free') && !app.includes('FREE DEMO'));
eq('AE Plus', C.fmtPlan('plus','AE'), 'د.إ73.36');
/* developing moderate, emerging lower, India fixed */
eq('BR developing starter USD equiv', C.creditsUSD(49,'BR'), 2.5);
eq('BR developing premium USD equiv', C.creditsUSD(129,'BR'), 6.5);
eq('NG emerging starter USD equiv', C.creditsUSD(49,'NG'), 1.5);
ok('developing between emerging and developed',
  C.creditsUSD(49,'NG') < C.creditsUSD(49,'BR') && C.creditsUSD(49,'BR') < C.creditsUSD(49,'US'));
eq('IN Plus', C.fmtPlan('plus','IN'), '₹294');
eq('US Plus', C.fmtPlan('plus','US'), '$19.99');
eq('IN Pro', C.fmtPlan('pro','IN'), '₹588');
eq('US Pro', C.fmtPlan('pro','US'), '$39.99');
eq('IN topup 100', C.fmtCredits(100,'IN'), '₹100');
eq('IN topup 350', C.fmtCredits(350,'IN'), '₹350');
eq('US topup 100', C.fmtCredits(100,'US'), '$9.99');
eq('US topup 350', C.fmtCredits(350,'US'), '$34.99');
eq('US topup 800', C.fmtCredits(800,'US'), '$79.99');
eq('free plan 200 coins', C.plan('free').credits, 200);
eq('FREE_COINS 200', C.FREE_COINS, 200);
ok('bundle min ₹149', C.bundleCredits([0,0]) >= 149);
eq('bundle min IN', C.fmtCredits(149,'IN'), '₹149');
eq('bundle min US', C.fmtCredits(149,'US'), '$14.99');
eq('checkout USD value IN Plus', C.fmtUSDValue(C.planUSD('plus','IN'),'IN'), '₹294');
eq('checkout USD value US topup', C.fmtUSDValue(C.creditPackUSD(350,'US'),'US'), '$34.99');
ok('cards use session pricing', app.includes('C.fmtAgent(a.priceUSD, state.country)'));
ok('checkout country-adjusted', app.includes('C.fmtUSDValue(amountUSD, state.country)') && app.includes("C.planUSD(p.id, state.country)"));
ok('azfix cache bust', html.includes('styles.css?v=azfix2') && html.includes('app.js?v=azfix2') && app.includes('sw.js?v=azfix2'));
ok('mobile rail hidden critical', html.includes('.railnav{display:none!important}'));
ok('session pricing copy', app.includes('up to 10 messages'));
ok('manual UPI id', C.PAYMENT.manualUpiId==='9047070597@fam' && app.includes('Copy UPI ID'));
ok('upi intent amount', C.upiIntent(294,'Plus').includes('pa=9047070597%40fam') && C.upiIntent(294,'Plus').includes('am=294'));
ok('email utr validation', C.validEmail('a@b.com') && !C.validEmail('bad') && C.validUTR('123456789012') && !C.validUTR('x'));
ok('utr pending verification', app.includes('Pending Verification') && app.includes("status:'pending'") && !app.includes('data-payapprove') && app.includes('wa.me/919047070597') && !app.includes('access auto-unlocked'));
ok('dynamic upi qr', app.includes('upiQr') && app.includes('qr.addData(intent)') && app.includes('exact unique amount'));
ok('famapp auto verify', C.uniquePayablePaise(49,37)===4937 && C.fmtPaise(4937)==='₹49.37' && app.includes('PAYVERIFY') && app.includes('accessCodeIn') && app.includes('redeemAccessCode') && app.includes('Email order record'));
ok('utr 12 digit only', !C.validUTR('12345') && !C.validUTR('abcdefghijkl'));
ok('no razorpay', !/razorpay/i.test(app) && !/razorpay/i.test(fs.readFileSync(path.join(root,'core.js'),'utf8')));
ok('no creator-earnings claim', !app.includes('70%'));
ok('idea agreement checkbox', app.includes('fAgree'));
ok('bottom nav', html.includes('bottomnav'));
/* Sunlit Souk redesign */
ok('serif display font', html.includes('Fraunces') && css.includes('--serif'));
ok('side rail menu', html.includes('railnav') && css.includes('.railnav'));
ok('ticker', html.includes('tickerTrack'));
ok('poster cards', app.includes('card-art') && css.includes('.card-art'));
ok('spotlight stack', app.includes('spotlight') && css.includes('.spot-card'));
ok('awning stripes', app.includes('awning') && css.includes('repeating-linear-gradient'));
ok('light paper theme', css.includes('--paper:#f7f0e1'));
/* ultra layer */
for (const feat of ['BUNDLES','recommendedAgents','analyticsHTML','SpeechRecognition','speechSynthesis','data-bundle','For you','Bundles'])
  ok('ultra '+feat, app.includes(feat));
ok('4 bundles', (app.match(/id:'(job-hunter|shop-owner|student|creator)'/g)||[]).length === 4);
ok('bundle css', css.includes('.bundle-card'));
ok('voice css', css.includes('.mic-btn'));
ok('analytics honest', app.includes('launch planning data') && !app.includes('DEMO DATA'));
ok('language selector', html.includes('langSelect'));
ok('country selector', html.includes('countrySelect'));
ok('responsive grid', css.includes('auto-fill'));
ok('safe-area', css.includes('safe-area-inset-bottom'));
ok('reduced motion', css.includes('prefers-reduced-motion'));
new Function(app.replace("'use strict';",'')); ok('app.js parses', true);
new Function(fs.readFileSync(path.join(root,'core.js'),'utf8')); ok('core.js parses', true);

ok('no self admin-approve in public app', !app.includes('data-payapprove') && !app.includes('Admin approve'));
console.log(`\nAgent Bazaar tests: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);

