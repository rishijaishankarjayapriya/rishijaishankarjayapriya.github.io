'use strict';
/* Agent Bazaar — global AI agent marketplace (zero-cost PWA demo with real local logic) */
const C = window.ABCore;
const $ = (s, r=document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

/* ---------- seed agents: platform-owned originals by Agent Bazaar ---------- */
const SEED = [
 {id:'resume-pro',icon:'📄',grad:'linear-gradient(135deg,#f59e0b,#ef4444)',name:'Resume Pro',category:'Jobs',creator:'Agent Bazaar',country:'🇮🇳 India',priceUSD:0.49,uses:48210,tags:['resume','cv','ats','job'],tagline:'ATS-ready resume from your experience — in your language, in 2 minutes.',desc:'Paste your experience or old resume. Resume Pro rewrites it with strong action verbs, ATS keywords for your target role, and a clean one-page structure. Works for freshers and experienced professionals.',prompts:['Make my resume for a Python developer job','I am a fresher, B.Com graduate. Help me','Enakku resume ready pannu da, sales job-ku'],kind:'resume'},
 {id:'interview-coach',icon:'🎤',grad:'linear-gradient(135deg,#8b5cf6,#ec4899)',name:'Interview Coach',category:'Jobs',creator:'Agent Bazaar',country:'🇺🇸 USA',priceUSD:0.79,uses:31980,tags:['interview','mock','hr'],tagline:'Mock interviews with real questions, instant feedback, zero judgement.',desc:'Tell it your role. It asks real interview questions one by one, scores your answers, and shows exactly how to improve each one.',prompts:['Mock interview for data analyst','HR questions practice pannalam','Ask me tough questions'],kind:'interview'},
 {id:'kadai-bill',icon:'🧾',grad:'linear-gradient(135deg,#059669,#2dd4bf)',name:'Kadai Bill AI',category:'Business',creator:'Agent Bazaar',country:'🇮🇳 India',priceUSD:0.29,uses:96400,tags:['shop','bill','udhaar','stock','tamil'],tagline:'Speak the order, the bill is ready. Credit, stock and daily sales — all handled.',desc:'Built for small shops. Speak or type the order in Tamil, Tanglish or English — bill, udhaar ledger, stock alerts and daily profit are handled automatically.',prompts:['2 kg rice, 1 litre oil, total sollu','Ramesh udhaar evlo irukku?','Today sales summary'],kind:'shop'},
 {id:'maths-tutor',icon:'∑',grad:'linear-gradient(135deg,#2563eb,#06b6d4)',name:'Maths Tutor',category:'Education',creator:'Agent Bazaar',country:'🇰🇪 Kenya',priceUSD:0.39,uses:73150,tags:['maths','school','homework','exam'],tagline:'Step-by-step maths help that teaches, not just answers.',desc:'From fractions to calculus. Maths Tutor explains every step in simple words, then gives you a practice question to lock it in.',prompts:['Solve 3x + 7 = 22 step by step','Explain percentages with a shop example','Class 10 trigonometry help'],kind:'tutor'},
 {id:'reel-script',icon:'🎬',grad:'linear-gradient(135deg,#ec4899,#f43f5e)',name:'Reel Script AI',category:'Creator',creator:'Agent Bazaar',country:'🇧🇷 Brazil',priceUSD:0.59,uses:58820,tags:['reels','shorts','script','viral'],tagline:'30-second hooks, scripts and captions that stop the scroll.',desc:'Give a topic. Get a hook, full script with timing, on-screen text and caption + hashtags — in your language and style.',prompts:['Reel script about AI jobs in Tanglish','Hook ideas for a cooking page','Caption for my travel reel'],kind:'reel'},
 {id:'english-speak',icon:'🗣️',grad:'linear-gradient(135deg,#0ea5e9,#6366f1)',name:'Speak English',category:'Education',creator:'Agent Bazaar',country:'🇲🇽 Mexico',priceUSD:0.45,uses:66430,tags:['english','speaking','language'],tagline:'Daily speaking practice with gentle correction. Any mother tongue.',desc:'Chat in English, get corrected kindly, learn the phrase you actually needed. Built for Tamil, Hindi, Spanish, Arabic and 40+ mother tongues.',prompts:['Practice job interview English','Correct my sentence: I goed to market','Daily 5 phrases for office'],kind:'language'},
 {id:'money-mentor',icon:'💰',grad:'linear-gradient(135deg,#d97706,#84cc16)',name:'Money Mentor',category:'Finance',creator:'Agent Bazaar',country:'🇳🇬 Nigeria',priceUSD:0.69,uses:41260,tags:['budget','savings','money','plan'],tagline:'A simple money plan for real incomes — budget, save, grow.',desc:'Tell your income and expenses. Get a practical budget, an emergency-fund target, and a savings plan that fits your country and currency. Education only, not financial advice.',prompts:['Budget plan for ₹25,000 salary','How to save for a bike in 6 months','Enakku monthly budget ready pannu'],kind:'money'},
 {id:'shop-poster',icon:'🎨',grad:'linear-gradient(135deg,#f97316,#db2777)',name:'Shop Poster AI',category:'Business',creator:'Agent Bazaar',country:'🇯🇵 Japan',priceUSD:0.55,uses:28940,tags:['poster','offer','design','marketing'],tagline:'Festival offers and shop posters in your language, ready to share.',desc:'Type your offer. Get poster copy, WhatsApp message text and a caption — sized and worded for your local customers.',prompts:['Diwali offer poster for my mobile shop','Pongal sale WhatsApp message','Bakery opening offer text'],kind:'poster'},
 {id:'exam-planner',icon:'📚',grad:'linear-gradient(135deg,#7c3aed,#2563eb)',name:'Exam Planner',category:'Education',creator:'Agent Bazaar',country:'🇪🇬 Egypt',priceUSD:0.35,uses:39510,tags:['exam','study','timetable'],tagline:'A study timetable that fits your real day — and keeps you on it.',desc:'Subjects, exam date, free hours. Exam Planner builds a revision timetable with spaced repetition and daily targets.',prompts:['Plan for board exam in 40 days','NEET revision timetable','Daily 3 hours, 5 subjects plan'],kind:'exam'},
 {id:'whatsapp-sales',icon:'💬',grad:'linear-gradient(135deg,#16a34a,#65a30d)',name:'WhatsApp Sales',category:'Business',creator:'Agent Bazaar',country:'🇮🇩 Indonesia',priceUSD:0.65,uses:22480,tags:['whatsapp','sales','customers','reply'],tagline:'Polite, fast customer replies that close sales — in their language.',desc:'Paste a customer message. Get three reply options: friendly, short, and closing. Price objections handled without sounding pushy.',prompts:['Customer asks discount, reply ready pannu','Reply: Is this available?','Follow-up message for old customer'],kind:'sales'},
 {id:'home-chef',icon:'🍲',grad:'linear-gradient(135deg,#dc2626,#f59e0b)',name:'Home Chef',category:'Home',creator:'Agent Bazaar',country:'🇸🇬 Singapore',priceUSD:0.25,uses:51770,tags:['recipe','cooking','food'],tagline:'What is in your fridge? Dinner is decided.',desc:'List your ingredients and time. Home Chef gives a tasty recipe with exact quantities and steps, in your language.',prompts:['Egg, tomato, onion — enna samaikalam?','15-minute dinner for 2','Healthy breakfast ideas'],kind:'chef'},
 {id:'story-maker',icon:'🌙',grad:'linear-gradient(135deg,#312e81,#9333ea)',name:'Story Maker',category:'Fun',creator:'Agent Bazaar',country:'🇺🇦 Ukraine',priceUSD:0,uses:87300,tags:['story','kids','bedtime','starter'],tagline:'Bedtime stories with your child as the hero. Any language.',desc:'Name, age, favourite animal — a gentle original story every night, in the language your family speaks at home.',prompts:['Story for Aarav, age 5, loves elephants','Tanglish-la oru kadhai sollu','Space adventure story'],kind:'story'},
 {id:'cover-letter',icon:'✉️',grad:'linear-gradient(135deg,#0f766e,#22c55e)',name:'Cover Letter AI',category:'Jobs',creator:'Agent Bazaar',country:'🌍 Global',priceUSD:0.39,uses:18420,tags:['cover letter','job','application','hindi','spanish'],tagline:'A sharp cover letter for any job — Hindi, Spanish, Tanglish, any language.',desc:'Paste the job post and your experience. Get a one-page cover letter that sounds human, not copy-paste.',prompts:['Cover letter for bank clerk job','Carta de presentación para ventas','Enakku cover letter ready pannu da'],kind:'resume'},
 {id:'linkedin-profile',icon:'💼',grad:'linear-gradient(135deg,#0369a1,#38bdf8)',name:'LinkedIn Profile Pro',category:'Jobs',creator:'Agent Bazaar',country:'🇮🇳 India',priceUSD:0.49,uses:21360,tags:['linkedin','headline','profile','personal brand'],tagline:'Headline, About and posts that make recruiters stop and read.',desc:'Turn your experience into a searchable LinkedIn headline, a strong About section and a week of post ideas.',prompts:['LinkedIn headline for AI engineer','About section ready pannu','5 post ideas for my profile'],kind:'resume'},
 {id:'freelance-proposal',icon:'🚀',grad:'linear-gradient(135deg,#7c2d12,#f97316)',name:'Freelance Proposal AI',category:'Jobs',creator:'Agent Bazaar',country:'🇵🇰 Pakistan',priceUSD:0.59,uses:15840,tags:['freelance','proposal','upwork','client','urdu'],tagline:'Winning proposals for freelance gigs, in the client’s language.',desc:'Paste the gig. Get a proposal with a hook, plan, timeline and price framing that clients actually reply to.',prompts:['Proposal for logo design gig','Client-ku reply ready pannu','Mujhe proposal chahiye'],kind:'sales'},
 {id:'salary-negotiator',icon:'🤝',grad:'linear-gradient(135deg,#166534,#a3e635)',name:'Salary Negotiator',category:'Jobs',creator:'Agent Bazaar',country:'🇺🇸 USA',priceUSD:0.79,uses:12750,tags:['salary','negotiation','offer','hr'],tagline:'Know your worth. Negotiate your offer without fear.',desc:'Share your offer and role. Get a polite negotiation script, counter-offer range and answers to tough HR pushback.',prompts:['Offer is 6 LPA, how to ask 8?','Negotiate remote work','HR kitta epdi pesalam?'],kind:'interview'},
 {id:'invoice-maker',icon:'🧮',grad:'linear-gradient(135deg,#134e4a,#2dd4bf)',name:'Invoice Maker AI',category:'Business',creator:'Agent Bazaar',country:'🇧🇩 Bangladesh',priceUSD:0.29,uses:30180,tags:['invoice','bill','gst','business','bengali'],tagline:'Professional invoices and quotations in one message.',desc:'Customer, items, tax — get a clean invoice format, quotation text and polite payment reminder in your language.',prompts:['Invoice for 10 chairs at 1500 each','Quotation ready pannu da','Payment reminder message'],kind:'shop'},
 {id:'restaurant-menu',icon:'🍽️',grad:'linear-gradient(135deg,#991b1b,#f59e0b)',name:'Restaurant Menu AI',category:'Business',creator:'Agent Bazaar',country:'🇹🇭 Thailand',priceUSD:0.45,uses:14960,tags:['restaurant','menu','food','hotel','pricing'],tagline:'Menu descriptions and combo offers that sell more plates.',desc:'List your dishes. Get tasty descriptions, combo pricing ideas and a WhatsApp offer message for regulars.',prompts:['Menu descriptions for biryani shop','Combo offer ideas','Hotel menu Tanglish-la ready pannu'],kind:'poster'},
 {id:'ecommerce-listing',icon:'🛍️',grad:'linear-gradient(135deg,#9d174d,#fb7185)',name:'E-commerce Listing AI',category:'Business',creator:'Agent Bazaar',country:'🇮🇩 Indonesia',priceUSD:0.55,uses:17630,tags:['ecommerce','amazon','product','listing','seo'],tagline:'Product titles and descriptions that rank and convert.',desc:'Product photo details in, marketplace-ready title, bullets and keywords out — for Amazon, Shopee, Meesho and more.',prompts:['Listing for cotton saree','Product description in Bahasa','Title ideas for phone cover'],kind:'poster'},
 {id:'real-estate-listing',icon:'🏠',grad:'linear-gradient(135deg,#075985,#22d3ee)',name:'Real Estate Listing AI',category:'Business',creator:'Agent Bazaar',country:'🇦🇪 UAE',priceUSD:0.69,uses:9840,tags:['real estate','property','rent','arabic'],tagline:'Property listings in English, Arabic and your language.',desc:'Rooms, area, price — get a listing that highlights the right things for buyers and tenants.',prompts:['2BHK rent listing in Salem','وصف شقة للإيجار','Villa sale post ready pannu'],kind:'poster'},
 {id:'science-tutor',icon:'🔬',grad:'linear-gradient(135deg,#155e75,#2dd4bf)',name:'Science Tutor',category:'Education',creator:'Agent Bazaar',country:'🇮🇳 India',priceUSD:0.39,uses:26410,tags:['science','physics','chemistry','biology','school'],tagline:'Physics, chemistry, biology — explained like a friend.',desc:'Concepts with real-life examples, diagrams described in words, and exam-ready short answers.',prompts:['Explain photosynthesis simply','Newton laws Tanglish-la sollu','Class 12 chemistry help'],kind:'tutor'},
 {id:'coding-mentor',icon:'💻',grad:'linear-gradient(135deg,#1e293b,#6366f1)',name:'Coding Mentor',category:'Tech',creator:'Agent Bazaar',country:'🌍 Global',priceUSD:0.79,uses:34280,tags:['coding','python','javascript','programming','debug'],tagline:'Learn to code by building — Python, JS, web, AI.',desc:'Step-by-step coding help with small projects, error explanations and interview practice for developers.',prompts:['Teach Python in Tanglish','Fix my JavaScript error','30-day coding plan'],kind:'tutor'},
 {id:'bug-fixer',icon:'🐛',grad:'linear-gradient(135deg,#365314,#84cc16)',name:'Bug Fixer AI',category:'Tech',creator:'Agent Bazaar',country:'🇩🇪 Germany',priceUSD:0.69,uses:19370,tags:['bug','debug','code','error','developer'],tagline:'Paste the error. Get the cause and the fix.',desc:'Stack traces explained in plain words, with the corrected code and how to stop it happening again.',prompts:['TypeError: undefined is not a function','Python code error fix pannu','Why is my API returning 500?'],kind:'custom'},
 {id:'data-analyst',icon:'📊',grad:'linear-gradient(135deg,#0c4a6e,#38bdf8)',name:'Data Analyst AI',category:'Tech',creator:'Agent Bazaar',country:'🇧🇷 Brazil',priceUSD:0.89,uses:14120,tags:['data','excel','sql','analytics','charts'],tagline:'Excel, SQL and charts — answers from your numbers.',desc:'Describe your data or paste a table. Get formulas, SQL queries and insight summaries a manager can act on.',prompts:['Excel formula for monthly sales','SQL query for top customers','Analyse this sales table'],kind:'custom'},
 {id:'website-brief',icon:'🌐',grad:'linear-gradient(135deg,#312e81,#818cf8)',name:'Website Builder Brief',category:'Tech',creator:'Agent Bazaar',country:'🇬🇧 UK',priceUSD:0.99,uses:8760,tags:['website','business','landing page','seo'],tagline:'Your business website planned page by page.',desc:'Tell us your business. Get sitemap, page copy, SEO titles and a launch checklist — ready to build.',prompts:['Website plan for my salon','Landing page copy ready pannu','SEO titles for coaching centre'],kind:'custom'},
 {id:'translator-pro',icon:'🌍',grad:'linear-gradient(135deg,#164e63,#06b6d4)',name:'Translator Pro',category:'Education',creator:'Agent Bazaar',country:'🌍 Global',priceUSD:0.25,uses:44890,tags:['translate','language','tamil','arabic','spanish','hindi'],tagline:'Natural translation that keeps your tone — 40+ languages.',desc:'Documents, messages, subtitles and contracts translated the way a native speaker would write them.',prompts:['Translate to Arabic: Thank you for your order','Tanglish to English formal','मुझे यह पत्र अंग्रेज़ी में चाहिए'],kind:'language'},
 {id:'kids-homework',icon:'🎒',grad:'linear-gradient(135deg,#b45309,#fbbf24)',name:'Kids Homework Helper',category:'Family',creator:'Agent Bazaar',country:'🇮🇳 India',priceUSD:0.29,uses:23740,tags:['kids','homework','school','parents','tamil'],tagline:'Homework help that teaches your child, not spoils them.',desc:'Hints first, answers last. Friendly explanations in your home language for Class 1–10 subjects.',prompts:['Class 5 maths homework help','Essay on my school in Tamil','Science project ideas'],kind:'tutor'},
 {id:'youtube-titles',icon:'▶️',grad:'linear-gradient(135deg,#7f1d1d,#ef4444)',name:'YouTube Title AI',category:'Creator',creator:'Agent Bazaar',country:'🇮🇳 India',priceUSD:0.39,uses:28930,tags:['youtube','title','thumbnail','views','creator'],tagline:'Titles and thumbnail text that earn the click.',desc:'Video topic in — 10 title options, thumbnail words and a description with searchable keywords out.',prompts:['Titles for AI tools video in Tamil','Thumbnail text ideas','Description ready pannu da'],kind:'reel'},
 {id:'podcast-script',icon:'🎙️',grad:'linear-gradient(135deg,#4a044e,#d946ef)',name:'Podcast Script AI',category:'Creator',creator:'Agent Bazaar',country:'🇳🇬 Nigeria',priceUSD:0.59,uses:9120,tags:['podcast','script','audio','interview'],tagline:'Episode outlines, questions and intros that flow.',desc:'Topic and guest in — structured episode plan, sharp questions and a hook intro in your voice.',prompts:['Podcast about small business','Interview questions for a teacher','Intro script Tanglish-la'],kind:'reel'},
 {id:'logo-brief',icon:'✒️',grad:'linear-gradient(135deg,#111827,#f59e0b)',name:'Logo & Brand Brief',category:'Creator',creator:'Agent Bazaar',country:'🇯🇵 Japan',priceUSD:0.49,uses:13480,tags:['logo','brand','design','business name'],tagline:'Business names, taglines and a logo brief designers love.',desc:'Your business idea becomes name options, tagline, colours and a clear brief for any designer or AI tool.',prompts:['Name ideas for tea shop','Tagline for fitness studio','Logo brief ready pannu'],kind:'poster'},
 {id:'tax-helper',icon:'🧾',grad:'linear-gradient(135deg,#713f12,#eab308)',name:'Tax Helper (Education)',category:'Finance',creator:'Agent Bazaar',country:'🇮🇳 India',priceUSD:0.69,uses:16790,tags:['tax','gst','itr','finance','education'],tagline:'Tax basics in simple words. Education only, not advice.',desc:'GST, ITR, deductions explained for your country with checklists. Always confirm with a qualified professional before filing.',prompts:['GST basics for small shop','ITR documents checklist','Tax epdi calculate pandradhu?'],kind:'money'},
 {id:'loan-planner',icon:'🏦',grad:'linear-gradient(135deg,#052e16,#22c55e)',name:'Loan & EMI Planner',category:'Finance',creator:'Agent Bazaar',country:'🇰🇪 Kenya',priceUSD:0.49,uses:15320,tags:['loan','emi','interest','bank','plan'],tagline:'EMI, interest and total cost — before you sign.',desc:'Loan amount, rate, years — see EMI, total interest and whether prepaying saves you money. Education only.',prompts:['EMI for 5 lakh loan, 5 years','Home loan plan ready pannu','How much interest will I pay?'],kind:'money'},
 {id:'fitness-coach',icon:'🏋️',grad:'linear-gradient(135deg,#7c2d12,#fb923c)',name:'Fitness Coach',category:'Health',creator:'Agent Bazaar',country:'🇧🇷 Brazil',priceUSD:0.45,uses:27650,tags:['fitness','workout','gym','health','weight'],tagline:'Home workouts and habit plans for real schedules.',desc:'No-equipment or gym plans, weekly progression and motivation in your language. General wellness, not medical advice.',prompts:['30-day home workout plan','Weight loss routine Tanglish-la','Beginner gym plan'],kind:'custom'},
 {id:'meal-planner',icon:'🥗',grad:'linear-gradient(135deg,#14532d,#4ade80)',name:'Meal Planner AI',category:'Health',creator:'Agent Bazaar',country:'🇲🇽 Mexico',priceUSD:0.39,uses:22140,tags:['meal','diet','nutrition','food','spanish'],tagline:'Weekly meal plans for your budget and taste.',desc:'Veg, non-veg, diabetic-friendly or muscle-gain — a week of meals with a shopping list in your currency.',prompts:['Weekly veg meal plan, low budget','Plan de comidas saludables','Protein diet ready pannu'],kind:'chef'},
 {id:'sleep-coach',icon:'😴',grad:'linear-gradient(135deg,#1e1b4b,#6366f1)',name:'Sleep Coach',category:'Health',creator:'Agent Bazaar',country:'🇰🇷 South Korea',priceUSD:0.35,uses:11860,tags:['sleep','habits','wellness','night'],tagline:'Fall asleep faster with a simple night routine.',desc:'Wind-down routines, screen habits and wake-up plans. General wellness only — see a doctor for sleep disorders.',prompts:['I sleep at 2am, help me fix it','Night routine ready pannu','Wake up at 5am plan'],kind:'custom'},
 {id:'trip-planner',icon:'✈️',grad:'linear-gradient(135deg,#075985,#f59e0b)',name:'Trip Planner AI',category:'Travel',creator:'Agent Bazaar',country:'🌍 Global',priceUSD:0.65,uses:19870,tags:['travel','trip','holiday','itinerary','budget'],tagline:'Day-by-day trips for any budget, any country.',desc:'Destination, days, budget — itinerary, local food, transport tips and a packing list in your language.',prompts:['3 days in Ooty, budget trip','Dubai trip plan in Arabic','Honeymoon plan ready pannu'],kind:'custom'},
 {id:'visa-checklist',icon:'🛂',grad:'linear-gradient(135deg,#0f172a,#0ea5e9)',name:'Visa Checklist AI',category:'Travel',creator:'Agent Bazaar',country:'🇵🇭 Philippines',priceUSD:0.55,uses:10430,tags:['visa','passport','documents','travel','checklist'],tagline:'Document checklists and form help for visa applications.',desc:'Step-by-step document lists and common-mistake warnings. Always verify on the official embassy website.',prompts:['Tourist visa documents checklist','Passport renewal steps','Visa form help pannu'],kind:'custom'},
 {id:'email-writer',icon:'📧',grad:'linear-gradient(135deg,#334155,#94a3b8)',name:'Email Writer Pro',category:'Productivity',creator:'Agent Bazaar',country:'🇩🇪 Germany',priceUSD:0.35,uses:31460,tags:['email','office','formal','writing'],tagline:'Polite, clear office emails in seconds.',desc:'Leave requests, follow-ups, complaints, thank-you notes — tone matched to your boss, client or teacher.',prompts:['Leave email for 2 days','Follow-up mail ready pannu','Complaint email to bank'],kind:'custom'},
 {id:'meeting-notes',icon:'🗒️',grad:'linear-gradient(135deg,#3b0764,#a855f7)',name:'Meeting Notes AI',category:'Productivity',creator:'Agent Bazaar',country:'🇸🇬 Singapore',priceUSD:0.49,uses:12980,tags:['meeting','notes','summary','tasks','office'],tagline:'Messy meeting talk in — decisions and tasks out.',desc:'Paste notes or transcript. Get summary, decisions, owners and deadlines, ready to share with the team.',prompts:['Summarise these meeting notes','Action items ready pannu','Minutes format for school meeting'],kind:'custom'},
 {id:'daily-planner',icon:'📅',grad:'linear-gradient(135deg,#831843,#f472b6)',name:'Daily Planner',category:'Productivity',creator:'Agent Bazaar',country:'🇮🇳 India',priceUSD:0,uses:36520,tags:['planner','day','habits','starter','routine'],tagline:'Your whole day planned in one message.',desc:'Tell your tasks and free time. Get a realistic day plan with breaks, priorities and a night review.',prompts:['Plan my day: gym, office, study','Naalaiku plan ready pannu da','Exam week routine'],kind:'exam'},
 {id:'quiz-master',icon:'❓',grad:'linear-gradient(135deg,#701a75,#e879f9)',name:'Quiz Master',category:'Fun',creator:'Agent Bazaar',country:'🇪🇬 Egypt',priceUSD:0,uses:29410,tags:['quiz','gk','fun','starter','game'],tagline:'Quizzes for family, class and friends.',desc:'GK, movies, cricket, science — questions with answers hidden until you guess, in any language.',prompts:['10 GK questions in Tamil','Cricket quiz da','Quiz for kids age 8'],kind:'story'},
 {id:'birthday-wish',icon:'🎂',grad:'linear-gradient(135deg,#9a3412,#fdba74)',name:'Birthday Wish AI',category:'Family',creator:'Agent Bazaar',country:'🌍 Global',priceUSD:0.19,uses:24780,tags:['birthday','wish','message','family','love'],tagline:'Heart-touching wishes for every relation.',desc:'Mom, friend, boss, partner — wishes in Tamil, Tanglish, Hindi, Arabic, Spanish and more, funny or emotional.',prompts:['Birthday wish for amma in Tanglish','Funny wish for best friend','Feliz cumpleaños mensaje'],kind:'story'}

];
SEED.forEach((a,i)=>{ a.rating=[4.8,4.7,4.9,4.8,4.6,4.7,4.6,4.5,4.7,4.6,4.8,4.9][i] || Math.round((4.5 + ((i*37)%5)*0.1)*10)/10; a.reviews=[
 {who:'Verified user',stars:5,text:'Exactly what it promised. Fast and in my own language.'},
 {who:'Verified user',stars:5,text:'Worth every credit. I use it every week.'},
 {who:'Verified user',stars:4,text:'Very good. Waiting for voice mode.'}
];});


/* ---------- ultra: bundles, workflows, recommendations, analytics ---------- */
const BUNDLES = [
 {id:'job-hunter',icon:'🎯',name:'Job Hunter Pack',priceUSD:22.99,agents:['resume-pro','cover-letter','linkedin-profile','interview-coach'],desc:'Resume → cover letter → LinkedIn → mock interview. One workflow, job-ready.',steps:['Resume Pro builds ATS resume','Cover Letter AI writes the letter','LinkedIn Profile Pro upgrades profile','Interview Coach runs mock rounds']},
 {id:'shop-owner',icon:'🏪',name:'Shop Owner Pack',priceUSD:20.99,agents:['kadai-bill','invoice-maker','shop-poster','whatsapp-sales'],desc:'Billing, invoices, posters and customer replies for your kadai.',steps:['Kadai Bill AI handles daily billing','Invoice Maker creates quotations','Shop Poster AI makes offers','WhatsApp Sales closes customers']},
 {id:'student',icon:'🎓',name:'Student Success Pack',priceUSD:19.99,agents:['maths-tutor','science-tutor','exam-planner','english-speak'],desc:'Maths, science, exam plan and spoken English — full study system.',steps:['Tutors teach step by step','Exam Planner builds timetable','Speak English daily practice']},
 {id:'creator',icon:'🎬',name:'Creator Growth Pack',priceUSD:22.99,agents:['reel-script','youtube-titles','podcast-script','logo-brief'],desc:'Reels, YouTube, podcast and brand — content engine for creators.',steps:['Reel Script AI hooks','YouTube Title AI packaging','Podcast Script AI episodes','Logo & Brand Brief identity']}
];
function recommendedAgents(){
  const favCats = state.favorites.map(id=>agentById(id)?.category).filter(Boolean);
  const usedCats = (state.purchases||[]).map(p=>agentById(p.agentId)?.category).filter(Boolean);
  const score = a => a.uses/1000 + (favCats.includes(a.category)?60:0) + (usedCats.includes(a.category)?40:0)
    + (state.favorites.includes(a.id)?-999:0) ;
  return [...allAgents()].sort((x,y)=>score(y)-score(x)).slice(0,8);
}
function bundleHTML(b){
  const list = b.agents.map(agentById).filter(Boolean);
  const separateCredits = list.reduce((s,x)=>s+C.creditsFor(x.priceUSD),0);
  const packCredits = C.bundleCredits(list.map(x=>x.priceUSD));
  return `<article class="bundle-card">
    <div class="bundle-head"><span class="bundle-icon">${b.icon}</span>
      <div><h3>${esc(b.name)}</h3><small>${list.length} agents · workflow included</small></div></div>
    <p>${esc(b.desc)}</p>
    <div class="bundle-agents">${list.map(x=>`<button class="bundle-chip" data-open="${x.id}">${x.icon} ${esc(x.name)}</button>`).join('')}</div>
    <ol class="bundle-steps">${b.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
    <div class="price-row"><span class="price">${C.fmtCredits(packCredits,state.country)} <small>pack · separate ${C.fmtCredits(separateCredits,state.country)} · save ${C.fmtCredits(separateCredits-packCredits,state.country)}</small></span>
    <button class="btn btn-primary btn-small" data-bundle="${b.id}">Get pack · ${packCredits} ◉</button></div>
  </article>`;
}
function analyticsHTML(){
  const byCat = {};
  SEED.forEach(x=>{ byCat[x.category]=(byCat[x.category]||0)+x.uses; });
  const rows = Object.entries(byCat).sort((x,y)=>y[1]-x[1]).slice(0,8);
  const max = rows[0][1];
  const proj = C.projectEarnings(7.99, 500, 0.55);
  return `<div class="panel"><h3>📈 Marketplace analytics <span class="badge demo">DEMO DATA</span></h3>
    <p>Category demand across the bazaar (seed launch data, not real traffic).</p>
    <div class="ana-bars">${rows.map(([cat,v])=>`
      <div class="ana-row"><span>${cat}</span><div class="ana-track"><i style="width:${Math.round(v/max*100)}%"></i></div><b>${fmtNum(v)}</b></div>`).join('')}
    </div>
    <div class="kv"><span>Projection: 500 sessions/day at $7.99 avg</span><b>$${proj.grossMonthly.toLocaleString()}/month gross</b></div>
    <div class="kv"><span>To Agent Bazaar (100%)</span><b>$${proj.platformMonthly.toLocaleString()}/month</b></div>
    <p class="mt" style="font-size:12.5px">Projection is illustrative only — not a guarantee of income.</p>
  </div>`;
}

/* ---------- i18n (key UI strings; chat replies adapt to detected language) ---------- */
const I18N = {
 en:{store:'Store',favorites:'Favorites',create:'Idea',earn:'About',pricing:'Pricing',heroK:'Platform-owned agents · All languages',heroH:'Powerful AI agents.<br><span class="grad">One simple subscription.</span>',heroP:'Agent Bazaar builds and owns every agent in this store — resume, tutor, shop, reels and more. You just use them: pay per use or subscribe. Every language, fair price in every country.',ctaCreate:'Suggest an idea',ctaBrowse:'Browse agents',searchPh:'Search agents and skills…',trending:'Trending agents',trendingSub:'Start with these — free try available',perUse:'/ use',free:'FREE',useAgent:'Use agent',how:'How it works'},
 tanglish:{store:'Store',favorites:'Favorites',create:'Idea',earn:'About',pricing:'Pricing',heroK:'Namma agents · Ellaa language-um',heroH:'Powerful AI agents.<br><span class="grad">Oru simple subscription.</span>',heroP:'Indha store-la irukura ellaa agents-um Agent Bazaar create panni own pandrom — resume, tutor, kadai, reels ellame. Nee use mattum pannu: per-use pay pannu illa subscribe pannu. Ellaa language-um, ovvoru country-kum fair price.',ctaCreate:'Idea suggest pannu',ctaBrowse:'Agents paaru',searchPh:'Agent, skill search pannu…',trending:'Trending agents',trendingSub:'Inga start pannunga — free try irukku',perUse:'/ use',free:'FREE',useAgent:'Use pannu',how:'Epdi work aagum'},
 ta:{store:'கடை',favorites:'பிடித்தவை',create:'யோசனை',earn:'பற்றி',pricing:'விலை',heroK:'எங்கள் agents · எல்லா மொழிகளும்',heroH:'சக்திவாய்ந்த AI agents.<br><span class="grad">ஒரே எளிய subscription.</span>',heroP:'இந்தக் கடையில் உள்ள எல்லா agents-உம் Agent Bazaar உருவாக்கி சொந்தமாக வைத்திருக்கிறது. நீங்கள் பயன்படுத்தினால் போதும் — per-use அல்லது subscription. எல்லா மொழிகளும், நியாயமான விலை.',ctaCreate:'யோசனை சொல்லுங்கள்',ctaBrowse:'Agents பார்',searchPh:'Agent தேடுங்கள்…',trending:'பிரபல agents',trendingSub:'இந்த வாரம் உலகம் முழுவதும்',perUse:'/ பயன்பாடு',free:'இலவசம்',useAgent:'பயன்படுத்து',how:'எப்படி வேலை செய்கிறது'},
 hi:{store:'स्टोर',favorites:'पसंदीदा',create:'आइडिया',earn:'बारे में',pricing:'कीमत',heroK:'हमारे agents · हर भाषा',heroH:'शक्तिशाली AI agents।<br><span class="grad">एक आसान subscription।</span>',heroP:'इस स्टोर के सभी agents Agent Bazaar बनाता और own करता है। आप बस उपयोग करें — per-use या subscription। हर भाषा, हर देश के लिए सही कीमत।',ctaCreate:'आइडिया दें',ctaBrowse:'Agents देखें',searchPh:'Agent खोजें…',trending:'ट्रेंडिंग agents',trendingSub:'इस हफ्ते दुनिया भर में',perUse:'/ उपयोग',free:'मुफ़्त',useAgent:'उपयोग करें',how:'कैसे काम करता है'},
 es:{store:'Tienda',favorites:'Favoritos',create:'Idea',earn:'Info',pricing:'Precios',heroK:'Agentes propios · Todos los idiomas',heroH:'Agentes de IA potentes.<br><span class="grad">Una suscripción simple.</span>',heroP:'Agent Bazaar crea y es dueño de cada agente de esta tienda. Tú solo los usas: paga por uso o suscríbete. Todos los idiomas, precio justo en cada país.',ctaCreate:'Sugerir una idea',ctaBrowse:'Ver agentes',searchPh:'Buscar agentes…',trending:'Agentes en tendencia',trendingSub:'Los más usados esta semana',perUse:'/ uso',free:'GRATIS',useAgent:'Usar agente',how:'Cómo funciona'},
 ar:{store:'المتجر',favorites:'المفضلة',create:'فكرة',earn:'حول',pricing:'الأسعار',heroK:'وكلاؤنا · كل اللغات',heroH:'وكلاء ذكاء اصطناعي أقوياء.<br><span class="grad">اشتراك واحد بسيط.</span>',heroP:'Agent Bazaar يبني ويمتلك كل وكيل في هذا المتجر. أنت تستخدم فقط: ادفع لكل استخدام أو اشترك. كل اللغات، وسعر عادل في كل دولة.',ctaCreate:'اقترح فكرة',ctaBrowse:'تصفح الوكلاء',searchPh:'ابحث عن وكيل…',trending:'الوكلاء الرائجون',trendingSub:'الأكثر استخدامًا هذا الأسبوع',perUse:'/ استخدام',free:'مجاني',useAgent:'استخدم الوكيل',how:'كيف يعمل'},
 fr:{store:'Boutique',favorites:'Favoris',create:'Idée',earn:'À propos',pricing:'Tarifs',heroK:'Nos agents · Toutes les langues',heroH:'Des agents IA puissants.<br><span class="grad">Un abonnement simple.</span>',heroP:'Agent Bazaar crée et possède chaque agent de cette boutique. Vous les utilisez : paiement à l’usage ou abonnement. Toutes les langues, prix juste partout.',ctaCreate:'Suggérer une idée',ctaBrowse:'Voir les agents',searchPh:'Rechercher un agent…',trending:'Agents tendance',trendingSub:'Les plus utilisés cette semaine',perUse:'/ usage',free:'GRATUIT',useAgent:'Utiliser',how:'Comment ça marche'},
 pt:{store:'Loja',favorites:'Favoritos',create:'Ideia',earn:'Sobre',pricing:'Preços',heroK:'Nossos agentes · Todos os idiomas',heroH:'Agentes de IA poderosos.<br><span class="grad">Uma assinatura simples.</span>',heroP:'A Agent Bazaar cria e é dona de cada agente desta loja. Você só usa: pague por uso ou assine. Todos os idiomas, preço justo em cada país.',ctaCreate:'Sugerir uma ideia',ctaBrowse:'Ver agentes',searchPh:'Buscar agentes…',trending:'Agentes em alta',trendingSub:'Mais usados esta semana',perUse:'/ uso',free:'GRÁTIS',useAgent:'Usar agente',how:'Como funciona'}
};
const t = k => (I18N[state.lang] && I18N[state.lang][k]) || I18N.en[k] || k;

/* ---------- state ---------- */
const LS_KEY = 'agent-bazaar-v2';
let state = load();
function load(){
  try{
    const s = JSON.parse(localStorage.getItem(LS_KEY) || localStorage.getItem('agent-bazaar-v1') || 'null');
    if (s && (s.v === 1 || s.v === 2)) { s.v = 2; s.sessions = s.sessions || {}; s.paymentRequests = s.paymentRequests || []; if (!s.trialGranted) { s.credits = Math.max(s.credits||0, 49); s.trialGranted = true; } return s; }
  }catch(e){}
  const navLang = (navigator.language || 'en').slice(0,2);
  return { v:2, sessions:{}, view:'home', lang: 'en', country:'IN',
    credits:49, trialGranted:true, plan:'starter', paymentRequests:[], favorites:[], ideas:[], purchases:[],
    reviews:{}, chats:{}, query:'', category:'All' };
}
function save(){ try{ localStorage.setItem(LS_KEY, JSON.stringify(state)); }catch(e){} }
function allAgents(){ return SEED; } /* platform-owned catalog only */
function agentById(id){ return allAgents().find(a=>a.id===id); }
function withReviews(a){ const extra = state.reviews[a.id]||[]; return {...a, reviews:[...extra, ...(a.reviews||[])]}; }

/* ---------- helpers ---------- */
function toast(msg){
  const el = document.createElement('div'); el.className='toast'; el.textContent=msg;
  $('#toastRoot').appendChild(el); setTimeout(()=>el.remove(), 3400);
}
function starsHTML(r){ const f=Math.round(r); return `<span class="stars" aria-label="${r} stars">${'★'.repeat(f)}${'☆'.repeat(5-f)}</span>`; }
function priceHTML(a){
  if (!a.priceUSD) return `<span class="free-badge">FREE DEMO</span>`;
  return `<span class="price">${C.fmtAgent(a.priceUSD, state.country)} <small>${t('perUse')}</small></span>`;
}
function fmtNum(n){ return n>=1000 ? (n/1000).toFixed(n>=10000?0:1).replace(/\.0$/,'')+'k' : String(n); }
function outcomesFor(a){
  const byKind = {
    resume:['ATS-ready structure','Strong action verbs','Role-matched keywords'],
    interview:['Real interview questions','Answer scoring','Clear improvement tips'],
    shop:['Fast billing and totals','Udhaar tracking','Daily sales summary'],
    tutor:['Step-by-step explanation','Simple examples','Practice question'],
    reel:['Scroll-stopping hook','Timed script','Caption and hashtags'],
    language:['Gentle correction','Useful daily phrases','Speaking confidence'],
    money:['Practical budget plan','Savings target','Simple next steps'],
    poster:['Ready poster copy','WhatsApp offer text','Caption and hashtags'],
    exam:['Revision timetable','Daily targets','Spaced repetition'],
    sales:['Polite customer replies','Short and closing options','Follow-up message'],
    chef:['Recipe from your ingredients','Exact quantities','Clear cooking steps'],
    story:['Original personalised story','Your language','Ready to read aloud'],
    custom:['Clear step-by-step output','Practical next action','Reply in your language']
  };
  return byKind[a && a.kind] || byKind.custom;
}

/* ---------- views ---------- */
function cardHTML(a){
  const fav = state.favorites.includes(a.id);
  return `<article class="card" data-open="${a.id}" role="button" tabindex="0" aria-label="${esc(a.name)}">
    <button class="fav-btn ${fav?'on':''}" data-fav="${a.id}" aria-label="Favorite ${esc(a.name)}">${fav?'♥':'♡'}</button>
    <div class="card-art" style="background:${a.grad}">
      <span class="stamp">ORIGINAL</span><span class="art-icon">${a.icon}</span>
    </div>
    <div class="card-body">
      <h3>${esc(a.name)}</h3>
      <p class="tag">${esc(a.tagline)}</p>
      <div class="meta">${starsHTML(C.avgRating(withReviews(a)))}<span>${C.avgRating(withReviews(a))}</span><span>·</span><span>Sample listing</span></div>
      <ul class="card-outcomes">${outcomesFor(a).slice(0,2).map(x=>`<li>✓ ${esc(x)}</li>`).join('')}</ul>
      <div class="price-row">${priceHTML(a)}<span class="badge">${esc(a.category)}</span></div>
      <span class="card-cta">${a.priceUSD ? `Use now · ${C.creditsFor(a.priceUSD)} ◉ →` : '▶ Try demo FREE →'}</span>
      <small class="card-note">1 session = up to 10 messages · preview free</small>
    </div>
  </article>`;
}

function viewHome(){
  const list = C.searchAgents(allAgents(), state.query, state.category)
    .sort((x,y)=>y.uses-x.uses);
  const totalUses = allAgents().reduce((s,a)=>s+a.uses,0);
  return `<div class="view">
    <section class="hero">
      <div class="awning" aria-hidden="true"></div>
      <div class="hero-grid"><div>
      <span class="kicker"><i></i>${t('heroK')}</span>
      <h1>${t('heroH')}</h1>
      <p>${t('heroP')}</p><p class="hero-note">Login done — store full open. Pick any agent to preview.</p>
      <div class="hero-cta">
        <a class="btn btn-primary" href="#store">${t('ctaBrowse')} · from ${C.fmtAgent(0.19,state.country)} ↓</a>
        <button class="btn btn-ghost" data-demo="story-maker">▶ Try FREE agent</button>
        <button class="btn btn-ghost" data-nav="pricing">Pricing · 49 ◉ free credits</button>
      </div></div>
      <div class="spotlight" aria-label="Featured agents">
        ${[...allAgents()].sort((x,y)=>y.uses-x.uses).slice(0,3).map(x=>`
        <article class="spot-card" data-open="${x.id}" role="button" tabindex="0" aria-label="${esc(x.name)}">
          <div class="spot-art" style="background:${x.grad}">${x.icon}</div>
          <div class="spot-body"><b>${esc(x.name)}</b><small>${esc(x.tagline)}</small></div>
        </article>`).join('')}
      </div></div>
      <div class="stats">
        <div class="stat"><b>${allAgents().length}</b><span>Agents live</span></div>
        <div class="stat"><b>${allAgents().filter(a=>!a.priceUSD).length}</b><span>Free agents</span></div>
        <div class="stat"><b>20</b><span>Countries priced</span></div>
        <div class="stat"><b>32</b><span>Languages</span></div>
      </div>
      <div class="searchbar">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#123332" stroke-width="2.4"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input id="searchInput" type="search" placeholder="${t('searchPh')}" value="${esc(state.query)}" aria-label="Search agents">
      </div>
      <div class="chips" role="tablist" aria-label="Categories">
        ${C.CATEGORIES.map(cat=>`<button class="chip ${state.category===cat?'on':''}" data-cat="${cat}">${cat}</button>`).join('')}
      </div>
    </section>

    <section class="section" id="store">
      <div class="section-head"><h2>${t('trending')}</h2><p>${t('trendingSub')}</p></div>
      ${list.length ? `<div class="grid">${list.map(cardHTML).join('')}</div>`
        : `<div class="empty"><div class="big">🔍</div><h3>No agents found</h3><p>Try another word — or suggest this idea and our team may build it.</p><div class="mt"><button class="btn btn-primary" data-nav="create">+ ${t('ctaCreate')}</button></div></div>`}
    </section>

    <section class="section">
      <div class="section-head"><h2>✦ For you</h2><p>Smart picks from your favorites &amp; usage</p></div>
      <div class="rail-scroll">${recommendedAgents().map(cardHTML).join('')}</div>
    </section>
    <section class="section">
      <div class="section-head"><h2>🧺 Bundles &amp; workflows</h2><p>Agents that work together, cheaper together</p></div>
      <div class="bundle-grid">${BUNDLES.map(bundleHTML).join('')}</div>
    </section>
    <section class="section">
      <div class="section-head"><h2>${t('how')}</h2></div>
      <div class="how">
        <div class="how-card"><div class="num">1</div><h3>Pick an agent</h3><p>Every agent here is built and owned by Agent Bazaar. Resume, tutor, shop, reels — ready to use instantly.</p></div>
        <div class="how-card"><div class="num">2</div><h3>One session from ${C.fmtAgent(0.19,state.country)}</h3><p>Preview free. One paid session includes up to 10 messages. Or subscribe for monthly credits. Price auto-adjusts to your country.</p></div>
        <div class="how-card"><div class="num">3</div><h3>Speak your language</h3><p>Tamil, Tanglish, Hindi, Spanish, Arabic — type how you speak. The agent replies in your language.</p></div>
      </div>
      <div class="note">🏛️ <b>Platform-owned:</b> all agents, prompts and IP belong to Agent Bazaar. Users get a use-only licence — agents cannot be exported, cloned, resold or taken away. Idea suggestions are welcome; submitting an idea gives no ownership or revenue rights unless we sign a written agreement with you.</div>
    </section>
    ${footerHTML()}
  </div>`;
}

function footerHTML(){
  return `<footer class="site">
    <b>Agent Bazaar</b> — AI agents by people, for the world.<br>
    All agents are built &amp; owned by Agent Bazaar · Use-only licence, no export/clone/resale · Prices auto-adjust by country · All languages welcome.<br>
    <span class="badge demo">DEMO</span> Paid access unlocks only after FamApp email verification (exact amount + UTR) and access code entry. Your favorites, credits and idea submissions are saved on this device.
  </footer>`;
}

function viewFavorites(){
  const favs = state.favorites.map(agentById).filter(Boolean);
  return `<div class="view"><section class="hero"><h1 style="font-size:clamp(28px,7vw,42px)">♥ ${t('favorites')}</h1>
    <p>Your saved agents, ready in one tap.</p></section>
    <section class="section">${favs.length?`<input class="tcs-search" type="search" placeholder="🔍 Search favorites…" aria-label="Search favorites" oninput="var n=window.tcsFilter?tcsFilter(this,'.fav-grid .card'):1;var e=document.getElementById('favEmpty');if(e)e.style.display=n?'none':'block'"><p class="note" id="favEmpty" style="display:none">🔍 No favorite matches that search. Try another word.</p><div class="grid fav-grid">${favs.map(cardHTML).join('')}</div>`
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
          <span>Sample listing</span><span>·</span><span>${esc(a.category)}</span>
        </div>
        <p class="sub" style="font-size:13px"><b style="color:var(--text)">Agent Bazaar Original</b> · made for ${esc(a.country)} &amp; the world</p>
      </div>
      <button class="x-btn" data-close aria-label="Close">✕</button>
    </div>
    <div class="detail-art" style="background:${a.grad}"><span>${a.icon}</span><b>${esc(a.name)}</b><small>Preview free · pay only when you run it</small></div>
    <p class="sub" style="margin-top:16px">${esc(a.desc)}</p>
    <div class="outcome-box"><h3>What you get in one session</h3><ul>${outcomesFor(a).map(x=>`<li>✓ ${esc(x)}</li>`).join('')}<li>✓ Up to 10 messages with this agent</li><li>✓ Reply in your language</li></ul></div>
    <div class="example-box"><b>Try asking:</b>${(a.prompts||[]).map(x=>`<span>“${esc(x)}”</span>`).join('')}</div>
    <div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:13px">${(a.tags||[]).map(x=>`<span class="badge">#${esc(x)}</span>`).join('')}</div>
    <div class="mt">
      <div class="kv"><span>One session in ${C.country(state.country).name}</span><b>${C.fmtAgent(a.priceUSD,state.country)}</b></div>
      <div class="kv"><span>Credits (up to 10 messages)</span><b>${cost} ◉</b></div>
      <div class="kv"><span>Owner</span><b>Agent Bazaar (platform IP)</b></div>
      <div class="kv"><span>Licence</span><b>Use only · no export / clone / resale</b></div>
      <div class="kv"><span>Your balance</span><b>${state.credits} ◉</b></div>
    </div>
    <div style="display:flex;gap:10px;margin-top:18px">
      <button class="btn btn-primary" style="flex:1" data-chat="${a.id}">${a.priceUSD ? `💬 Use now · ${C.fmtAgent(a.priceUSD,state.country)}` : '▶ Try demo FREE'}</button>
      <button class="btn btn-ghost" data-fav="${a.id}" aria-label="Favorite">${fav?'♥':'♡'}</button>
      <button class="btn btn-ghost" id="shareAgent" aria-label="Share agent">📤 Share</button>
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
  const sh=$('#shareAgent'); if(sh)sh.onclick=()=>{const txt=a.name+' — '+a.tagline+'\nTry it on Agent Bazaar: '+location.href;if(window.tcsShare)tcsShare(a.name,txt);else if(navigator.clipboard){navigator.clipboard.writeText(txt);toast('Copied — paste anywhere to share ✅')}};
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
          <div style="color:var(--faint);font-size:12.5px">Agent Bazaar Original · ${cost ? cost+' ◉ / session' : 'FREE DEMO'} · any language</div></div>
        <button class="x-btn" data-close aria-label="Close chat">✕</button>
      </div>
      <div class="chat-log" id="chatLog"></div>
      <div class="quick-row">${(a.prompts||[]).map(p=>`<button class="chip" data-quick="${esc(p)}">${esc(p)}</button>`).join('')}</div>
      <div class="chat-input">
        <button class="mic-btn" id="chatMic" aria-label="Voice input" title="Speak">🎙️</button>
        <textarea id="chatText" rows="1" placeholder="Type or speak — any language" aria-label="Message"></textarea>
        <button class="send-btn" id="chatSend" aria-label="Send">➤</button>
      </div>
      <label class="speak-toggle"><input type="checkbox" id="speakToggle"> 🔊 Read replies aloud</label>
      <div class="cost-line" id="costLine"></div>
    </div>`);
  const log = $('#chatLog');
  const paintCost = ()=>{ const left = state.sessions[id]||0;
    $('#costLine').textContent = left>0
      ? `Session active · ${left} messages left · balance ${state.credits} ◉`
      : cost ? `Balance ${state.credits} ◉ · one session ${cost} ◉ = up to 10 messages` : `FREE DEMO · balance ${state.credits} ◉ · up to 10 messages per session`; };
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
    if (!(state.sessions[id]>0) && state.credits < cost){
      toast('Credits finished — please top up ◉'); closeModal(); nav('pricing'); return;
    }
    ta.value='';
    const lang = C.detectLanguage(text);
    addMsg('user', text, lang);
    state.chats[id].push({who:'user',text,lang});
    if (!(state.sessions[id]>0)){
      state.credits -= cost;
      state.sessions[id] = 10;
      const usd = C.creditsUSD(cost, state.country);
      state.purchases.push({agentId:a.id, usd, at:Date.now()});
      toast(`Session started · ${cost} ◉ · 10 messages included`);
    }
    state.sessions[id] -= 1;
    syncWallet(); paintCost();
    const typing = addMsg('agent',''); typing.innerHTML='<span class="typing"><i></i><i></i><i></i></span>';
    setTimeout(()=>{
      const reply = agentReply(a, text, lang);
      typing.innerHTML = esc(reply).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
      log.scrollTop = log.scrollHeight;
      state.chats[id].push({who:'agent',text:reply});
      if ($('#speakToggle')?.checked && 'speechSynthesis' in window) {
        const u = new SpeechSynthesisUtterance(reply.replace(/[*#]/g,''));
        u.lang = lang==='ta'||lang==='tanglish' ? 'ta-IN' : 'en-IN';
        speechSynthesis.cancel(); speechSynthesis.speak(u);
      }
      save();
    }, 750);
    save();
  };
  $('#chatSend').onclick = ()=>send();
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mic = $('#chatMic');
  if (!SR && mic) { mic.disabled = true; mic.title = 'Voice not supported in this browser'; mic.style.opacity = .45; }
  if (SR && mic) mic.onclick = () => {
    const rec = new SR();
    rec.lang = state.lang==='ta'||state.lang==='tanglish' ? 'ta-IN' : (state.lang==='en' ? 'en-IN' : state.lang);
    rec.interimResults = false;
    mic.classList.add('listening'); mic.textContent = '🔴';
    rec.onresult = e => { const txt = e.results[0][0].transcript; $('#chatText').value = txt; send(txt); };
    rec.onend = rec.onerror = () => { mic.classList.remove('listening'); mic.textContent = '🎙️'; };
    try { rec.start(); toast('🎙️ Pesu da… listening'); } catch(e) {}
  };
  $('#chatText').addEventListener('keydown', e=>{ if(e.key==='Enter' && !e.shiftKey){ e.preventDefault(); send(); }});
  document.querySelectorAll('[data-quick]').forEach(b=>b.onclick=()=>send(b.dataset.quick));
  setTimeout(()=>$('#chatText')?.focus(), 60);
}

/* ---------- idea submission (optional; platform owns anything built) ---------- */
function viewCreate(){
  const ideas = state.ideas || [];
  return `<div class="view">
    <section class="hero"><span class="kicker"><i></i>Idea box</span>
      <h1 style="font-size:clamp(30px,7.6vw,46px)">Got an agent idea?<br><span class="grad">Tell our team.</span></h1>
      <p>Users don't create or own agents here — <b style="color:var(--text)">Agent Bazaar builds and owns every agent</b>. But if you suggest a great idea, our team may build it for the whole world.</p>
    </section>
    <div class="panel">
      <h3>Suggest an idea</h3>
      <div class="two-col">
        <div class="field"><label>Your name</label>
          <input id="fName2" placeholder="e.g. Rishi J."></div>
        <div class="field"><label>Category</label>
          <select id="fCat">${C.CATEGORIES.slice(1).map(c=>`<option>${c}</option>`).join('')}</select></div>
      </div>
      <div class="field"><label>Agent idea</label>
        <input id="fIdea" placeholder="e.g. Agent that prepares TNPSC exam notes in Tamil"></div>
      <div class="field"><label>Who will use it? What problem does it solve?</label>
        <textarea id="fWhy" rows="3" placeholder="Students, shop owners, mothers, drivers… tell us the real problem."></textarea></div>
      <div class="note">📜 <b>Idea agreement:</b> By submitting, you agree Agent Bazaar may build, own, price and sell an agent based on this idea. All IP in the built agent belongs to Agent Bazaar. Submitting gives you <b>no ownership, no export/clone rights and no revenue share</b>, unless we sign a separate written agreement with you. We may credit you as the idea suggester.</div>
      <div class="field"><label style="display:flex;gap:10px;align-items:flex-start;cursor:pointer">
        <input type="checkbox" id="fAgree" style="width:20px;height:20px;flex:none;margin-top:1px">
        <span>I understand and agree: the agent (if built) is owned by Agent Bazaar; I cannot own, export or take it away.</span></label></div>
      <button class="btn btn-primary btn-block mt" id="ideaBtn">💡 Submit idea</button>
    </div>
    ${ideas.length?`<section class="section"><div class="section-head"><h2>Your submitted ideas</h2><p>${ideas.length}</p></div>
      <div class="panel" style="margin-top:0">${ideas.map(i=>`
        <div class="list-row"><div class="avatar sm" style="background:linear-gradient(135deg,#f59e0b,#ec4899)">💡</div>
          <div class="grow"><b>${esc(i.idea)}</b><small>${esc(i.category)} · under review by Agent Bazaar team</small></div>
          <span class="badge">SUBMITTED</span></div>`).join('')}</div></section>`:''}
    ${footerHTML()}
  </div>`;
}
function bindCreate(){
  const btn = $('#ideaBtn'); if(!btn) return;
  btn.onclick = ()=>{
    const idea = $('#fIdea').value.trim();
    if(!idea){ toast('Please enter your idea 💡'); return; }
    if(!$('#fAgree').checked){ toast('Please accept the agreement 📜'); return; }
    state.ideas = state.ideas || [];
    state.ideas.unshift({idea, category:$('#fCat').value, why:$('#fWhy').value.trim(),
      name:$('#fName2').value.trim(), at:Date.now()});
    save(); toast('💡 Idea submitted! Our team will review it.');
    render();
  };
}

/* ---------- about / platform ---------- */
function viewDashboard(){
  const totalUses = SEED.reduce((x,a)=>x+a.uses,0);
  return `<div class="view">
    <section class="hero"><span class="kicker"><i></i>About Agent Bazaar</span>
      <h1 style="font-size:clamp(30px,7.6vw,46px)">We build the agents.<br><span class="grad">You just use them.</span></h1>
      <p>Agent Bazaar is a platform-owned AI agent store by <b style="color:var(--text)">Rishi Jaishankar Jayapriya</b>. Every agent is created, owned and improved by our team — users subscribe or pay per use, in any language, at a fair local price.</p>
    </section>
    <div class="dash-grid">
      <div class="dash-card"><span>Agents live</span><b>${SEED.length}</b><small>all Bazaar Originals</small></div>
      <div class="dash-card"><span>Total uses</span><b>${fmtNum(totalUses)}</b><small>worldwide</small></div>
      <div class="dash-card"><span>Languages</span><b>32</b><small>incl. Tanglish</small></div>
      <div class="dash-card"><span>Countries priced</span><b>20</b><small>local currency</small></div>
    </div>
    <div class="panel"><h3>🏛️ Ownership &amp; licence</h3>
      <p>All agents, prompts, branding and IP belong to <b style="color:var(--text)">Agent Bazaar</b>. Your subscription or credits give you a <b style="color:var(--text)">use-only licence</b>: you may use the agents inside Agent Bazaar, but you may not export, clone, copy, resell, reverse-engineer or take any agent to another platform.</p>
      <p class="mt">Idea suggestions are welcome in the Idea box. Submitting an idea does not create ownership, partnership or revenue rights — anything we build from it is owned by Agent Bazaar, unless a separate written agreement says otherwise.</p>
    </div>
    <div class="panel"><h3>💰 Where your money goes</h3>
      <p>100% of subscription and per-use revenue goes to Agent Bazaar — it funds the AI running costs, new agents, and keeping prices fair in every country. No middlemen, no creator commissions to inflate your price.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">
        <button class="btn btn-primary" data-nav="pricing">See plans</button>
        <button class="btn btn-ghost" data-nav="home">Browse agents</button>
        <button class="btn btn-ghost" data-nav="create">💡 Suggest an idea</button>
      </div>
    </div>
    ${analyticsHTML()}
    <div class="panel"><h3>Our agents</h3>
      ${SEED.map(a=>`<div class="list-row"><div class="avatar sm" style="background:${a.grad}">${a.icon}</div>
        <div class="grow"><b>${esc(a.name)}</b><small>Agent Bazaar Original · ${C.fmtAgent(a.priceUSD,state.country)} / session · ${a.category}</small></div>
        <button class="btn btn-ghost btn-small" data-open="${a.id}">Open</button></div>`).join('')}
    </div>
    ${footerHTML()}
  </div>`;
}
function bindDashboard(){}

/* ---------- pricing + demo checkout ---------- */
function viewPricing(){
  const c = C.country(state.country);
  return `<div class="view">
    <section class="hero"><span class="kicker"><i></i>${c.flag} ${c.name} pricing</span>
      <h1 style="font-size:clamp(30px,7.6vw,46px)">Fair price,<br><span class="grad">every country.</span></h1>
      <p>Preview every agent free. One session (up to 10 messages) starts at <b>${C.fmtAgent(0.19,state.country)}</b> in ${c.name}. Credits are universal — 1 credit = ₹1 in India, premium cash pricing in developed countries, moderate pricing in developing countries.</p>
      <p class="mt"><span class="badge demo">MANUAL UPI</span> <span style="color:var(--muted);font-size:13.5px">Pay by UPI, submit UTR — status Pending Verification. FamApp email auto-verification checks exact unique amount + UTR about every 2 minutes; access code is emailed on match. Balance: <b style="color:var(--text)">${state.credits} ◉</b> · Plan: <b style="color:var(--text)">${C.plan(state.plan).name}</b></span></p>
    </section>
    <div class="plans">
      ${C.PLANS.map(p=>`<div class="plan ${p.id==='plus'?'hot':''}">
        ${state.plan===p.id?'<span class="badge live current-tag">CURRENT</span>':''}
        <div class="plan-name">${p.name}</div>
        <div class="plan-price">${C.fmtPlan(p.id,state.country)}<small> / month</small></div>
        <div style="color:var(--muted);font-size:13.5px">${p.credits.toLocaleString()} credits monthly</div>
        <ul>${p.perks.map(x=>`<li>${x}</li>`).join('')}</ul>
        <button class="btn ${p.id==='plus'?'btn-primary':'btn-ghost'} btn-block" data-plan="${p.id}" ${state.plan===p.id?'disabled':''}>
          ${state.plan===p.id?'Current plan':(p.priceUSD?'Subscribe — UPI':'Switch to Free')}</button>
      </div>`).join('')}
    </div>
    <div class="panel"><h3>Top up credits (manual UPI)</h3>
      <p>Free demo agents cost 0 credits. Paid agent sessions cost <b>49–129 credits</b> (₹49–₹129 in India; ${C.fmtAgent(0.19,'US')}–${C.fmtAgent(0.99,'US')} in the USA). One session includes up to 10 messages. New users get 49 trial credits.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">
        ${[100,350,800].map(n=>`<button class="btn btn-ghost" data-topup="${n}">+${n} ◉ · ${C.fmtCredits(n,state.country)}</button>`).join('')}
      </div>
    </div>
    <div class="panel"><h3>Payment requests</h3>
      ${state.paymentRequests.length ? state.paymentRequests.map(r=>`<div class="kv"><span>${esc(r.title)} · ${C.fmtPaise(r.amountPaise||r.amountINR*100)} · Order ${esc(r.orderId||r.id)} · ${esc(r.email)} · UTR ${esc(r.utr)}</span><b>${r.status==='pending'?'⏳ Pending Verification — no access yet':r.status==='approved'?'✅ Approved — access unlocked':r.status==='revoked'?'🔒 Revoked — mismatch':'❌ Rejected'}</b></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 12px"><a class="btn btn-ghost btn-small" target="_blank" rel="noopener" href="https://wa.me/919047070597?text=${encodeURIComponent(pendingOrderText(r))}">WhatsApp record</a><a class="btn btn-ghost btn-small" href="mailto:${C.PAYMENT.verifyEmail}?subject=${encodeURIComponent('PAYVERIFY '+(r.orderId||r.id))}&body=${encodeURIComponent(pendingOrderText(r))}">Email order record</a><button class="btn btn-ghost btn-small" data-receipt="${state.paymentRequests.indexOf(r)}">📤 Share receipt</button><button class="btn btn-ghost btn-small" data-print-receipt="${state.paymentRequests.indexOf(r)}">🖨️ Print receipt</button></div>`).join('') : '<p>No payment request yet. Choose a plan, bundle or top-up and pay by UPI.</p>'}
      <p style="color:var(--faint);font-size:12.5px">Pending Verification: no credits/plan until FamApp alert exact amount + UTR match and you enter the emailed access code. Email record is the central registry; WhatsApp is a backup record Muse cannot read automatically.</p>
    </div>
    <div class="panel"><h3>Access code</h3><p>After FamApp email verification, your access code will arrive by email. Paste it here.</p><input class="field" id="accessCodeIn" placeholder="Paste access code" style="width:100%"><button class="btn btn-primary mt" id="redeemAccessBtn" type="button">Unlock with access code</button></div><div class="panel"><h3>Country price table</h3>
      <p>Starter/premium agent sessions (₹49/₹129 in India; $4.99/$12.99 in the USA), local price everywhere. All revenue goes to Agent Bazaar to build more agents.</p>
      <div style="overflow-x:auto"><table class="tier"><thead><tr><th>Country</th><th>Currency</th><th>Starter session</th><th>Premium session</th><th>Plus plan</th><th>Pro plan</th></tr></thead>
      <tbody>${C.COUNTRIES.map(x=>`<tr${x.code===state.country?' style="color:var(--amber);font-weight:800"':''}>
        <td>${x.flag} ${x.name}</td><td>${x.currency}</td><td>${C.fmtAgent(0.19,x.code)}</td><td>${C.fmtAgent(0.99,x.code)}</td><td>${C.fmtPlan('plus',x.code)}/mo</td><td>${C.fmtPlan('pro',x.code)}/mo</td></tr>`).join('')}
      </tbody></table></div>
    </div>
    ${footerHTML()}
  </div>`;
}

function applyEntitlement(meta){
  if(!meta) return;
  if(meta.type==='plan'){ const p=C.plan(meta.planId); state.plan=p.id; state.credits+=p.credits; toast(`🎉 ${p.name} active · +${p.credits} ◉`); }
  else if(meta.type==='credits'){ state.credits+=meta.credits; toast(`+${meta.credits} ◉ added`); }
  save(); syncWallet(); render();
}

function pendingOrderText(r){return 'PAYVERIFY\nAPP: agent-bazaar\nORDER_ID: '+(r.orderId||r.id)+'\nITEM: '+r.title+'\nAMOUNT_PAISE: '+(r.amountPaise||r.amountINR*100)+'\nEMAIL: '+r.email+'\nUTR: '+r.utr;}
async function shaHex(x){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(String(x).trim().toLowerCase()));return [...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join('');}
function b64uBytes(x){x=x.replace(/-/g,'+').replace(/_/g,'/');while(x.length%4)x+='=';return Uint8Array.from(atob(x),c=>c.charCodeAt(0));}
async function redeemAccessCode(code){try{const [body,sig]=String(code||'').trim().split('.');if(!body||!sig)throw 0;const key=await crypto.subtle.importKey('jwk',C.PAYMENT.accessPublicKey,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);const ok=await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,b64uBytes(sig),new TextEncoder().encode(body));if(!ok)throw 0;const payload=JSON.parse(new TextDecoder().decode(b64uBytes(body)));if(payload.app!=='agent-bazaar'||payload.exp*1000<Date.now())throw 0;const r=state.paymentRequests.find(x=>(x.orderId||x.id)===payload.orderId&&x.status==='pending');if(!r)throw 0;if(payload.amountPaise!==(r.amountPaise||r.amountINR*100)||payload.emailHash!==await shaHex(r.email)||payload.utrHash!==await shaHex(r.utr))throw 0;if(state.paymentRequests.some(x=>x.utr===r.utr&&x.status==='approved'))throw 0;r.status='approved';r.approvedBy='FamApp email auto-verification';save();applyEntitlement(r.meta);toast('✅ Access code verified — unlocked');}catch(e){toast('Invalid / mismatched access code');}}
function openCheckout(title, amountUSD, onDone, meta){
  const local = C.fmtUSDValue(amountUSD, state.country);
  const amountINR = Math.max(49, Math.round(amountUSD * 84));
  const orderId='AB-'+Date.now().toString(36).toUpperCase()+'-'+Math.floor(1000+Math.random()*9000);
  const amountPaise=C.uniquePayablePaise(amountINR,1+Math.floor(Math.random()*99));
  const payable=(amountPaise/100).toFixed(2);
  const intent = C.upiIntent(payable, 'Agent Bazaar - '+title+' '+orderId);
  openModal(`
    <div class="modal-head"><div class="grow"><h2>${esc(title)}</h2>
      <p class="sub"><span class="badge demo">FAMAPP EMAIL AUTO-VERIFY</span> Pay exact unique amount, submit UTR + email order record. Access code emailed only on exact FamApp amount + UTR match.</p></div>
      <button class="x-btn" data-close aria-label="Close">✕</button></div>
    <div class="mt">
      <div class="kv"><span>Total (${C.country(state.country).name})</span><b>${local}</b></div>
      <div class="kv"><span>Exact unique UPI amount</span><b>${C.fmtPaise(amountPaise)}</b></div><div class="kv"><span>Order ID</span><b>${orderId}</b></div>
      <div class="kv"><span>UPI ID</span><b>${C.PAYMENT.manualUpiId}</b></div>
      <div class="kv"><span>Goes to</span><b>Agent Bazaar (100%)</b></div>
      <div class="kv"><span>Licence</span><b>Use only · no export / clone</b></div>
    </div>
    <div class="center mt"><div id="upiQr" aria-label="UPI QR code for ${C.fmtPaise(amountPaise)}"></div><p style="color:var(--muted);font-size:13px">Scan QR — exact unique amount ${C.fmtPaise(amountPaise)} prefilled. Amount maathadha.</p></div>
    <a class="btn btn-primary btn-block mt" href="${intent}">Pay ${C.fmtPaise(amountPaise)} in UPI app</a>
    <button class="btn btn-ghost btn-block mt" id="copyUpiBtn" type="button">Copy UPI ID</button>
    <label style="display:block;margin-top:14px">Your email<input class="field" id="payEmail" type="email" placeholder="you@example.com" value="${(window.agentbazaarUser&&window.agentbazaarUser.email)||''}" style="width:100%"></label>
    <label style="display:block;margin-top:10px">UTR / transaction ID<input class="field" id="payUtr" placeholder="12-digit UTR" style="width:100%"></label>
    <button class="btn btn-primary btn-block mt" id="submitUtrBtn" type="button">✅ Paid — submit UTR for verification</button>
    <p class="center" style="color:var(--faint);font-size:12.5px;margin-top:12px">UTR submission does NOT unlock access. Send the email order record next; When the FamApp alert matches the exact amount + UTR, your access code will arrive by email.</p>
  `);
  try{ const qr=qrcode(0,'M'); qr.addData(intent); qr.make(); $('#upiQr').innerHTML=qr.createSvgTag({cellSize:5,margin:12,scalable:true}); const svg=$('#upiQr svg'); if(svg){svg.style.width='220px';svg.style.height='220px';svg.style.background='#fff';svg.style.borderRadius='16px';} }catch(e){ $('#upiQr').innerHTML='<img alt="UPI QR" width="220" height="220" src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&data='+encodeURIComponent(intent)+'">'; }
  $('#copyUpiBtn').onclick=async()=>{ try{ await navigator.clipboard.writeText(C.PAYMENT.manualUpiId); toast('UPI ID copied'); }catch(e){ toast(C.PAYMENT.manualUpiId); } };
  $('#submitUtrBtn').onclick=()=>{
    const email=$('#payEmail').value.trim(), utr=$('#payUtr').value.trim();
    if(!C.validEmail(email)) return toast('Please enter a correct email');
    if(!C.validUTR(utr)) return toast('Please enter a correct UTR');
    if(state.paymentRequests.some(r=>r.utr.toLowerCase()===utr.toLowerCase() && (r.status==='approved'||r.status==='pending'))) return toast('This UTR was already used');
    const req={id:'pay-'+Date.now(),orderId,title,amountINR,amountPaise,local,email,utr,status:'pending',meta:meta||null,at:new Date().toISOString(),verification:'Pending FamApp email auto-verification — exact unique amount + UTR'};
    state.paymentRequests.unshift(req); save();
    openModal(`<div class="panel" style="text-align:center"><style>@keyframes pvspin{to{transform:rotate(360deg)}}.pv-spin{width:44px;height:44px;margin:6px auto;border-radius:50%;border:5px solid #0003;border-top-color:#0b7a4b;animation:pvspin .9s linear infinite}</style><div class="pv-spin" aria-hidden="true"></div><h3>Wait few minutes, we are verifying your payment</h3><p>⏳ <b>Pending Verification</b> — access is not unlocked yet.<br>1) <b>Email order record (required)</b> tap and send it.<br>2) FamApp alert-la ${C.fmtPaise(amountPaise)} + UTR exact match aana your access code will arrive by email (checked every 2 minutes — check inbox/spam).<br>3) When the code arrives, paste it in the Access code box to unlock.</p><p>${esc(email)}</p><a class="btn btn-primary btn-block" target="_blank" rel="noopener" href="mailto:${C.PAYMENT.verifyEmail}?subject=${encodeURIComponent('PAYVERIFY '+orderId)}&body=${encodeURIComponent(pendingOrderText(req))}">Email order record (required)</a><a class="btn btn-ghost btn-block mt" target="_blank" rel="noopener" href="https://wa.me/919047070597?text=${encodeURIComponent(pendingOrderText(req))}">WhatsApp backup record</a><button class="btn btn-ghost btn-block mt" onclick="document.querySelector('#modalRoot').innerHTML=''">Close</button></div>`);
    toast('⏳ Verifying payment — email record anuppu');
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
    if(i>=0){ state.favorites.splice(i,1); save(); render();
      if(window.tcsUndo)tcsUndo('Removed from favorites',()=>{if(!state.favorites.includes(id))state.favorites.splice(Math.min(i,state.favorites.length),0,id);save();render()});
      else toast('Removed from favorites'); }
    else { state.favorites.push(id); toast('♥ Saved to favorites'); save(); render(); }
    if($('#modalRoot').innerHTML) openAgent(id);
  });
  root.querySelectorAll('[data-open]').forEach(el=>{
    el.onclick=e=>{ if(e.target.closest('[data-fav]')) return; openAgent(el.dataset.open); };
    el.onkeydown=e=>{ if(e.key==='Enter') openAgent(el.dataset.open); };
  });
  root.querySelectorAll('[data-chat]').forEach(b=>b.onclick=()=>openChat(b.dataset.chat));
  root.querySelectorAll('[data-demo]').forEach(b=>b.onclick=()=>openChat(b.dataset.demo));
  const rb=root.querySelector('#redeemAccessBtn'); if(rb)rb.onclick=()=>redeemAccessCode(root.querySelector('#accessCodeIn').value);
  root.querySelectorAll('[data-receipt]').forEach(b=>b.onclick=()=>{const r=state.paymentRequests[+b.dataset.receipt];if(!r)return;const txt='Agent Bazaar receipt\n'+pendingOrderText(r);if(window.tcsShare)tcsShare('Agent Bazaar receipt',txt);else if(navigator.clipboard){navigator.clipboard.writeText(txt);toast('Receipt copied ✅')}});
  root.querySelectorAll('[data-print-receipt]').forEach(b=>b.onclick=()=>{const r=state.paymentRequests[+b.dataset.printReceipt];if(!r)return;const w=open('','_blank');if(!w){toast('Allow popups to print the receipt');return}w.document.write('<title>Agent Bazaar receipt</title><pre style="font-family:monospace;font-size:15px;white-space:pre-wrap">'+esc('Agent Bazaar receipt\n'+pendingOrderText(r))+'</pre><script>print()<\/script>');w.document.close()});
  root.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>{
    const p=C.plan(b.dataset.plan);
    if(!p.priceUSD){ state.plan='starter'; save(); toast('Free plan active'); render(); return; }
    openCheckout(p.name+' plan — monthly', C.planUSD(p.id, state.country), ()=>{
      state.plan=p.id; state.credits+=p.credits; save(); syncWallet();
      toast(`🎉 ${p.name} active · +${p.credits} ◉`); render();
    }, {type:'plan',planId:p.id});
  });
  root.querySelectorAll('[data-bundle]').forEach(b=>b.onclick=()=>{
    const pack=BUNDLES.find(x=>x.id===b.dataset.bundle); if(!pack) return;
    const packCredits = C.bundleCredits(pack.agents.map(id=>agentById(id).priceUSD));
    openCheckout(pack.name+' — bundle', C.creditPackUSD(packCredits, state.country), ()=>{
      const credits = packCredits;
      state.credits += credits; save(); syncWallet();
      toast(`🧺 ${pack.name} active · +${credits} ◉`); render();
    }, {type:'credits',credits:packCredits});
  });
  root.querySelectorAll('[data-topup]').forEach(b=>b.onclick=()=>{
    const n=parseInt(b.dataset.topup);
    openCheckout(n+' credits top-up', C.creditPackUSD(n, state.country), ()=>{
      state.credits+=n; save(); syncWallet(); toast(`+${n} ◉ added`); render();
    }, {type:'credits',credits:n});
  });
}

/* AB-CLICK-FIX: delegated capture so Store/agent clicks work even if drawer clones/hidden nav intercept */
document.addEventListener('click',function(e){
 var fav=e.target.closest&&e.target.closest('[data-fav]'); if(fav)return;
 var navEl=e.target.closest&&e.target.closest('[data-nav]');
 if(navEl&&!navEl.closest('#tcs-drawer-nav')){e.preventDefault();closeModal();nav(navEl.dataset.nav);return;}
 var openEl=e.target.closest&&e.target.closest('[data-open]');
 if(openEl){e.preventDefault();openAgent(openEl.dataset.open);}
},true);
window.abNav=nav;window.abOpenAgent=openAgent;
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
  document.querySelectorAll('.topbar [data-nav], .bottomnav [data-nav], .railnav [data-nav]').forEach(b=>b.onclick=()=>nav(b.dataset.nav));
  $('#walletChip').onclick=()=>nav('pricing');
  const tick = '42 platform-owned agents ✦ Sessions ₹49 India · $4.99 USA ✦ 49 free trial credits ✦ All languages ✦ English default ✦ ';
  const tt = document.getElementById('tickerTrack');
  if (tt) tt.innerHTML = `<span>${tick.repeat(3)}</span><span>${tick.repeat(3)}</span>`;
  render();
  if('serviceWorker' in navigator && location.protocol.startsWith('http')){
    navigator.serviceWorker.register('sw.js?v=17').catch(()=>{});
  }
})();
