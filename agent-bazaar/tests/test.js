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
ok('India price in rupees range', C.localPrice(0.5,'IN').local >= 10 && C.localPrice(0.5,'IN').local <= 20);
ok('fmt INR symbol', C.fmt(0.5,'IN').startsWith('₹'));
ok('fmt USD symbol', C.fmt(0.5,'US').startsWith('$'));
ok('unknown country falls back', C.country('XX').code === 'IN');
ok('free stays free', C.localPrice(0,'IN').local === 0);
ok('credits min 1', C.creditsFor(0.01,'NG') >= 1);
ok('credits scale with tier', C.creditsFor(0.5,'US') > C.creditsFor(0.5,'IN'));

/* plans */
eq('3 plans', C.PLANS.length, 3);
ok('plus credits > free', C.plan('plus').credits > C.plan('free').credits);
ok('pro price > plus', C.plan('pro').priceUSD > C.plan('plus').priceUSD);

/* language detection */
eq('tanglish', C.detectLanguage('Enakku resume ready pannu da'), 'tanglish');
eq('tanglish 2', C.detectLanguage('Kadai bill evlo aachu sollu'), 'tanglish');
eq('tamil script', C.detectLanguage('வணக்கம், எப்படி இருக்கீங்க'), 'ta');
eq('hindi', C.detectLanguage('मुझे नौकरी चाहिए'), 'hi');
eq('arabic', C.detectLanguage('مرحبا، أريد مساعدة'), 'ar');
eq('chinese', C.detectLanguage('你好，我需要帮助'), 'zh');
eq('japanese', C.detectLanguage('こんにちは'), 'ja');
eq('korean', C.detectLanguage('안녕하세요'), 'ko');
eq('spanish', C.detectLanguage('Hola, quiero ayuda'), 'es');
eq('english', C.detectLanguage('Please help me write a resume'), 'en');
eq('empty', C.detectLanguage(''), 'en');
ok('32 languages listed', C.LANGUAGES.length === 32);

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
for (const feat of ['viewHome','viewCreate','viewDashboard','viewPricing','viewFavorites','openAgent','openChat','openCheckout','localStorage','detectLanguage','DEMO','platform-owned','no export','Idea agreement','Agent Bazaar Original'])
  ok('feature '+feat, app.includes(feat));
ok('seed agents >= 36', (app.match(/id:'[a-z-]+',icon:/g)||[]).length >= 36);
eq('13 categories', C.CATEGORIES.length, 13);
for (const cat of C.CATEGORIES.slice(1))
  ok('category has agents: '+cat, app.includes(`category:'${cat}'`));
ok('free agents >= 3', (app.match(/priceUSD:0,/g)||[]).length >= 3);
ok('all agents platform-owned', !/creator:'(?!Agent Bazaar)/.test(app));
/* exact pricing examples (India vs US) */
eq('IN $0.49 agent', C.fmt(0.49,'IN'), '₹14');
eq('US $0.49 agent', C.fmt(0.49,'US'), '$0.49');
eq('IN $0.25 agent', C.fmt(0.25,'IN'), '₹7');
eq('IN Plus', C.fmt(4.99,'IN'), '₹147');
eq('US Plus', C.fmt(4.99,'US'), '$4.99');
eq('IN Pro', C.fmt(11.99,'IN'), '₹353');
eq('US Pro', C.fmt(11.99,'US'), '$11.99');
eq('IN topup 100', C.fmt(1,'IN'), '₹29');
eq('IN topup 500', C.fmt(5,'IN'), '₹147');
eq('IN topup 1000', C.fmt(10,'IN'), '₹294');
eq('free credits', C.plan('free').credits, 20);
ok('no fake real payment claim', app.includes('no real money'));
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
ok('analytics demo labeled', app.includes('DEMO DATA'));
ok('language selector', html.includes('langSelect'));
ok('country selector', html.includes('countrySelect'));
ok('responsive grid', css.includes('auto-fill'));
ok('safe-area', css.includes('safe-area-inset-bottom'));
ok('reduced motion', css.includes('prefers-reduced-motion'));
new Function(app.replace("'use strict';",'')); ok('app.js parses', true);
new Function(fs.readFileSync(path.join(root,'core.js'),'utf8')); ok('core.js parses', true);

console.log(`\nAgent Bazaar tests: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
