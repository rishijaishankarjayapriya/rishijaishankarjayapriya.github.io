/* Agent Bazaar core logic — pure, testable, zero-cost. UMD for browser + Node tests. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ABCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var CREATOR_SHARE = 0, PLATFORM_SHARE = 1; /* platform-owned agents: 100% revenue to Agent Bazaar */

  /* Country-group pricing (v7): India stays ₹49 minimum. Developed countries
     pay premium USD-equivalent prices; developing/emerging markets pay moderate
     purchasing-power prices. fx = local units per 1 USD (approx, display only).
     tier = share of the developed-country USD-equivalent price. */
  var COUNTRIES = [
    { code:'IN', name:'India',        flag:'🇮🇳', currency:'INR', symbol:'₹',  fx:84,   tier:0.12, group:'india', lang:'ta' },
    { code:'US', name:'United States',flag:'🇺🇸', currency:'USD', symbol:'$',  fx:1,    tier:1.00, group:'developed', lang:'en' },
    { code:'GB', name:'United Kingdom',flag:'🇬🇧',currency:'GBP', symbol:'£',  fx:0.79, tier:1.00, group:'developed', lang:'en' },
    { code:'DE', name:'Germany / EU', flag:'🇩🇪', currency:'EUR', symbol:'€',  fx:0.92, tier:1.00, group:'developed', lang:'de' },
    { code:'AE', name:'UAE',          flag:'🇦🇪', currency:'AED', symbol:'د.إ',fx:3.67, tier:1.00, group:'developed', lang:'ar' },
    { code:'SG', name:'Singapore',    flag:'🇸🇬', currency:'SGD', symbol:'S$', fx:1.34, tier:1.00, group:'developed', lang:'en' },
    { code:'BR', name:'Brazil',       flag:'🇧🇷', currency:'BRL', symbol:'R$', fx:5.1,  tier:0.50, group:'developing', lang:'pt' },
    { code:'MX', name:'Mexico',       flag:'🇲🇽', currency:'MXN', symbol:'$',  fx:17,   tier:0.50, group:'developing', lang:'es' },
    { code:'NG', name:'Nigeria',      flag:'🇳🇬', currency:'NGN', symbol:'₦',  fx:1550, tier:0.30, group:'emerging', lang:'en' },
    { code:'KE', name:'Kenya',        flag:'🇰🇪', currency:'KES', symbol:'KSh',fx:129,  tier:0.30, group:'emerging', lang:'sw' },
    { code:'ID', name:'Indonesia',    flag:'🇮🇩', currency:'IDR', symbol:'Rp', fx:15800,tier:0.42, group:'developing', lang:'id' },
    { code:'PH', name:'Philippines',  flag:'🇵🇭', currency:'PHP', symbol:'₱',  fx:58,   tier:0.45, group:'developing', lang:'tl' },
    { code:'PK', name:'Pakistan',     flag:'🇵🇰', currency:'PKR', symbol:'Rs', fx:278,  tier:0.26, group:'emerging', lang:'ur' },
    { code:'BD', name:'Bangladesh',   flag:'🇧🇩', currency:'BDT', symbol:'৳',  fx:117,  tier:0.26, group:'emerging', lang:'bn' },
    { code:'JP', name:'Japan',        flag:'🇯🇵', currency:'JPY', symbol:'¥',  fx:155,  tier:1.00, group:'developed', lang:'ja' },
    { code:'KR', name:'South Korea',  flag:'🇰🇷', currency:'KRW', symbol:'₩',  fx:1360, tier:1.00, group:'developed', lang:'ko' },
    { code:'AU', name:'Australia',    flag:'🇦🇺', currency:'AUD', symbol:'A$', fx:1.52, tier:1.00, group:'developed', lang:'en' },
    { code:'CA', name:'Canada',       flag:'🇨🇦', currency:'CAD', symbol:'C$', fx:1.36, tier:1.00, group:'developed', lang:'en' },
    { code:'ZA', name:'South Africa', flag:'🇿🇦', currency:'ZAR', symbol:'R',  fx:18,   tier:0.45, group:'developing', lang:'en' },
    { code:'EG', name:'Egypt',        flag:'🇪🇬', currency:'EGP', symbol:'E£', fx:48,   tier:0.30, group:'emerging', lang:'ar' }
  ];

  function country(code){ return COUNTRIES.find(function(c){return c.code===code;}) || COUNTRIES[0]; }

  function roundLocal(c, local){
    if (!local) return 0;
    if (local >= 1000) return Math.round(local/10)*10;
    if (c.fx >= 10) return Math.round(local);
    return Math.round(local*100)/100;
  }
  function formatLocal(c, local){
    var n = local >= 100 ? local.toLocaleString('en-US') : local;
    return c.symbol + n;
  }
  /* Convert an already country-adjusted USD-equivalent amount to local display. */
  function priceFromUSD(usd, code){
    var c = country(code);
    var local = roundLocal(c, usd * c.fx);
    return { usd: Math.round(usd*100)/100, local: local, currency: c.currency,
      symbol: c.symbol, group: c.group, formatted: formatLocal(c, local) };
  }
  function fmtUSDValue(usd, code){ return priceFromUSD(usd, code).formatted; }
  /* Generic developed-base price scaled by country tier (analytics/legacy). */
  function localPrice(priceUSD, code){
    var c = country(code);
    return priceFromUSD(priceUSD * c.tier, code);
  }
  function fmt(priceUSD, code){ return localPrice(priceUSD, code).formatted; }

  /* 70/30 split on the USD-equivalent amount actually charged */
  function split(amountUSD){
    var creator = Math.round(amountUSD * CREATOR_SHARE * 100)/100;
    var platform = Math.round((amountUSD - creator)*100)/100;
    return { creator: creator, platform: platform };
  }

  var PLANS = [
    { id:'free',  name:'Free Trial', priceUSD:0, credits:49, perks:['49 trial credits','One starter agent session','Preview every agent free','Community support'] },
    { id:'plus',  name:'Plus',  priceUSD:19.99, credits:350, perks:['350 credits / month','About 3–7 agent sessions','All 42 agents','Priority speed'] },
    { id:'pro',   name:'Pro',   priceUSD:39.99,credits:800, perks:['800 credits / month','About 7–16 agent sessions','All agents + early access','Priority support'] }
  ];
  function plan(id){ return PLANS.find(function(p){return p.id===id;}) || PLANS[0]; }

  /* One-time use = one agent session (up to 10 messages).
     Credits are universal (49-129 per session) and India is exactly ₹1/credit,
     so the India minimum stays ₹49. Cash conversion is by country group:
       developed: 49cr=$4.99 equiv ... 129cr=$12.99 equiv
       developing: ~42-50% of developed; emerging: ~26-30% of developed.
     The same conversion prices bundles and credit top-ups. */
  var MIN_INDIA_PRICE = 49;
  function creditsFor(priceUSD){
    if (!priceUSD) return 0; /* free/demo agents: truly free, no credits */
    var step = Math.max(0, Math.round(((priceUSD || 0) - 0.19) / 0.10));
    return Math.min(129, MIN_INDIA_PRICE + step * 10);
  }
  function developedCreditsUSD(credits){
    if (!credits) return 0;
    return Math.ceil(credits / 10) - 0.01; /* 49->$4.99, 100->$9.99, 129->$12.99 */
  }
  function creditsUSD(credits, code){
    var c = country(code);
    if (!credits) return 0;
    if (c.code === 'IN') return credits / c.fx; /* exactly ₹1 per credit */
    return Math.round(developedCreditsUSD(credits) * c.tier * 100) / 100;
  }
  function priceForCredits(credits, code){
    var p = priceFromUSD(creditsUSD(credits, code), code);
    p.credits = credits;
    return p;
  }
  function agentBaseUSD(priceUSD){ return developedCreditsUSD(creditsFor(priceUSD)); }
  function fmtAgent(priceUSD, code){ return fmtCredits(creditsFor(priceUSD), code); }
  function bundleCredits(priceUSDList){
    var separate = priceUSDList.reduce(function(sum,x){ return sum + creditsFor(x); }, 0);
    return Math.max(149, Math.round(separate * 0.70 / 10) * 10 - 1);
  }
  function fmtCredits(credits, code){ return priceForCredits(credits, code).formatted; }
  function creditPackUSD(credits, code){ return creditsUSD(credits, code); }

  /* Subscriptions: India fixed ₹294/₹588; developed $19.99/$39.99 equivalent;
     developing/emerging scale from the developed price by country tier. */
  var INDIA_PLAN_INR = { plus:294, pro:588 };
  function planUSD(id, code){
    var c = country(code), p = plan(id);
    if (!p.priceUSD) return 0;
    if (c.code === 'IN') return INDIA_PLAN_INR[p.id] / c.fx;
    return Math.round(p.priceUSD * c.tier * 100) / 100;
  }
  function priceForPlan(id, code){
    var p = priceFromUSD(planUSD(id, code), code);
    p.plan = id;
    return p;
  }
  function fmtPlan(id, code){ return priceForPlan(id, code).formatted; }

  /* Language detection: script ranges + Tanglish (Tamil written in Latin letters) heuristics */
  var TANGLISH = /\b(da|daa|bro|enna|epdi|eppadi|venum|vendum|illa|illai|aama|aamaa|pannu|panna|pandren|panniten|sollu|sollunga|romba|konjam|nalla|super|spr|paaru|vaanga|poonga|seiyya|mudiyum|theriyum|naan|neenga|avanga|idhu|adhu|eppo|enga|yaaru|evlo|kasu|velai|saapadu|kadai|namma|ungal|enakku|unakku|puriyudhu|ketta|paatha|vandhu|poidu|irukku|irukken|dhaan|thaan|mattum|kuda|apram|aprarn|iniki|naalaiku|nethu)\b/i;
  function detectLanguage(text){
    if (!text) return 'en';
    var t = String(text);
    if (/[\u0B80-\u0BFF]/.test(t)) return 'ta';            // Tamil
    if (/[\u0900-\u097F]/.test(t)) return 'hi';            // Devanagari
    if (/[\u0980-\u09FF]/.test(t)) return 'bn';            // Bengali
    if (/[\u0C00-\u0C7F]/.test(t)) return 'te';            // Telugu
    if (/[\u0C80-\u0CFF]/.test(t)) return 'kn';            // Kannada
    if (/[\u0D00-\u0D7F]/.test(t)) return 'ml';            // Malayalam
    if (/[\u0600-\u06FF]/.test(t)) return 'ar';            // Arabic/Urdu script
    if (/[\u4E00-\u9FFF]/.test(t)) return 'zh';            // CJK
    if (/[\u3040-\u30FF]/.test(t)) return 'ja';            // Japanese kana
    if (/[\uAC00-\uD7AF]/.test(t)) return 'ko';            // Korean
    if (/[\u0400-\u04FF]/.test(t)) return 'ru';            // Cyrillic
    if (TANGLISH.test(t)) return 'tanglish';
    if (/\b(hola|gracias|quiero|necesito|por favor)\b/i.test(t)) return 'es';
    if (/\b(bonjour|merci|je veux|s'il vous)\b/i.test(t)) return 'fr';
    if (/\b(obrigado|quero|preciso)\b/i.test(t)) return 'pt';
    if (/\b(danke|ich möchte|bitte)\b/i.test(t)) return 'de';
    if (/\b(asante|karibu|nataka)\b/i.test(t)) return 'sw';
    if (/\b(terima kasih|saya mau|tolong)\b/i.test(t)) return 'id';
    return 'en';
  }

  var LANGUAGES = [
    ['auto','🌐 Auto-detect'],['en','English'],['tanglish','Tanglish (Tamil + English)'],['ta','தமிழ் Tamil'],
    ['hi','हिन्दी Hindi'],['te','తెలుగు Telugu'],['kn','ಕನ್ನಡ Kannada'],['ml','മലയാളം Malayalam'],
    ['bn','বাংলা Bengali'],['mr','मराठी Marathi'],['gu','ગુજરાતી Gujarati'],['pa','ਪੰਜਾਬੀ Punjabi'],
    ['ur','اردو Urdu'],['ar','العربية Arabic'],['es','Español'],['fr','Français'],['de','Deutsch'],
    ['pt','Português'],['it','Italiano'],['ru','Русский'],['zh','中文 Chinese'],['ja','日本語 Japanese'],
    ['ko','한국어 Korean'],['id','Bahasa Indonesia'],['tl','Tagalog'],['sw','Kiswahili'],['tr','Türkçe'],
    ['vi','Tiếng Việt'],['th','ไทย Thai'],['nl','Nederlands'],['pl','Polski'],['uk','Українська']
  ];

  var CATEGORIES = ['All','Jobs','Business','Education','Creator','Finance','Health','Home','Travel','Productivity','Tech','Family','Fun'];

  function searchAgents(agents, query, category){
    var q = (query||'').trim().toLowerCase();
    return agents.filter(function(a){
      if (category && category !== 'All' && a.category !== category) return false;
      if (!q) return true;
      var hay = (a.name+' '+a.tagline+' '+a.category+' '+a.creator+' '+(a.tags||[]).join(' ')).toLowerCase();
      return q.split(/\s+/).every(function(w){ return hay.indexOf(w) !== -1; });
    });
  }

  function avgRating(agent){
    if (!agent.reviews || !agent.reviews.length) return agent.rating || 0;
    var s = agent.reviews.reduce(function(x,r){return x+r.stars;},0);
    return Math.round((s/agent.reviews.length)*10)/10;
  }

  /* Platform revenue projection: uses/day * price * 30 days, 100% to platform, avg tier factor */
  function projectEarnings(priceUSD, usesPerDay, avgTier){
    var gross = priceUSD * (avgTier==null?0.55:avgTier) * usesPerDay * 30;
    var sp = split(gross);
    return { grossMonthly: Math.round(gross*100)/100, creatorMonthly: sp.creator, platformMonthly: sp.platform };
  }

  var PAYMENT = {
    manualUpiId: '9047070597@fam', payeeName: 'Rishi Jaishankar Jayapriya', verifyEmail:'rishijayapriya@gmail.com', accessPublicKey:{"kty": "EC", "x": "2wRwBYqXWAupOCKJ7bbvDg2D_TMaCGZK_yqX6TK31IA", "y": "dBJ_gErbpG7gqvgSSNjBM3A_8uCvw5JHlXE1ulGW2Wc", "crv": "P-256"}
  };
  function upiIntent(amountINR, note){
    var am = Math.max(1, Math.round(Number(amountINR)||0));
    return 'upi://pay?pa=' + encodeURIComponent(PAYMENT.manualUpiId) +
      '&pn=' + encodeURIComponent(PAYMENT.payeeName) + '&am=' + am +
      '&cu=INR&tn=' + encodeURIComponent(note || 'Agent Bazaar');
  }
  function validEmail(x){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(x||'').trim()); }
  function validUTR(x){ return /^[0-9]{12}$/.test(String(x||'').trim()); }
  function uniquePayablePaise(baseINR,paise){return Math.round(baseINR)*100+Math.max(1,Math.min(99,paise||1));}
  function fmtPaise(p){return '₹'+(p/100).toFixed(2);}

  return {
    PAYMENT:PAYMENT, upiIntent:upiIntent, validEmail:validEmail, validUTR:validUTR, uniquePayablePaise:uniquePayablePaise, fmtPaise:fmtPaise,
    CREATOR_SHARE:CREATOR_SHARE, PLATFORM_SHARE:PLATFORM_SHARE,
    COUNTRIES:COUNTRIES, country:country, localPrice:localPrice, fmt:fmt,
    split:split, PLANS:PLANS, plan:plan, creditsFor:creditsFor, MIN_INDIA_PRICE:MIN_INDIA_PRICE,
    priceFromUSD:priceFromUSD, fmtUSDValue:fmtUSDValue, developedCreditsUSD:developedCreditsUSD,
    creditsUSD:creditsUSD, priceForCredits:priceForCredits, planUSD:planUSD,
    priceForPlan:priceForPlan, fmtPlan:fmtPlan,
    agentBaseUSD:agentBaseUSD, fmtAgent:fmtAgent, bundleCredits:bundleCredits, fmtCredits:fmtCredits, creditPackUSD:creditPackUSD,
    detectLanguage:detectLanguage, LANGUAGES:LANGUAGES, CATEGORIES:CATEGORIES,
    searchAgents:searchAgents, avgRating:avgRating, projectEarnings:projectEarnings
  };
});
