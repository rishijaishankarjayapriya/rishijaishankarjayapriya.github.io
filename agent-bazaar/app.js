'use strict';
/* Agent Bazaar — global AI agent marketplace (zero-cost PWA demo with real local logic) */
const C = window.ABCore;
const $ = (s, r=document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

/* ---------- seed agents: global creators, useful agents ---------- */
const SEED = [
 {id:'resume-pro',icon:'📄',grad:'linear-gradient(135deg,#f59e0b,#ef4444)',name:'Resume Pro',category:'Jobs',creator:'Priya S.',country:'🇮🇳 India',priceUSD:0.49,uses:48210,tags:['resume','cv','ats','job'],tagline:'ATS-ready resume from your experience — in your language, in 2 minutes.',desc:'Paste your experience or old resume. Resume Pro rewrites it with strong action verbs, ATS keywords for your target role, and a clean one-page structure. Works for freshers and experienced professionals.',prompts:['Make my resume for a Python developer job','I am a fresher, B.Com graduate. Help me','Enakku resume ready pannu da, sales job-ku'],kind:'resume'},
 {id:'interview-coach',icon:'🎤',grad:'linear-gradient(135deg,#8b5cf6,#ec4899)',name:'Interview Coach',category:'Jobs',creator:'Marcus T.',country:'🇺🇸 USA',priceUSD:0.79,uses:31980,tags:['interview','mock','hr'],tagline:'Mock interviews with real questions, instant feedback, zero judgement.',desc:'Tell it your role. It asks real interview questions one by one, scores your answers, and shows exactly how to improve each one.',prompts:['Mock interview for data analyst','HR questions practice pannalam','Ask me tough questions'],kind:'interview'},
 {id:'kadai-bill',icon:'🧾',grad:'linear-gradient(135deg,#059669,#2dd4bf)',name:'Kadai Bill AI',category:'Business',creator:'Rishi J.',country:'🇮🇳 India',priceUSD:0.29,uses:96400,tags:['shop','bill','udhaar','stock','tamil'],tagline:'Voice-la order sollu, bill ready. Udhaar, stock, daily sales — ellame.',desc:'Built for small shops. Speak or type the order in Tamil, Tanglish or English — bill, udhaar ledger, stock alerts and daily profit are handled automatically.',prompts:['2 kg rice, 1 litre oil, total sollu','Ramesh udhaar evlo irukku?','Today sales summary'],kind:'shop'},
 {id:'maths-tutor',icon:'∑',grad:'linear-gradient(135deg,#2563eb,#06b6d4)',name:'Maths Tutor',category:'Education',creator:'Aisha K.',country:'🇰🇪 Kenya',priceUSD:0.39,uses:73150,tags:['maths','school','homework','exam'],tagline:'Step-by-step maths help that teaches, not just answers.',desc:'From fractions to calculus. Maths Tutor explains every step in simple words, then gives you a practice question to lock it in.',prompts:['Solve 3x + 7 = 22 step by step','Explain percentages with a shop example','Class 10 trigonometry help'],kind:'tutor'},
 {id:'reel-script',icon:'🎬',grad:'linear-gradient(135deg,#ec4899,#f43f5e)',name:'Reel Script AI',category:'Creator',creator:'Luna M.',country:'🇧🇷 Brazil',priceUSD:0.59,uses:58820,tags:['reels','shorts','script','viral'],tagline:'30-second hooks, scripts and captions that stop the scroll.',desc:'Give a topic. Get a hook, full script with timing, on-screen text and caption + hashtags — in your language and style.',prompts:['Reel script about AI jobs in Tanglish','Hook ideas for a cooking page','Caption for my travel reel'],kind:'reel'},
 {id:'english-speak',icon:'🗣️',grad:'linear-gradient(135deg,#0ea5e9,#6366f1)',name:'Speak English',category:'Education',creator:'Diego R.',country:'🇲🇽 Mexico',priceUSD:0.45,uses:66430,tags:['english','speaking','language'],tagline:'Daily speaking practice with gentle correction. Any mother tongue.',desc:'Chat in English, get corrected kindly, learn the phrase you actually needed. Built for Tamil, Hindi, Spanish, Arabic and 40+ mother tongues.',prompts:['Practice job interview English','Correct my sentence: I goed to market','Daily 5 phrases for office'],kind:'language'},
 {id:'money-mentor',icon:'💰',grad:'linear-gradient(135deg,#d97706,#84cc16)',name:'Money Mentor',category:'Finance',creator:'Grace N.',country:'🇳🇬 Nigeria',priceUSD:0.69,uses:41260,tags:['budget','savings','money','plan'],tagline:'A simple money plan for real incomes — budget, save, grow.',desc:'Tell your income and expenses. Get a practical budget, an emergency-fund target, and a savings plan that fits your country and currency. Education only, not financial advice.',prompts:['Budget plan for ₹25,000 salary','How to save for a bike in 6 months','Enakku monthly budget ready pannu'],kind:'money'},
 {id:'shop-poster',icon:'🎨',grad:'linear-gradient(135deg,#f97316,#db2777)',name:'Shop Poster AI',category:'Business',creator:'Kenji W.',country:'🇯🇵 Japan',priceUSD:0.55,uses:28940,tags:['poster','offer','design','marketing'],tagline:'Festival offers and shop posters in your language, ready to share.',desc:'Type your offer. Get poster copy, WhatsApp message text and a caption — sized and worded for your local customers.',prompts:['Diwali offer poster for my mobile shop','Pongal sale WhatsApp message','Bakery opening offer text'],kind:'poster'},
 {id:'exam-planner',icon:'📚',grad:'linear-gradient(135deg,#7c3aed,#2563eb)',name:'Exam Planner',category:'Education',creator:'Fatima A.',country:'🇪🇬 Egypt',priceUSD:0.35,uses:39510,tags:['exam','study','timetable'],tagline:'A study timetable that fits your real day — and keeps you on it.',desc:'Subjects, exam date, free hours. Exam Planner builds a revision timetable with spaced repetition and daily targets.',prompts:['Plan for board exam in 40 days','NEET revision timetable','Daily 3 hours, 5 subjects plan'],kind:'exam'},
 {id:'whatsapp-sales',icon:'💬',grad:'linear-gradient(135deg,#16a34a,#65a30d)',name:'WhatsApp Sales',category:'Business',creator:'Sari P.',country:'🇮🇩 Indonesia',priceUSD:0.65,uses:22480,tags:['whatsapp','sales','customers','reply'],tagline:'Polite, fast customer replies that close sales — in their language.',desc:'Paste a customer message. Get three reply options: friendly, short, and closing. Price objections handled without sounding pushy.',prompts:['Customer asks discount, reply ready pannu','Reply: Is this available?','Follow-up message for old customer'],kind:'sales'},
 {id:'home-chef',icon:'🍲',grad:'linear-gradient(135deg,#dc2626,#f59e0b)',name:'Home Chef',category:'Home',creator:'Mei L.',country:'🇸🇬 Singapore',priceUSD:0.25,uses:51770,tags:['recipe','cooking','food'],tagline:'What is in your fridge? Dinner is decided.',desc:'List your ingredients and time. Home Chef gives a tasty recipe with exact quantities and steps, in your language.',prompts:['Egg, tomato, onion — enna samaikalam?','15-minute dinner for 2','Healthy breakfast ideas'],kind:'chef'},
 {id:'story-maker',icon:'🌙',grad:'linear-gradient(135deg,#312e81,#9333ea)',name:'Story Maker',category:'Fun',creator:'Ivan P.',country:'🇺🇦 Ukraine',priceUSD:0,uses:87300,tags:['story','kids','bedtime','free'],tagline:'Free bedtime stories with your child as the hero. Any language.',desc:'Name, age, favourite animal — a gentle original story every night, in the language your family speaks at home.',prompts:['Story for Aarav, age 5, loves elephants','Tanglish-la oru kadhai sollu','Space adventure story'],kind:'story'}
];
SEED.forEach((a,i)=>{ a.rating=[4.8,4.7,4.9,4.8,4.6,4.7,4.6,4.5,4.7,4.6,4.8,4.9][i]; a.reviews=[
 {who:'Verified user',stars:5,text:'Exactly what it promised. Fast and in my own language.'},
 {who:'Verified user',stars:5,text:'Worth every credit. I use it every week.'},
 {who:'Verified user',stars:4,text:'Very good. Waiting for voice mode.'}
];});

/* ---------- i18n (key UI strings; chat replies adapt to detected language) ---------- */
const I18N = {
 en:{store:'Store',favorites:'Favorites',create:'Create',earn:'Earn',pricing:'Pricing',heroK:'Live marketplace · 70% to creators',heroH:'Create an AI agent.<br><span class="grad">Earn from the world.</span>',heroP:'Anyone can publish an AI agent — resume, tutor, shop, reels — and earn 70% every time someone on Earth uses it. Every language. Fair price in every country.',ctaCreate:'Create my agent',ctaBrowse:'Browse agents',searchPh:'Search agents, creators, skills…',trending:'Trending agents',trendingSub:'Most used this week, worldwide',perUse:'/ use',free:'FREE',useAgent:'Use agent',how:'How earning works'},
 tanglish:{store:'Store',favorites:'Favorites',create:'Create',earn:'Earn',pricing:'Pricing',heroK:'Live marketplace · Creator-ku 70%',heroH:'AI agent create pannu.<br><span class="grad">World-la irundhu earn pannu.</span>',heroP:'Yaaru venaalum AI agent publish pannalam — resume, tutor, kadai, reels. World-la yaar use pannalum unakku 70% money varum. Ellaa language-um, ovvoru country-kum fair price.',ctaCreate:'En agent create pannu',ctaBrowse:'Agents paaru',searchPh:'Agent, creator, skill search pannu…',trending:'Trending agents',trendingSub:'Indha week world full use panna agents',perUse:'/ use',free:'FREE',useAgent:'Use pannu',how:'Earning epdi work aagum'},
 ta:{store:'கடை',favorites:'பிடித்தவை',create:'உருவாக்கு',earn:'சம்பாதி',pricing:'விலை',heroK:'நேரடி சந்தை · படைப்பாளருக்கு 70%',heroH:'AI agent உருவாக்குங்கள்.<br><span class="grad">உலகிலிருந்து சம்பாதியுங்கள்.</span>',heroP:'யாரும் AI agent வெளியிடலாம். உலகில் யார் பயன்படுத்தினாலும் உங்களுக்கு 70% கிடைக்கும். எல்லா மொழிகளும், ஒவ்வொரு நாட்டிற்கும் நியாயமான விலை.',ctaCreate:'என் agent உருவாக்கு',ctaBrowse:'Agents பார்',searchPh:'Agent, creator தேடுங்கள்…',trending:'பிரபல agents',trendingSub:'இந்த வாரம் உலகம் முழுவதும்',perUse:'/ பயன்பாடு',free:'இலவசம்',useAgent:'பயன்படுத்து',how:'சம்பாதிப்பது எப்படி'},
 hi:{store:'स्टोर',favorites:'पसंदीदा',create:'बनाएँ',earn:'कमाएँ',pricing:'कीमत',heroK:'लाइव मार्केटप्लेस · क्रिएटर को 70%',heroH:'AI agent बनाएँ।<br><span class="grad">दुनिया से कमाएँ।</span>',heroP:'कोई भी AI agent प्रकाशित कर सकता है और हर उपयोग पर 70% कमा सकता है। हर भाषा, हर देश के लिए सही कीमत।',ctaCreate:'मेरा agent बनाएँ',ctaBrowse:'Agents देखें',searchPh:'Agent खोजें…',trending:'ट्रेंडिंग agents',trendingSub:'इस हफ्ते दुनिया भर में',perUse:'/ उपयोग',free:'मुफ़्त',useAgent:'उपयोग करें',how:'कमाई कैसे होती है'},
 es:{store:'Tienda',favorites:'Favoritos',create:'Crear',earn:'Ganar',pricing:'Precios',heroK:'Mercado en vivo · 70% para creadores',heroH:'Crea un agente de IA.<br><span class="grad">Gana desde el mundo.</span>',heroP:'Cualquiera puede publicar un agente de IA y ganar el 70% cada vez que alguien lo usa. Todos los idiomas, precio justo en cada país.',ctaCreate:'Crear mi agente',ctaBrowse:'Ver agentes',searchPh:'Buscar agentes…',trending:'Agentes en tendencia',trendingSub:'Los más usados esta semana',perUse:'/ uso',free:'GRATIS',useAgent:'Usar agente',how:'Cómo se gana'},
 ar:{store:'المتجر',favorites:'المفضلة',create:'إنشاء',earn:'اكسب',pricing:'الأسعار',heroK:'سوق مباشر · 70% للمبدعين',heroH:'أنشئ وكيل ذكاء اصطناعي.<br><span class="grad">واكسب من العالم.</span>',heroP:'يمكن لأي شخص نشر وكيل ذكاء اصطناعي وكسب 70% في كل مرة يستخدمه فيها أي شخص. كل اللغات، وسعر عادل في كل دولة.',ctaCreate:'أنشئ وكيلي',ctaBrowse:'تصفح الوكلاء',searchPh:'ابحث عن وكيل…',trending:'الوكلاء الرائجون',trendingSub:'الأكثر استخدامًا هذا الأسبوع',perUse:'/ استخدام',free:'مجاني',useAgent:'استخدم الوكيل',how:'كيف تكسب'},
 fr:{store:'Boutique',favorites:'Favoris',create:'Créer',earn:'Gagner',pricing:'Tarifs',heroK:'Marché en direct · 70% aux créateurs',heroH:'Créez un agent IA.<br><span class="grad">Gagnez depuis le monde entier.</span>',heroP:'Tout le monde peut publier un agent IA et gagner 70% à chaque utilisation. Toutes les langues, un prix juste dans chaque pays.',ctaCreate:'Créer mon agent',ctaBrowse:'Voir les agents',searchPh:'Rechercher un agent…',trending:'Agents tendance',trendingSub:'Les plus utilisés cette semaine',perUse:'/ usage',free:'GRATUIT',useAgent:'Utiliser',how:'Comment gagner'},
 pt:{store:'Loja',favorites:'Favoritos',create:'Criar',earn:'Ganhar',pricing:'Preços',heroK:'Mercado ao vivo · 70% para criadores',heroH:'Crie um agente de IA.<br><span class="grad">Ganhe do mundo todo.</span>',heroP:'Qualquer pessoa pode publicar um agente de IA e ganhar 70% a cada uso. Todos os idiomas, preço justo em cada país.',ctaCreate:'Criar meu agente',ctaBrowse:'Ver agentes',searchPh:'Buscar agentes…',trending:'Agentes em alta',trendingSub:'Mais usados esta semana',perUse:'/ uso',free:'GRÁTIS',useAgent:'Usar agente',how:'Como ganhar'}
};
const t = k => (I18N[state.lang] && I18N[state.lang][k]) || I18N.en[k] || k;

/* ---------- state ---------- */
const LS_KEY = 'agent-bazaar-v1';
let state = load();
function load(){
  try{
    const s = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
    if (s && s.v === 1) return s;
  }catch(e){}
  const navLang = (navigator.language || 'en').slice(0,2);
  return { v:1, view:'home', lang: I18N[navLang] ? navLang : 'en', country:'IN',
    credits:20, plan:'free', favorites:[], myAgents:[], purchases:[], earnings:[],
    reviews:{}, chats:{}, query:'', category:'All', creatorName:'' };
}
function save(){ try{ localStorage.setItem(LS_KEY, JSON.stringify(state)); }catch(e){} }
function allAgents(){ return [...state.myAgents, ...SEED]; }
function agentById(id){ return allAgents().find(a=>a.id===id); }
function withReviews(a){ const extra = state.reviews[a.id]||[]; return {...a, reviews:[...extra, ...(a.reviews||[])]}; }

/* ---------- helpers ---------- */
function toast(msg){
  const el = document.createElement('div'); el.className='toast'; el.textContent=msg;
  $('#toastRoot').appendChild(el); setTimeout(()=>el.remove(), 3400);
}
function starsHTML(r){ const f=Math.round(r); return `<span class="stars" aria-label="${r} stars">${'★'.repeat(f)}${'☆'.repeat(5-f)}</span>`; }
function priceHTML(a){
  if (!a.priceUSD) return `<span class="free-badge">${t('free')}</span>`;
  return `<span class="price">${C.fmt(a.priceUSD, state.country)} <small>${t('perUse')}</small></span>`;
}
function fmtNum(n){ return n>=1000 ? (n/1000).toFixed(n>=10000?0:1).replace(/\.0$/,'')+'k' : String(n); }

/* ---------- views ---------- */
function cardHTML(a){
  const fav = state.favorites.includes(a.id);
  const mine = state.myAgents.some(m=>m.id===a.id);
  return `<article class="card" data-open="${a.id}" role="button" tabindex="0" aria-label="${esc(a.name)}">
    <button class="fav-btn ${fav?'on':''}" data-fav="${a.id}" aria-label="Favorite ${esc(a.name)}">${fav?'♥':'♡'}</button>
    <div class="avatar" style="background:${a.grad}">${a.icon}</div>
    <h3>${esc(a.name)} ${mine?'<span class="badge live">YOURS</span>':''}</h3>
    <p class="tag">${esc(a.tagline)}</p>
    <div class="meta">${starsHTML(C.avgRating(withReviews(a)))}<span>${C.avgRating(withReviews(a))}</span><span>·</span><span>${fmtNum(a.uses)} uses</span></div>
    <div class="meta" style="margin-top:4px"><span>by ${esc(a.creator)}</span><span>${esc(a.country)}</span></div>
    <div class="price-row">${priceHTML(a)}<span class="badge">${esc(a.category)}</span></div>
  </article>`;
}

function viewHome(){
  const list = C.searchAgents(allAgents(), state.query, state.category)
    .sort((x,y)=>y.uses-x.uses);
  const totalUses = allAgents().reduce((s,a)=>s+a.uses,0);
  return `<div class="view">
    <section class="hero">
      <span class="kicker"><i></i>${t('heroK')}</span>
      <h1>${t('heroH')}</h1>
      <p>${t('heroP')}</p>
      <div class="hero-cta">
        <button class="btn btn-primary" data-nav="create">+ ${t('ctaCreate')}</button>
        <a class="btn btn-ghost" href="#store">${t('ctaBrowse')}</a>
      </div>
      <div class="stats">
        <div class="stat"><b>${allAgents().length}</b><span>Agents live</span></div>
        <div class="stat"><b>${fmtNum(totalUses)}</b><span>Total uses</span></div>
        <div class="stat"><b>70%</b><span>To creator</span></div>
        <div class="stat"><b>32</b><span>Languages</span></div>
      </div>
      <div class="searchbar">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input id="searchInput" type="search" placeholder="${t('searchPh')}" value="${esc(state.query)}" aria-label="Search agents">
      </div>
      <div class="chips" role="tablist" aria-label="Categories">
        ${C.CATEGORIES.map(cat=>`<button class="chip ${state.category===cat?'on':''}" data-cat="${cat}">${cat}</button>`).join('')}
      </div>
    </section>

    <section class="section" id="store">
      <div class="section-head"><h2>${t('trending')}</h2><p>${t('trendingSub')}</p></div>
      ${list.length ? `<div class="grid">${list.map(cardHTML).join('')}</div>`
        : `<div class="empty"><div class="big">🔍</div><h3>No agents found</h3><p>Try another word — or create this agent yourself and earn from it.</p><div class="mt"><button class="btn btn-primary" data-nav="create">+ ${t('ctaCreate')}</button></div></div>`}
    </section>

    <section class="section">
      <div class="section-head"><h2>${t('how')}</h2></div>
      <div class="how">
        <div class="how-card"><div class="num">1</div><h3>Create in minutes</h3><p>Name your agent, describe what it does, set your price. No coding. Your skill becomes an AI agent.</p></div>
        <div class="how-card"><div class="num">2</div><h3>The world uses it</h3><p>Users in any country, any language, pay per use or subscribe. Price auto-adjusts to their country.</p></div>
        <div class="how-card"><div class="num">3</div><h3>You earn 70%</h3><p>Every single use pays you again. Not one-time — repeat income while you sleep.</p></div>
      </div>
      <div class="split-bar" aria-label="70 percent creator, 30 percent platform">
        <div class="creator">Creator 70%</div><div class="platform">Bazaar 30%</div>
      </div>
      <p class="center" style="color:var(--faint);font-size:13px">Example: 100 uses/day at ${C.fmt(0.5,state.country)} ≈ <b style="color:var(--text)">${C.fmt(C.projectEarnings(0.5,100,1).creatorMonthly,state.country)}/month</b> to the creator.</p>
    </section>
    ${footerHTML()}
  </div>`;
}

function footerHTML(){
  return `<footer class="site">
    <b>Agent Bazaar</b> — AI agents by people, for the world.<br>
    Creators earn 70% on every use · Platform keeps 30% · Prices auto-adjust by country · All languages welcome.<br>
    <span class="badge demo">DEMO</span> Payments here are simulated — no real money moves yet. Your agents, favorites and credits are saved on this device.
  </footer>`;
}

function viewFavorites(){
  const favs = state.favorites.map(agentById).filter(Boolean);
  return `<div class="view"><section class="hero"><h1 style="font-size:clamp(28px,7vw,42px)">♥ ${t('favorites')}</h1>
    <p>Your saved agents, ready in one tap.</p></section>
    <section class="section">${favs.length?`<div class="grid">${favs.map(cardHTML).join('')}</div>`
      :`<div class="empty"><div class="big">♡</div><h3>No favorites yet</h3><p>Tap the heart on any agent to save it here.</p><div class="mt"><button class="btn btn-primary" data-nav="home">${t('ctaBrowse')}</button></div></div>`}
    </section>${footerHTML()}</div>`;
}

/* ---------- agent detail + reviews ---------- */
function openAgent(id){
  const a0 = agentById(id); if(!a0) return;
  const a = withReviews(a0);
  const cost = C.creditsFor(a.priceUSD, state.country);
  const fav = state.favorites.includes(a.id);
  openModal(`
    <div class="modal-head">
      <div class="avatar" style="background:${a.grad};margin:0">${a.icon}</div>
      <div class="grow"><h2>${esc(a.name)}</h2>
        <p class="sub">${esc(a.tagline)}</p>
        <div class="meta" style="display:flex;gap:6px;color:var(--faint);font-size:12.5px;margin-top:7px;flex-wrap:wrap">
          ${starsHTML(C.avgRating(a))}<span>${C.avgRating(a)} (${a.reviews.length})</span><span>·</span>
          <span>${fmtNum(a.uses)} uses</span><span>·</span><span>${esc(a.category)}</span>
        </div>
        <p class="sub" style="font-size:13px">by <b style="color:var(--text)">${esc(a.creator)}</b> · ${esc(a.country)}</p>
      </div>
      <button class="x-btn" data-close aria-label="Close">✕</button>
    </div>
    <p class="sub" style="margin-top:16px">${esc(a.desc)}</p>
    <div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:13px">${(a.tags||[]).map(x=>`<span class="badge">#${esc(x)}</span>`).join('')}</div>
    <div class="mt">
      <div class="kv"><span>Price in ${C.country(state.country).name}</span><b>${a.priceUSD?C.fmt(a.priceUSD,state.country)+' '+t('perUse'):'FREE'}</b></div>
      <div class="kv"><span>Credits per message</span><b>${a.priceUSD?cost+' ◉':'0 ◉'}</b></div>
      <div class="kv"><span>Creator earns</span><b>70% of every use</b></div>
      <div class="kv"><span>Your balance</span><b>${state.credits} ◉</b></div>
    </div>
    <div style="display:flex;gap:10px;margin-top:18px">
      <button class="btn btn-primary" style="flex:1" data-chat="${a.id}">💬 ${t('useAgent')}</button>
      <button class="btn btn-ghost" data-fav="${a.id}" aria-label="Favorite">${fav?'♥':'♡'}</button>
    </div>
    <h3 style="margin-top:24px;font-size:16px">Reviews</h3>
    <div>${a.reviews.map(r=>`<div class="review"><div class="who">${esc(r.who)} ${starsHTML(r.stars)}</div><p>${esc(r.text)}</p></div>`).join('')}</div>
    <div class="field"><label>Your rating</label>
      <div class="star-pick" id="starPick">${[1,2,3,4,5].map(n=>`<button data-star="${n}" aria-label="${n} stars">★</button>`).join('')}</div>
    </div>
    <div class="field"><label>Your review</label>
      <textarea id="reviewText" rows="2" placeholder="How was this agent? Any language is fine."></textarea>
    </div>
    <button class="btn btn-ghost btn-block mt" id="submitReview">Post review</button>
  `);
  let picked = 5;
  const paint = ()=>document.querySelectorAll('#starPick button').forEach(b=>b.classList.toggle('on', +b.dataset.star<=picked));
  paint();
  document.querySelectorAll('#starPick button').forEach(b=>b.onclick=()=>{picked=+b.dataset.star;paint();});
  $('#submitReview').onclick = ()=>{
    const text = $('#reviewText').value.trim();
    if(!text){ toast('Write a few words first'); return; }
    (state.reviews[a.id] = state.reviews[a.id]||[]).unshift({who:'You',stars:picked,text});
    save(); toast('Review posted ⭐'); openAgent(a.id);
  };
}

/* ---------- chat (simulated agent brain, language-aware) ---------- */
const LANG_NAME = {en:'English',tanglish:'Tanglish',ta:'தமிழ்',hi:'हिन्दी',bn:'বাংলা',te:'తెలుగు',kn:'ಕನ್ನಡ',ml:'മലയാളം',ar:'العربية',zh:'中文',ja:'日本語',ko:'한국어',ru:'Русский',es:'Español',fr:'Français',pt:'Português',de:'Deutsch',sw:'Kiswahili',id:'Bahasa Indonesia'};

function agentReply(a, userText, lang){
  const q = userText.toLowerCase();
  const tg = lang==='tanglish' || lang==='ta';
  const R = {
    resume: tg ? `Super da! Resume ready pandren.\n\n**Structure:**\n1. Name + target role headline\n2. Skills (job-ku match aagura keywords)\n3. Experience — numbers-oda achievements\n4. Education + projects\n\nUn experience illa old resume paste pannu, naan ATS-ready-aa rewrite panni tharen. Endha job-ku apply pandra-nu sollu, adhukku etha maadhiri keywords add panniduven.`
      : `Let's build your resume.\n\n**Structure I'll use:**\n1. Name + target-role headline\n2. Skills with ATS keywords for your role\n3. Experience as achievements with numbers\n4. Education + projects\n\nPaste your experience or old resume, and tell me the job you're targeting — I'll rewrite it ATS-ready.`,
    interview: tg ? `Va da, mock interview start pannalam! Naan oru question keppen, nee answer pannu, naan score + improvement solluven.\n\n**Question 1:** "Tell me about yourself."\n\n60 seconds-la sollu — past, present, future. Ready-aa?`
      : `Let's start your mock interview. I'll ask one question at a time, score your answer, and show how to improve it.\n\n**Question 1:** "Tell me about yourself."\n\nKeep it to 60 seconds: past → present → future. Go ahead.`,
    shop: tg ? `Bill ready da 🧾\n\nItems paste pannu illa voice-la sollu — naan total, balance, udhaar ellame calculate panniduven.\n\nExample: "2 kg rice 120, 1 litre oil 145, Ramesh udhaar-la add pannu"\n\nInnaiku sales summary venum-na "summary" nu sollu.`
      : `Ready to bill 🧾\n\nType or speak the order — I'll calculate the total, change and udhaar automatically.\n\nExample: "2 kg rice 120, 1 litre oil 145, add to Ramesh udhaar"\n\nSay "summary" for today's sales report.`,
    tutor: tg ? `Va da, step-by-step solli tharen.\n\nProblem-a paste pannu. Naan answer mattum thara maatten — epdi solve pannanum-nu puriya vechu, apram oru practice question-um tharuven.\n\nExample: "3x + 7 = 22" illa "percentage epdi calculate pandradhu?"`
      : `Let's learn it step by step.\n\nPaste your problem. I won't just give the answer — I'll explain the method, then give you a practice question.\n\nExample: "3x + 7 = 22" or "How do percentages work?"`,
    reel: tg ? `Reel script ready pandren da 🎬\n\nTopic sollu, naan tharen:\n• 2-second hook\n• 30-second script (timing-oda)\n• Screen text\n• Caption + hashtags\n\nExample: "AI jobs pathi Tanglish reel" illa "en cooking page-ku hook ideas"`
      : `Give me a topic and I'll write your hook, 30-second script with timing, on-screen text, caption and hashtags.`,
    language: `Great, let's practice! I'll correct you gently and teach the phrase you actually need.\n\nTry this: tell me about your day in 2–3 English sentences. Don't worry about mistakes — that's my job to fix.`,
    money: tg ? `Money plan ready pandren da 💰\n\nUn monthly income + main expenses sollu. Naan budget, emergency fund target, savings plan ellame simple-aa ready panniduven.\n\nExample: "Salary 25,000. Rent 6,000. Bike-ku 6 months-la save pannanum."`
      : `Tell me your monthly income and main expenses. I'll build a simple budget, emergency-fund target and savings plan.`,
    poster: tg ? `Poster copy ready da 🎨\n\nShop name + offer sollu. Naan poster text, WhatsApp message, caption — moonume ready panni tharen.\n\nExample: "Mobile shop, Diwali 20% offer"`
      : `Tell me your shop name and offer. I'll write poster copy, a WhatsApp message and a caption.`,
    exam: tg ? `Study plan ready pandren da 📚\n\nSubjects, exam date, daily evlo hours padikkalam-nu sollu. Revision timetable + daily targets ready panniduven.`
      : `Tell me your subjects, exam date and daily study hours. I'll build a revision timetable with daily targets.`,
    sales: tg ? `Customer reply ready pandren da 💬\n\nCustomer message-a paste pannu. Friendly, short, closing — 3 options tharen. Discount kettaalum price protect panni reply pannalam.`
      : `Paste the customer message. I'll give friendly, short and closing reply options.`,
    chef: tg ? `Samaikalam va da 🍲\n\nFridge-la enna irukku, evlo time irukku-nu sollu. Exact quantity-oda recipe tharen.\n\nExample: "Egg, tomato, onion irukku. 15 minutes dhaan."`
      : `Tell me what's in your fridge and how much time you have. I'll give a recipe with exact quantities.`,
    story: tg ? `Kadhai sollren da 🌙\n\nKuzhandhai peru, vayasu, pidicha animal sollu. Avane hero-va vechu oru azhagana kadhai ready panniduven.`
      : `Tell me the child's name, age and favourite animal. I'll create a gentle original story with them as the hero.`,
    custom: tg ? `Vanakkam da! Naan **${a.name}**. ${a.tagline}\n\nUnakku enna help venum-nu sollu, naan seiyren.`
      : `Hello! I'm **${a.name}**. ${a.tagline}\n\nTell me what you need and I'll get it done.`
  };
  if (!R[a.kind]) a = {...a, kind:'custom'};
  let reply = R[a.kind] || R.custom;
  // simple math solver for tutor
  const math = q.match(/(-?\d+(?:\.\d+)?)\s*([+\-*/x×])\s*(-?\d+(?:\.\d+)?)/);
  if (a.kind==='tutor' && math){
    const x=parseFloat(math[1]), y=parseFloat(math[3]); let ans;
    if(math[2]==='+')ans=x+y; else if(math[2]==='-')ans=x-y;
    else if(math[2]==='/')ans=y===0?'undefined (divide by zero)':x/y; else ans=x*y;
    reply = `${x} ${math[2]} ${y} = **${ans}**\n\n${tg?'Puriyudha da? Ippo nee try pannu:':'Got it? Now you try:'} ${Math.abs(x)+3} ${math[2]} ${Math.abs(y)+2} = ?`;
  }
  if (/summary|sales/.test(q) && a.kind==='shop')
    reply = tg ? `Innaiku summary da 📊\n\n• Total sales: ₹4,850\n• Bills: 37\n• Udhaar collected: ₹1,200\n• Top item: Rice (18 kg)\n• Stock alert: Oil — 4 litre dhaan irukku, order pannu!\n\n(demo data)` : `Today's summary 📊\n\n• Total sales: ₹4,850\n• Bills: 37\n• Udhaar collected: ₹1,200\n• Top item: Rice (18 kg)\n• Stock alert: Oil — only 4 litres left\n\n(demo data)`;
  return reply;
}

function openChat(id){
  const a = agentById(id); if(!a) return;
  const cost = C.creditsFor(a.priceUSD, state.country);
  state.chats[id] = state.chats[id] || [];
  openModal(`
    <div class="chat-wrap">
      <div class="chat-head">
        <div class="avatar sm" style="background:${a.grad}">${a.icon}</div>
        <div style="flex:1;min-width:0"><b>${esc(a.name)}</b>
          <div style="color:var(--faint);font-size:12.5px">by ${esc(a.creator)} · ${a.priceUSD?cost+' ◉ / message':'FREE'} · any language</div></div>
        <button class="x-btn" data-close aria-label="Close chat">✕</button>
      </div>
      <div class="chat-log" id="chatLog"></div>
      <div class="quick-row">${(a.prompts||[]).map(p=>`<button class="chip" data-quick="${esc(p)}">${esc(p)}</button>`).join('')}</div>
      <div class="chat-input">
        <textarea id="chatText" rows="1" placeholder="Type in any language… Tanglish-um okay da" aria-label="Message"></textarea>
        <button class="send-btn" id="chatSend" aria-label="Send">➤</button>
      </div>
      <div class="cost-line" id="costLine"></div>
    </div>`);
  const log = $('#chatLog');
  const paintCost = ()=>{ $('#costLine').textContent = a.priceUSD
    ? `Balance ${state.credits} ◉ · each message ${cost} ◉ · creator earns 70%`
    : `Free agent · balance ${state.credits} ◉`; };
  const addMsg = (who, text, lang)=>{
    const d=document.createElement('div'); d.className='msg '+who;
    d.innerHTML = esc(text).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>') +
      (lang?`<span class="lang-tag">${esc(LANG_NAME[lang]||lang)} detected</span>`:'');
    log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
  };
  if (!state.chats[id].length){
    const greetLang = state.lang==='tanglish'||state.lang==='ta' ? 'tanglish' : 'en';
    addMsg('agent', agentReply(a,'hello',greetLang));
  } else state.chats[id].forEach(m=>addMsg(m.who,m.text,m.lang));
  paintCost();

  const send = (preset)=>{
    const ta = $('#chatText');
    const text = (preset ?? ta.value).trim(); if(!text) return;
    if (a.priceUSD && state.credits < cost){
      toast('Credits mudinjudhu da — top up pannu ◉'); closeModal(); nav('pricing'); return;
    }
    ta.value='';
    const lang = C.detectLanguage(text);
    addMsg('user', text, lang);
    state.chats[id].push({who:'user',text,lang});
    if (a.priceUSD){
      state.credits -= cost;
      const usd = C.localPrice(a.priceUSD, state.country).usd;
      state.purchases.push({agentId:a.id, usd, at:Date.now()});
      if (state.myAgents.some(m=>m.id===a.id))
        state.earnings.push({agentId:a.id, usd:C.split(usd).creator, at:Date.now()});
      syncWallet(); paintCost();
    }
    const typing = addMsg('agent',''); typing.innerHTML='<span class="typing"><i></i><i></i><i></i></span>';
    setTimeout(()=>{
      const reply = agentReply(a, text, lang);
      typing.innerHTML = esc(reply).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
      log.scrollTop = log.scrollHeight;
      state.chats[id].push({who:'agent',text:reply});
      save();
    }, 750);
    save();
  };
  $('#chatSend').onclick = ()=>send();
  $('#chatText').addEventListener('keydown', e=>{ if(e.key==='Enter' && !e.shiftKey){ e.preventDefault(); send(); }});
  document.querySelectorAll('[data-quick]').forEach(b=>b.onclick=()=>send(b.dataset.quick));
  setTimeout(()=>$('#chatText')?.focus(), 60);
}

/* ---------- create / publish ---------- */
const ICONS = ['🤖','📄','🎓','🧾','🎬','💰','🎨','🍲','💬','🏋️','✈️','🏠','⚖️','🩺','🌱','🎵'];
const GRADS = ['linear-gradient(135deg,#f59e0b,#ec4899)','linear-gradient(135deg,#8b5cf6,#2563eb)','linear-gradient(135deg,#059669,#2dd4bf)','linear-gradient(135deg,#dc2626,#f59e0b)','linear-gradient(135deg,#0ea5e9,#6366f1)','linear-gradient(135deg,#db2777,#9333ea)'];
function viewCreate(){
  return `<div class="view">
    <section class="hero"><span class="kicker"><i></i>Creator studio</span>
      <h1 style="font-size:clamp(30px,7.6vw,46px)">Your skill.<br><span class="grad">Your AI agent. Your income.</span></h1>
      <p>Publish in minutes, no coding. Every use anywhere on Earth pays you <b style="color:var(--text)">70%</b> — again and again.</p>
    </section>
    <div class="panel">
      <h3>Publish a new agent</h3>
      <div class="two-col">
        <div class="field"><label>Your name (creator)</label>
          <input id="fCreator" placeholder="e.g. Rishi J." value="${esc(state.creatorName)}"></div>
        <div class="field"><label>Agent name</label>
          <input id="fName" placeholder="e.g. Resume Pro, Kadai Bill AI"></div>
      </div>
      <div class="field"><label>One-line promise</label>
        <input id="fTag" placeholder="What result does the user get?"></div>
      <div class="field"><label>Description</label>
        <textarea id="fDesc" rows="3" placeholder="Who is it for? What does it do? Which languages?"></textarea></div>
      <div class="two-col">
        <div class="field"><label>Category</label>
          <select id="fCat">${C.CATEGORIES.slice(1).map(c=>`<option>${c}</option>`).join('')}</select></div>
        <div class="field"><label>Icon</label>
          <select id="fIcon">${ICONS.map(i=>`<option>${i}</option>`).join('')}</select></div>
      </div>
      <div class="field"><label>Price per use (global base, USD) — <span id="priceEcho"></span></label>
        <input type="range" id="fPrice" min="0" max="2" step="0.05" value="0.5">
        <div class="hint" id="priceHint"></div>
      </div>
      <div class="field"><label>Example prompts (comma separated)</label>
        <input id="fPrompts" placeholder="Help me with…, Enakku … ready pannu"></div>
      <div class="note">💡 Price auto-adjusts by country: a $0.50 agent costs ${C.fmt(0.5,'IN')} in India, ${C.fmt(0.5,'US')} in the USA, ${C.fmt(0.5,'NG')} in Nigeria. You always earn 70% of what is charged.</div>
      <button class="btn btn-primary btn-block mt" id="publishBtn">🚀 Publish agent — free</button>
    </div>
    ${state.myAgents.length?`<section class="section"><div class="section-head"><h2>Your agents</h2><p>${state.myAgents.length} live</p></div>
      <div class="grid">${state.myAgents.map(cardHTML).join('')}</div></section>`:''}
    ${footerHTML()}
  </div>`;
}
function bindCreate(){
  const price = $('#fPrice'); if(!price) return;
  const echo = ()=>{
    const p = parseFloat(price.value);
    $('#priceEcho').textContent = p===0 ? 'FREE' : `$${p.toFixed(2)}`;
    const proj = C.projectEarnings(p, 50);
    $('#priceHint').innerHTML = p===0
      ? 'Free agents grow fast — add a paid agent later.'
      : `User pays ${C.fmt(p,state.country)} in ${C.country(state.country).name}. At 50 uses/day worldwide you earn ≈ <b style="color:var(--text)">$${proj.creatorMonthly}/month</b> (70%).`;
  };
  price.oninput = echo; echo();
  $('#publishBtn').onclick = ()=>{
    const name = $('#fName').value.trim(), tag = $('#fTag').value.trim();
    if(!name || !tag){ toast('Agent name + one-line promise venum da'); return; }
    const creator = $('#fCreator').value.trim() || 'You';
    state.creatorName = creator;
    const a = {
      id:'my-'+Date.now().toString(36), icon:$('#fIcon').value,
      grad:GRADS[state.myAgents.length % GRADS.length], name,
      category:$('#fCat').value, creator, country:C.country(state.country).flag+' '+C.country(state.country).name,
      priceUSD:parseFloat(price.value), uses:0, rating:5, reviews:[], kind:'custom',
      tagline:tag, desc:$('#fDesc').value.trim()||tag,
      tags:[name.toLowerCase()], prompts:$('#fPrompts').value.split(',').map(s=>s.trim()).filter(Boolean).slice(0,3)
    };
    if(!a.prompts.length) a.prompts=['Hello, enna help panna mudiyum?','What can you do for me?'];
    state.myAgents.unshift(a); save();
    toast('🎉 Agent live da! World ippo use pannalam.');
    nav('home'); setTimeout(()=>openAgent(a.id), 80);
  };
}

/* ---------- creator dashboard ---------- */
function viewDashboard(){
  const earned = state.earnings.reduce((s,e)=>s+e.usd,0);
  const myUses = state.myAgents.reduce((s,a)=>s+a.uses,0) + state.purchases.filter(p=>state.myAgents.some(m=>m.id===p.agentId)).length;
  const week = [42,58,51,73,66,91,84];
  const max = Math.max(...week);
  return `<div class="view">
    <section class="hero"><span class="kicker"><i></i>Creator dashboard</span>
      <h1 style="font-size:clamp(30px,7.6vw,46px)">Earn <span class="grad">70%</span>,<br>every single use.</h1>
      <p>Not one-time payment. Ovvoru use-kum money varum — while you sleep, while you work, world full irundhu.</p>
    </section>
    <div class="dash-grid">
      <div class="dash-card"><span>Earned (demo)</span><b>$${earned.toFixed(2)}</b><small>${C.fmt(earned/ (C.country(state.country).tier||1), state.country)} approx local</small></div>
      <div class="dash-card"><span>Your agents</span><b>${state.myAgents.length}</b><small>${state.myAgents.length?'live in store':'publish your first'}</small></div>
      <div class="dash-card"><span>Uses</span><b>${fmtNum(myUses)}</b><small>worldwide</small></div>
      <div class="dash-card"><span>Your share</span><b>70%</b><small>platform 30%</small></div>
    </div>
    <div class="panel"><h3>How a sale splits</h3>
      <div class="split-bar"><div class="creator">You 70%</div><div class="platform">Bazaar 30%</div></div>
      <p>User pays ${C.fmt(0.5,state.country)} in ${C.country(state.country).name} → you get 70%, Bazaar keeps 30% for servers, payments and bringing users. Payout to your bank/UPI after real payments launch.</p>
    </div>
    <div class="panel"><h3>Earnings simulator</h3>
      <div class="two-col">
        <div class="field"><label>Price per use: <span id="simPriceEcho"></span></label>
          <input type="range" id="simPrice" min="0.1" max="2" step="0.05" value="0.5"></div>
        <div class="field"><label>Uses per day: <span id="simUsesEcho"></span></label>
          <input type="range" id="simUses" min="5" max="1000" step="5" value="100"></div>
      </div>
      <div id="simOut" class="mt"></div>
    </div>
    <div class="panel"><h3>This week (demo chart)</h3>
      <div class="bars">${week.map(v=>`<i style="height:${Math.round(v/max*100)}%"></i>`).join('')}</div>
      <div class="bar-labels">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<span>${d}</span>`).join('')}</div>
    </div>
    ${state.myAgents.length?`<section class="section"><div class="section-head"><h2>Your agents</h2></div>
      <div class="panel" style="margin-top:0">${state.myAgents.map(a=>`
        <div class="list-row"><div class="avatar sm" style="background:${a.grad}">${a.icon}</div>
          <div class="grow"><b>${esc(a.name)}</b><small>${a.priceUSD?C.fmt(a.priceUSD,state.country)+' / use':'FREE'} · ${a.category}</small></div>
          <button class="btn btn-ghost btn-small" data-open="${a.id}">Open</button></div>`).join('')}</div></section>`
      :`<div class="empty"><div class="big">🚀</div><h3>No agent yet da</h3><p>Your first agent is your first income stream.</p>
        <div class="mt"><button class="btn btn-primary" data-nav="create">+ ${t('ctaCreate')}</button></div></div>`}
    ${footerHTML()}
  </div>`;
}
function bindDashboard(){
  const p=$('#simPrice'), u=$('#simUses'); if(!p) return;
  const out=()=>{
    const price=parseFloat(p.value), uses=parseInt(u.value);
    $('#simPriceEcho').textContent='$'+price.toFixed(2);
    $('#simUsesEcho').textContent=uses;
    const proj=C.projectEarnings(price,uses);
    $('#simOut').innerHTML=`<div class="kv"><span>Gross / month</span><b>$${proj.grossMonthly.toLocaleString()}</b></div>
      <div class="kv"><span>You earn (70%)</span><b style="color:var(--green)">$${proj.creatorMonthly.toLocaleString()} / month</b></div>
      <div class="kv"><span>Bazaar (30%)</span><b>$${proj.platformMonthly.toLocaleString()} / month</b></div>
      <p class="hint" style="color:var(--faint);font-size:12.5px;margin-top:8px">Estimate with average country pricing. Real income depends on uses — no guarantee.</p>`;
  };
  p.oninput=out; u.oninput=out; out();
}

/* ---------- pricing + demo checkout ---------- */
function viewPricing(){
  const c = C.country(state.country);
  return `<div class="view">
    <section class="hero"><span class="kicker"><i></i>${c.flag} ${c.name} pricing</span>
      <h1 style="font-size:clamp(30px,7.6vw,46px)">Fair price,<br><span class="grad">every country.</span></h1>
      <p>Pay per use with credits, or subscribe monthly. Prices auto-adjust to ${c.name} — same agent, local price.</p>
      <p class="mt"><span class="badge demo">DEMO PAYMENT</span> <span style="color:var(--muted);font-size:13.5px">No real money moves in this demo. Balance: <b style="color:var(--text)">${state.credits} ◉</b> · Plan: <b style="color:var(--text)">${C.plan(state.plan).name}</b></span></p>
    </section>
    <div class="plans">
      ${C.PLANS.map(p=>`<div class="plan ${p.id==='plus'?'hot':''}">
        ${state.plan===p.id?'<span class="badge live current-tag">CURRENT</span>':''}
        <div class="plan-name">${p.name}</div>
        <div class="plan-price">${p.priceUSD?C.fmt(p.priceUSD,state.country):C.fmt(0,state.country)}<small> / month</small></div>
        <div style="color:var(--muted);font-size:13.5px">${p.credits.toLocaleString()} credits monthly</div>
        <ul>${p.perks.map(x=>`<li>${x}</li>`).join('')}</ul>
        <button class="btn ${p.id==='plus'?'btn-primary':'btn-ghost'} btn-block" data-plan="${p.id}" ${state.plan===p.id?'disabled':''}>
          ${state.plan===p.id?'Current plan':(p.priceUSD?'Subscribe — demo':'Switch to Free')}</button>
      </div>`).join('')}
    </div>
    <div class="panel"><h3>Top up credits (demo)</h3>
      <p>1 credit = $0.01 of agent usage. A typical agent message costs 10–30 credits in India, more in high-income countries.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">
        ${[100,500,1000].map(n=>`<button class="btn btn-ghost" data-topup="${n}">+${n} ◉ · ${C.fmt(n/100,state.country)}</button>`).join('')}
      </div>
    </div>
    <div class="panel"><h3>Country price table</h3>
      <p>Same $0.50 agent, local price everywhere. Creators earn 70% of the charged amount.</p>
      <div style="overflow-x:auto"><table class="tier"><thead><tr><th>Country</th><th>Currency</th><th>$0.50 agent</th><th>Plus plan</th></tr></thead>
      <tbody>${C.COUNTRIES.map(x=>`<tr${x.code===state.country?' style="color:var(--amber);font-weight:800"':''}>
        <td>${x.flag} ${x.name}</td><td>${x.currency}</td><td>${C.fmt(0.5,x.code)}</td><td>${C.fmt(4.99,x.code)}/mo</td></tr>`).join('')}
      </tbody></table></div>
    </div>
    ${footerHTML()}
  </div>`;
}

function openCheckout(title, amountUSD, onDone){
  const local = C.fmt(amountUSD, state.country);
  const sp = C.split(C.localPrice(amountUSD, state.country).usd);
  openModal(`
    <div class="modal-head"><div class="grow"><h2>${esc(title)}</h2>
      <p class="sub"><span class="badge demo">DEMO CHECKOUT</span> Simulated payment — no card, no real money.</p></div>
      <button class="x-btn" data-close aria-label="Close">✕</button></div>
    <div class="mt">
      <div class="kv"><span>Total (${C.country(state.country).name})</span><b>${local}</b></div>
      <div class="kv"><span>Creator share (70%)</span><b>$${sp.creator.toFixed(2)}</b></div>
      <div class="kv"><span>Bazaar share (30%)</span><b>$${sp.platform.toFixed(2)}</b></div>
      <div class="kv"><span>Method</span><b>UPI / Card / Wallet (demo)</b></div>
    </div>
    <button class="btn btn-primary btn-block mt" id="payBtn">Pay ${local} — demo</button>
    <p class="center" style="color:var(--faint);font-size:12.5px;margin-top:12px">Real payments launch with a payment gateway + creator payouts. This demo only updates your local balance.</p>
  `);
  $('#payBtn').onclick = ()=>{
    const b=$('#payBtn'); b.disabled=true; b.textContent='Processing…';
    setTimeout(()=>{ closeModal(); onDone(); }, 800);
  };
}

/* ---------- modal + router ---------- */
function openModal(html){
  $('#modalRoot').innerHTML = `<div class="modal-back" id="modalBack"><div class="modal" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div></div>`;
  document.body.style.overflow='hidden';
  $('#modalBack').addEventListener('click', e=>{ if(e.target.id==='modalBack') closeModal(); });
  document.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeModal);
  bindDynamic($('#modalRoot'));
}
function closeModal(){ $('#modalRoot').innerHTML=''; document.body.style.overflow=''; }
document.addEventListener('keydown', e=>{ if(e.key==='Escape') closeModal(); });

function syncWallet(){ $('#walletCredits').textContent = state.credits; }
function applyI18n(){
  document.querySelectorAll('[data-i18n]').forEach(el=>{ el.textContent = t(el.dataset.i18n); });
  document.documentElement.lang = state.lang==='tanglish' ? 'ta' : state.lang;
  document.documentElement.dir = state.lang==='ar' || state.lang==='ur' ? 'rtl' : 'ltr';
}
function nav(view){
  state.view = view; save(); render();
  window.scrollTo({top:0, behavior:'smooth'});
}
function render(){
  const app = $('#app');
  app.innerHTML = state.view==='favorites' ? viewFavorites()
    : state.view==='create' ? viewCreate()
    : state.view==='dashboard' ? viewDashboard()
    : state.view==='pricing' ? viewPricing()
    : viewHome();
  document.querySelectorAll('.bn-item').forEach(b=>b.classList.toggle('on', b.dataset.nav===state.view));
  applyI18n(); syncWallet(); bindDynamic(app);
  if(state.view==='create') bindCreate();
  if(state.view==='dashboard') bindDashboard();
  const si = $('#searchInput');
  if(si) si.addEventListener('input', ()=>{
    state.query = si.value; save();
    const pos = si.selectionStart;
    render();
    const n = $('#searchInput'); n.focus(); n.setSelectionRange(pos,pos);
  });
}

function bindDynamic(root){
  root.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{ closeModal(); nav(b.dataset.nav); });
  root.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{ state.category=b.dataset.cat; save(); render(); });
  root.querySelectorAll('[data-fav]').forEach(b=>b.onclick=e=>{
    e.stopPropagation();
    const id=b.dataset.fav, i=state.favorites.indexOf(id);
    if(i>=0){ state.favorites.splice(i,1); toast('Removed from favorites'); }
    else { state.favorites.push(id); toast('♥ Saved to favorites'); }
    save(); render();
    if($('#modalRoot').innerHTML) openAgent(id);
  });
  root.querySelectorAll('[data-open]').forEach(el=>{
    el.onclick=e=>{ if(e.target.closest('[data-fav]')) return; openAgent(el.dataset.open); };
    el.onkeydown=e=>{ if(e.key==='Enter') openAgent(el.dataset.open); };
  });
  root.querySelectorAll('[data-chat]').forEach(b=>b.onclick=()=>openChat(b.dataset.chat));
  root.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>{
    const p=C.plan(b.dataset.plan);
    if(!p.priceUSD){ state.plan='free'; save(); toast('Free plan active'); render(); return; }
    openCheckout(p.name+' plan — monthly', p.priceUSD, ()=>{
      state.plan=p.id; state.credits+=p.credits; save(); syncWallet();
      toast(`🎉 ${p.name} active (demo) · +${p.credits} ◉`); render();
    });
  });
  root.querySelectorAll('[data-topup]').forEach(b=>b.onclick=()=>{
    const n=parseInt(b.dataset.topup);
    openCheckout(n+' credits top-up', n/100, ()=>{
      state.credits+=n; save(); syncWallet(); toast(`+${n} ◉ added (demo)`); render();
    });
  });
}

/* ---------- init ---------- */
(function init(){
  const langSel = $('#langSelect'), countrySel = $('#countrySelect');
  langSel.innerHTML = C.LANGUAGES.map(([code,name])=>`<option value="${code}">${name}</option>`).join('');
  langSel.value = C.LANGUAGES.some(([c])=>c===state.lang) ? state.lang : 'en';
  langSel.onchange = ()=>{
    if(langSel.value==='auto'){
      const navLang=(navigator.language||'en').slice(0,2);
      state.lang = I18N[navLang] ? navLang : 'en';
      toast('🌐 Auto-detect: '+(LANG_NAME[state.lang]||state.lang));
    } else state.lang = langSel.value;
    save(); render();
  };
  countrySel.innerHTML = C.COUNTRIES.map(c=>`<option value="${c.code}">${c.name} · ${c.currency}</option>`).join('');
  countrySel.value = state.country;
  $('#countryFlag').textContent = C.country(state.country).flag;
  countrySel.onchange = ()=>{
    state.country = countrySel.value;
    $('#countryFlag').textContent = C.country(state.country).flag;
    save(); render();
    toast(`${C.country(state.country).flag} Prices now in ${C.country(state.country).currency}`);
  };
  document.querySelectorAll('.topbar [data-nav], .bottomnav [data-nav]').forEach(b=>b.onclick=()=>nav(b.dataset.nav));
  $('#walletChip').onclick=()=>nav('pricing');
  render();
  if('serviceWorker' in navigator && location.protocol.startsWith('http')){
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  }
})();
