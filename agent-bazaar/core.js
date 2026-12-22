/* Agent Bazaar core logic — pure, testable, zero-cost. UMD for browser + Node tests. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ABCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var CREATOR_SHARE = 0, PLATFORM_SHARE = 1; /* platform-owned agents: 100% revenue to Agent Bazaar */

  /* Country-tiered pricing. Base prices are in USD "credits value";
     each tier scales price to local purchasing power. fx = units per 1 USD (approx, display only). */
  var COUNTRIES = [
    { code:'IN', name:'India',        flag:'🇮🇳', currency:'INR', symbol:'₹',  fx:84,   tier:0.35, lang:'ta' },
    { code:'US', name:'United States',flag:'🇺🇸', currency:'USD', symbol:'$',  fx:1,    tier:1.00, lang:'en' },
    { code:'GB', name:'United Kingdom',flag:'🇬🇧',currency:'GBP', symbol:'£',  fx:0.79, tier:0.95, lang:'en' },
    { code:'DE', name:'Germany / EU', flag:'🇩🇪', currency:'EUR', symbol:'€',  fx:0.92, tier:0.92, lang:'de' },
    { code:'AE', name:'UAE',          flag:'🇦🇪', currency:'AED', symbol:'د.إ',fx:3.67, tier:0.90, lang:'ar' },
    { code:'SG', name:'Singapore',    flag:'🇸🇬', currency:'SGD', symbol:'S$', fx:1.34, tier:0.95, lang:'en' },
    { code:'BR', name:'Brazil',       flag:'🇧🇷', currency:'BRL', symbol:'R$', fx:5.1,  tier:0.50, lang:'pt' },
    { code:'MX', name:'Mexico',       flag:'🇲🇽', currency:'MXN', symbol:'$',  fx:17,   tier:0.50, lang:'es' },
    { code:'NG', name:'Nigeria',      flag:'🇳🇬', currency:'NGN', symbol:'₦',  fx:1550, tier:0.30, lang:'en' },
    { code:'KE', name:'Kenya',        flag:'🇰🇪', currency:'KES', symbol:'KSh',fx:129,  tier:0.30, lang:'sw' },
    { code:'ID', name:'Indonesia',    flag:'🇮🇩', currency:'IDR', symbol:'Rp', fx:15800,tier:0.35, lang:'id' },
    { code:'PH', name:'Philippines',  flag:'🇵🇭', currency:'PHP', symbol:'₱',  fx:58,   tier:0.40, lang:'tl' },
    { code:'PK', name:'Pakistan',     flag:'🇵🇰', currency:'PKR', symbol:'Rs', fx:278,  tier:0.28, lang:'ur' },
    { code:'BD', name:'Bangladesh',   flag:'🇧🇩', currency:'BDT', symbol:'৳',  fx:117,  tier:0.28, lang:'bn' },
    { code:'JP', name:'Japan',        flag:'🇯🇵', currency:'JPY', symbol:'¥',  fx:155,  tier:0.90, lang:'ja' },
    { code:'KR', name:'South Korea',  flag:'🇰🇷', currency:'KRW', symbol:'₩',  fx:1360, tier:0.85, lang:'ko' },
    { code:'AU', name:'Australia',    flag:'🇦🇺', currency:'AUD', symbol:'A$', fx:1.52, tier:0.95, lang:'en' },
    { code:'CA', name:'Canada',       flag:'🇨🇦', currency:'CAD', symbol:'C$', fx:1.36, tier:0.92, lang:'en' },
    { code:'ZA', name:'South Africa', flag:'🇿🇦', currency:'ZAR', symbol:'R',  fx:18,   tier:0.45, lang:'en' },
    { code:'EG', name:'Egypt',        flag:'🇪🇬', currency:'EGP', symbol:'E£', fx:48,   tier:0.30, lang:'ar' }
  ];

  function country(code){ return COUNTRIES.find(function(c){return c.code===code;}) || COUNTRIES[0]; }

  /* priceUSD = platform base price per use. Local price = base * tier, converted. */
  function localPrice(priceUSD, code){
    var c = country(code);
    var usd = priceUSD * c.tier;
    var local = usd * c.fx;
    // friendly rounding: whole units for high-fx currencies (₹, ₦, Rp…), cents otherwise
    if (local >= 1000) local = Math.round(local/10)*10;
    else if (c.fx >= 10) local = Math.round(local);
    else local = Math.round(local*100)/100;
    return { usd: Math.round(usd*100)/100, local: local, currency: c.currency, symbol: c.symbol };
  }
  function fmt(priceUSD, code){
    var p = localPrice(priceUSD, code);
    var n = p.local >= 100 ? p.local.toLocaleString('en-US') : p.local;
    return p.symbol + n;
  }

  /* 70/30 split on the USD-equivalent amount actually charged */
  function split(amountUSD){
    var creator = Math.round(amountUSD * CREATOR_SHARE * 100)/100;
    var platform = Math.round((amountUSD - creator)*100)/100;
    return { creator: creator, platform: platform };
  }

  var PLANS = [
    { id:'free',  name:'Free',  priceUSD:0,    credits:20,   perks:['20 credits / month','All free agents','Community support'] },
    { id:'plus',  name:'Plus',  priceUSD:4.99, credits:500,  perks:['500 credits / month','All paid agents','Priority speed','No ads'] },
    { id:'pro',   name:'Pro',   priceUSD:11.99,credits:2000, perks:['2,000 credits / month','All agents + early access','Early access to new agents','Priority support'] }
  ];
  function plan(id){ return PLANS.find(function(p){return p.id===id;}) || PLANS[0]; }

  /* Credits: 1 credit = $0.01 of agent usage value. Per-use cost in credits from USD price. */
  function creditsFor(priceUSD, code){
    return Math.max(1, Math.round(localPrice(priceUSD, code).usd * 100));
  }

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

  return {
    CREATOR_SHARE:CREATOR_SHARE, PLATFORM_SHARE:PLATFORM_SHARE,
    COUNTRIES:COUNTRIES, country:country, localPrice:localPrice, fmt:fmt,
    split:split, PLANS:PLANS, plan:plan, creditsFor:creditsFor,
    detectLanguage:detectLanguage, LANGUAGES:LANGUAGES, CATEGORIES:CATEGORIES,
    searchAgents:searchAgents, avgRating:avgRating, projectEarnings:projectEarnings
  };
});
