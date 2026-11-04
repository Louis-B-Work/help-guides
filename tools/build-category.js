// Generates am-i-eligible/index.html (the "Am I Eligible?" guide category page) so every card, list item and link is real HTML
// in the file, not injected by script. Header, footer, logo sprite and dock are reused from index.html; the Ask Carla hero is shared
// with the v2 homepage (tools/ask-hero.js). Run from the project root:  node tools/build-category.js
const fs = require("fs");
const askHero = require("./ask-hero");
const askDock = require("./ask-dock");

const BASE = "https://www.carfinance247.co.uk";
const IMG = (id, file, q = "?language_id=1") => `${BASE}/dA/${id}/asset/${file}${q}`;
const PHOTOS = {
  licence: IMG("467f6e939fa33901c0574b7c74b37222", "What%20licence%20needed%20for%20car%20finance.jpg"),
  balloon: IMG("47996887843a9acce479aceed9beb591", "Can%20I%20refinance%20my%20balloon%20payment%20on%20a%20PCP.jpg"),
  score: IMG("33b74fe5d937df4ebb9b429a2a393e7f", "What%20Credit%20Score%20is%20Needed%20for%20Car%20Finance.jpg"),
  pcp: IMG("ca0de27e4d56671aa76e24d5522d83d4", "PCP%20car%20finance%20with%20bad%20credit.jpg"),
  swap: IMG("4bc1eb4e3400aba2891f658c9184330e", "outstanding%20finance%20on%20my%20car.jpg", ""),
  def: IMG("7331ce660348aa7b6d1fa05acd211af3", "get%20car%20finance%20with%20a%20default.jpg", ""),
  ccj: IMG("b56a2a808ab9adea33d5cb618f8140d6", "Car%20Finance%20With%20a%20CCJ.jpg", ""),
  iva: IMG("2c0b998d730ce34dd0237f222b07a664", "Car%20Finance%20with%20an%20IVA.jpg", "")
};
// Placeholder photos per sub-topic until each guide has its own image.
const POOL = {
  "Application": [PHOTOS.licence, PHOTOS.balloon, PHOTOS.score],
  "Employment": [PHOTOS.licence, PHOTOS.swap, PHOTOS.pcp],
  "Benefits": [PHOTOS.score, PHOTOS.swap, PHOTOS.licence],
  "Age": [PHOTOS.pcp, PHOTOS.balloon, PHOTOS.licence],
  "Credit History": [PHOTOS.ccj, PHOTOS.def, PHOTOS.iva],
  "Address": [PHOTOS.swap, PHOTOS.licence, PHOTOS.balloon]
};

// ---- Title Case (headings and card titles are Title Case across the prototype) ----
const SMALL = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "from", "in", "into", "of", "on", "or", "the", "to", "vs", "with"]);
const cap = (w) => w.replace(/[A-Za-z]/, (c) => c.toUpperCase());
const titleCase = (t) => {
  const words = t.split(" ");
  return words.map((w, i) => {
    const afterColon = i > 0 && /[:?]$/.test(words[i - 1]);
    const parts = w.split("-").map((p, j) => {
      const bare = p.toLowerCase().replace(/[^a-z]/g, "");
      const edge = (i === 0 && j === 0) || (i === words.length - 1 && j === w.split("-").length - 1) || afterColon;
      return SMALL.has(bare) && !edge ? p.toLowerCase() : cap(p);
    });
    return parts.join("-");
  }).join(" ");
};
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const hash = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const photoFor = (g) => { const p = POOL[g.tag]; return p[hash(g.slug) % p.length]; };

// ---- Data: all 36 live "Am I Eligible?" guides with a sub-topic tag ----
const G = (slug, title, tag) => ({ slug, title, tag });
const GUIDES = [
  G("is-it-hard-to-get-accepted-for-car-finance", "Is it hard to get accepted for car finance?", "Application"),
  G("what-do-lenders-look-for-when-approving-car-finance", "What do lenders look for when approving car finance?", "Application"),
  G("how-long-does-it-take-for-car-finance-to-be-approved", "How long does it take for car finance to be approved?", "Application"),
  G("what-documents-do-i-need-for-car-finance", "What documents do I need for car finance?", "Application"),
  G("how-much-deposit-do-i-need-for-car-finance", "How Much Deposit Do I Need for Car Finance?", "Application"),
  G("a-complete-guide-to-car-finance-checks-in-the-uk", "A complete guide to car finance checks in the UK", "Application"),
  G("do-i-need-a-driving-licence-to-get-car-finance", "Do I need a driving licence to get car finance?", "Application"),
  G("can-you-get-car-finance-without-proof-of-income", "Can you get car finance without proof of income?", "Application"),
  G("car-finance-without-a-bank-account", "Car finance without a bank account", "Application"),
  G("understanding-negative-equity-car-finance", "Understanding negative equity car finance", "Application"),
  G("can-i-get-car-finance-if-i-m-self-employed", "Can I get car finance if i'm self-employed?", "Employment"),
  G("can-i-get-car-finance-with-a-new-job", "Can I get car finance with a new job?", "Employment"),
  G("can-i-get-car-finance-if-i-m-unemployed", "Can I get car finance if I'm unemployed?", "Employment"),
  G("can-you-get-car-finance-if-you-work-part-time", "Can you get car finance if you work part-time?", "Employment"),
  G("can-you-get-car-finance-as-an-agency-worker", "Can You Get Car Finance as an Agency Worker?", "Employment"),
  G("car-finance-for-teachers", "Car Finance For Teachers", "Employment"),
  G("car-finance-for-nhs-workers", "Car Finance for NHS Workers", "Employment"),
  G("car-finance-for-key-workers", "Car finance for key workers", "Employment"),
  G("car-finance-for-emergency-service-workers", "Car finance for emergency service workers", "Employment"),
  G("car-finance-for-public-sector-workers", "Car finance for public sector workers", "Employment"),
  G("car-finance-for-council-workers", "Car finance for council workers", "Employment"),
  G("car-finance-for-charity-workers", "Car finance for charity workers", "Employment"),
  G("car-finance-for-armed-forces", "Car finance for armed forces", "Employment"),
  G("car-finance-on-benefits", "Car finance on benefits", "Benefits"),
  G("car-finance-with-a-disability", "Car finance with a disability", "Benefits"),
  G("can-i-get-car-finance-on-a-carer-s-allowance", "Can I get car finance on a carer's allowance?", "Benefits"),
  G("can-i-get-car-finance-as-a-housewife-or-stay-at-home-parent", "Can I get car finance as a housewife or stay-at-home parent?", "Benefits"),
  G("car-finance-for-students", "Car finance for students", "Age"),
  G("car-finance-for-young-drivers", "Car finance for young drivers", "Age"),
  G("at-what-age-can-you-get-car-finance", "At What Age Can You Get Car Finance?", "Age"),
  G("refused-car-finance", "Refused car finance", "Credit History"),
  G("car-finance-with-a-ccj", "Car Finance With a CCJ", "Credit History"),
  G("bankruptcy-and-car-finance-explained", "Bankruptcy and car finance explained", "Credit History"),
  G("can-you-get-car-finance-without-3-years-address-history", "Can you get car finance without 3 years address history?", "Address"),
  G("can-i-get-car-finance-if-i-ve-recently-moved", "Can I get car finance if I’ve recently moved?", "Address"),
  G("can-i-get-car-finance-in-northern-ireland", "Can I get car finance in Northern Ireland?", "Address")
];
// The four topic groups the guides are listed under. How you are employed (self-employed, new job...) is kept apart from what you do
// (teacher, NHS worker...), so someone looking for their profession finds it in one obvious place.
const PROFESSIONS = new Set(["car-finance-for-teachers", "car-finance-for-nhs-workers", "car-finance-for-key-workers", "car-finance-for-emergency-service-workers",
  "car-finance-for-public-sector-workers", "car-finance-for-council-workers", "car-finance-for-charity-workers", "car-finance-for-armed-forces"]);
const GROUPS = [
  { id: "application", name: "Application process", icon: "doc", text: "What lenders check, the documents you need and how long approval takes." },
  { id: "employment", name: "Employment status", icon: "briefcase", text: "Self-employed, part-time, a new job, agency work or between jobs." },
  { id: "profession", name: "Your job or profession", icon: "badge", text: "Teachers, NHS staff, key workers, emergency services, the armed forces and more." },
  { id: "personal", name: "Personal circumstances", icon: "person", text: "Benefits, disability and carers, plus age, credit history and where you live." }
];
const groupOf = (g) => PROFESSIONS.has(g.slug) ? GROUPS[2] : g.tag === "Application" ? GROUPS[0] : g.tag === "Employment" ? GROUPS[1] : GROUPS[3];
GUIDES.forEach((g) => { g.group = groupOf(g); });
GROUPS.forEach((gr) => { gr.guides = GUIDES.filter((g) => g.group === gr); });
const bySlug = Object.fromEntries(GUIDES.map((g) => [g.slug, g]));

// Most helpful: ranked placeholders. Replace with the usage ranking used for the homepage carousel.
const POPULAR = [
  ["is-it-hard-to-get-accepted-for-car-finance", "What really decides a yes or a no, and the quick wins that can improve your chances before you apply."],
  ["what-do-lenders-look-for-when-approving-car-finance", "Income, affordability, credit history and stability: the checks lenders run and how much each one counts."],
  ["how-long-does-it-take-for-car-finance-to-be-approved", "A realistic timeline from application to decision, and what can speed things up or hold them back."],
  ["can-i-get-car-finance-if-i-m-self-employed", "How lenders assess variable income, and the proof of earnings that strengthens a self-employed application."],
  ["car-finance-on-benefits", "Which benefits lenders can count as income, and how affordability is worked out when you are not employed."],
  ["refused-car-finance", "Turned down? The common reasons for a refusal, and what to do next without harming your credit file."]
].map(([slug, summary]) => ({ ...bySlug[slug], summary }));

const CATEGORY = {
  name: "Am I Eligible?",
  intro: "What lenders check, and how to improve your chances: from income and employment to age, address and credit.",
  metaTitle: "Am I Eligible for Car Finance? Eligibility Guides | Car Finance 247",
  metaDescription: "Find out if you can get car finance. Guides on what lenders look for, documents, approval times, self-employed, benefits, age and credit history."
};
const OTHERS = [
  ["Choosing a Vehicle", "car", "/guide/choosing-a-vehicle", "Picking the right car, age and mileage limits, dealer or private sale.", 35],
  ["Finance Options", "doc", "/guide/finance-options", "PCP, hire purchase, leasing and how each one works.", 47],
  ["Looking to Upgrade", "swap", "/guide/looking-to-upgrade", "Swapping, part exchanging or settling your current finance.", 9],
  ["My Credit", "gauge", "/guide/my-credit", "Credit scores, defaults, CCJs and how they affect your options.", 19]
];
// Outline icons (24x24, stroke), the same style as the homepage category cards
const ICON = {
  doc: '<path d="M6 3h8l5 5v12a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z"/><path d="M14 3v5h5M8.5 13h7M8.5 16.5h5"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M3 13h18"/>',
  person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6"/>',
  badge: '<path d="M12 3l7 3v5c0 4.5-3 8-7 9.5C8 19 5 15.5 5 11V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
  car: '<path d="M5 11l1.6-4.4A2 2 0 018.5 5h7a2 2 0 011.9 1.6L19 11"/><rect x="3" y="11" width="18" height="6" rx="1.5"/><circle cx="7.5" cy="14" r=".6"/><circle cx="16.5" cy="14" r=".6"/><path d="M6 17v2M18 17v2"/>',
  swap: '<path d="M4 9h14l-3-3M20 15H6l3 3"/>',
  gauge: '<path d="M4 17a9 9 0 1116 0"/><path d="M12 14l4-5"/><circle cx="12" cy="14" r="1"/>'
};
const svg = (name, cls) => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

// ---- Ask Carla, narrowed to eligibility (read by assets/ai-search.js). Placeholder answers until the real assistant is connected. ----
const liveUrl = (g) => `${BASE}/guide/${g.slug}`;
const APPLY_URL = "https://apply.carfinance247.co.uk/";
const ANSWERS = [
  { k: ["self-employed", "self employed", "freelance", "contractor", "sole trader"],
    a: "Yes, being self-employed doesn't rule you out. Lenders usually look at your income over a longer period, so proof such as tax returns or bank statements helps.",
    guides: ["can-i-get-car-finance-if-i-m-self-employed", "can-you-get-car-finance-without-proof-of-income", "what-documents-do-i-need-for-car-finance"] },
  { k: ["benefit", "universal credit", "pip", "disability", "disabled", "carer"],
    a: "Some benefits can count towards affordability. Which ones, and how much, depends on the lender, so check the guide that matches your situation.",
    guides: ["car-finance-on-benefits", "car-finance-with-a-disability", "can-i-get-car-finance-on-a-carer-s-allowance"] },
  { k: ["lenders look", "look for", "what decides", "chances", "hard to get", "eligib", "accepted", "approve"],
    a: "Lenders check your income and affordability, your credit history, how stable your job and address are, and your ID. No single thing decides it.",
    guides: ["what-do-lenders-look-for-when-approving-car-finance", "is-it-hard-to-get-accepted-for-car-finance", "a-complete-guide-to-car-finance-checks-in-the-uk"] },
  { k: ["how long", "how quickly", "approval time", "decision"],
    a: "A decision can take minutes once your details are checked, but it can take longer if the lender needs documents from you.",
    guides: ["how-long-does-it-take-for-car-finance-to-be-approved", "what-documents-do-i-need-for-car-finance"] },
  { k: ["new job", "probation", "part time", "part-time", "agency", "zero hours", "unemployed", "no job", "not working"],
    a: "A new, part-time or agency job can still work. Lenders look at how reliable your income is, so what you earn and how long you've been earning it both matter.",
    guides: ["can-i-get-car-finance-with-a-new-job", "can-you-get-car-finance-if-you-work-part-time", "can-you-get-car-finance-as-an-agency-worker", "can-i-get-car-finance-if-i-m-unemployed"] },
  { k: ["deposit"],
    a: "A deposit isn't always needed, but putting some down can lower your monthly cost and improve your chances.",
    guides: ["how-much-deposit-do-i-need-for-car-finance", "what-do-lenders-look-for-when-approving-car-finance"] },
  { k: ["document", "licence", "license", "proof", "bank account", "payslip"],
    a: "You'll usually need ID, proof of address and proof of income, and a driving licence for most applications. The guides below cover what's needed in each case.",
    guides: ["what-documents-do-i-need-for-car-finance", "do-i-need-a-driving-licence-to-get-car-finance", "can-you-get-car-finance-without-proof-of-income", "car-finance-without-a-bank-account"] },
  { k: ["ccj", "bankrupt", "refused", "declined", "rejected", "turned down", "credit history", "bad credit", "poor credit", "default"],
    a: "Past credit problems make approval harder, but they don't always rule it out. Lenders look at how recent they are and how your finances look now.",
    guides: ["refused-car-finance", "car-finance-with-a-ccj", "bankruptcy-and-car-finance-explained"] },
  { k: ["what age", "how old", "young driver", "student", "18 year", "under 21", "too young"],
    a: "You need to be 18 or over. Younger drivers and students can still be accepted, though income and credit history count for more.",
    guides: ["at-what-age-can-you-get-car-finance", "car-finance-for-young-drivers", "car-finance-for-students"] },
  { k: ["moved", "address", "northern ireland", "3 years", "three years"],
    a: "A short address history isn't an automatic no. Lenders check where you've lived, so recent moves can be explained and supported.",
    guides: ["can-i-get-car-finance-if-i-ve-recently-moved", "can-you-get-car-finance-without-3-years-address-history", "can-i-get-car-finance-in-northern-ireland"] },
  { k: ["negative equity"],
    a: "Negative equity means you owe more on your current car than it is worth. It can still be possible to move to a new car, with the gap affecting the cost.",
    guides: ["understanding-negative-equity-car-finance"] },
  { k: ["housewife", "stay at home", "stay-at-home", "homemaker"],
    a: "Lenders look at household income and affordability, so being a stay-at-home parent doesn't have to stop you applying.",
    guides: ["can-i-get-car-finance-as-a-housewife-or-stay-at-home-parent"] },
  { k: ["nhs", "teacher", "key worker", "armed forces", "emergency", "council", "charity", "public sector", "nurse"],
    a: "There are guides for specific professions, covering how lenders view your job and what to have ready.",
    guides: ["car-finance-for-nhs-workers", "car-finance-for-teachers", "car-finance-for-key-workers", "car-finance-for-armed-forces"] }
];
const AI_CONFIG = {
  suggestions: [
    "Can I get car finance if I'm self-employed?",
    "Can I get car finance on benefits?",
    "What do lenders look for?",
    "Can I get car finance with a new job?",
    "How much deposit do I need?",
    "Can I get car finance with a CCJ?",
    "At what age can I get car finance?",
    "Can I get car finance if I've recently moved?"
  ],
  answers: ANSWERS,
  questions: [
    ...["Can I get car finance if I'm self-employed?", "Can I get car finance on benefits?", "What do lenders look for?", "Can I get car finance with a new job?", "How much deposit do I need?", "Can I get car finance with a CCJ?", "At what age can I get car finance?", "Can I get car finance if I've recently moved?"],
    "Can I get car finance if I'm unemployed?", "Can I get car finance as a student?", "Do I need a driving licence to get car finance?", "What documents do I need for car finance?",
    "Can I get car finance without proof of income?", "Can I get car finance with a part-time job?", "Can I get car finance as an agency worker?", "Can I get car finance with a disability?",
    "What is negative equity?", "Can I get car finance as a teacher?", "Can I get car finance in Northern Ireland?", "How long does car finance approval take?"
  ],
  guides: GUIDES.map((g) => ({ t: titleCase(g.title), u: liveUrl(g) })),
  fallback: "I can help with questions about whether you'll be accepted for car finance. Try asking about income, employment, age, benefits or credit history.",
  fallbackLinks: [{ href: `${BASE}/guides`, text: "Browse all guides" }],
  checkLink: { href: APPLY_URL, text: "Check my eligibility" },
  others: {
    credit: { name: "My Credit", u: `${BASE}/guide/my-credit` },
    comparing: { name: "Finance Options", u: `${BASE}/guide/finance-options` },
    existing: { name: "Looking to Upgrade", u: `${BASE}/guide/looking-to-upgrade` },
    choosing: { name: "Choosing a Vehicle", u: `${BASE}/guide/choosing-a-vehicle` }
  }
};
ANSWERS.forEach((a) => a.guides.forEach((s) => { if (!bySlug[s]) throw new Error("answer points at an unknown guide: " + s); }));

// ---- Assemble from index.html ----
const index = fs.readFileSync("index.html", "utf8");
const pick = (re, what) => { const m = index.match(re); if (!m) throw new Error("index.html: could not find " + what); return m[0]; };
const header = pick(/<header[\s\S]*?<\/header>/, "header");
const footer = pick(/<footer[\s\S]*?<\/footer>/, "footer");
const sprite = pick(/<svg width="0" height="0"[\s\S]*?<\/svg>/, "svg sprite");
const dock = askDock({ label: "car finance eligibility" });
let head = pick(/<head>[\s\S]*?<\/head>/, "head");

const chev = `<svg class="inline-block w-3 h-3 ml-1 -mt-0.5" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 2l4 4-4 4"/></svg>`;

const ld = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "CollectionPage", name: CATEGORY.name, url: `${BASE}/guide/am-i-eligible`, description: CATEGORY.metaDescription,
      publisher: { "@type": "Organization", name: "Car Finance 247", url: BASE } },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: BASE + "/" },
      { "@type": "ListItem", position: 2, name: "Help & Guides", item: BASE + "/guides" },
      { "@type": "ListItem", position: 3, name: CATEGORY.name, item: `${BASE}/guide/am-i-eligible` }] },
    { "@type": "ItemList", name: "Most helpful guides", itemListElement: POPULAR.map((g, i) => ({ "@type": "ListItem", position: i + 1, name: titleCase(g.title), url: liveUrl(g) })) },
    { "@type": "ItemList", name: `All ${GUIDES.length} Am I Eligible guides`, itemListElement: GUIDES.map((g, i) => ({ "@type": "ListItem", position: i + 1, name: titleCase(g.title), url: liveUrl(g) })) }
  ]
};
// This page has one design (the redesign in today's brand), so there is no switch: no cog, no redesign-brand stylesheet, no design script.
head = head
  .replace(/<script>try\{var p=new URLSearchParams[\s\S]*?<\/script>\n?/, "")
  .replace(/<link rel="stylesheet" href="assets\/redesign\.css">\n?/, "")
  .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(CATEGORY.metaTitle)}</title>`)
  .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(CATEGORY.metaDescription)}">`)
  .replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${BASE}/guide/am-i-eligible">`)
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">\n${JSON.stringify(ld, null, 2)}\n</script>`);

const hero = askHero({
  top: `      <nav aria-label="Breadcrumb" class="text-sm mb-3"><a href="../v2/" class="underline hover:no-underline">Help &amp; Advice</a> <span aria-hidden="true" class="mx-1">&rsaquo;</span> <span>${esc(CATEGORY.name)}</span></nav>
      <h1 id="page-title" class="text-4xl md:text-5xl font-bold leading-tight">${esc(CATEGORY.name)}</h1>
      <p class="mt-3 text-sm max-w-[26rem] mx-auto text-white/90">${esc(CATEGORY.intro)}</p>`,
  label: "car finance eligibility",
  sentence: "Carla, our AI assistant, can help you work out whether you&rsquo;re likely to be accepted and what lenders look for.",
  below: `
      <div class="mt-8">
        <p class="text-sm text-white/90">Ready to find out for yourself?</p>
        <a href="${APPLY_URL}" class="inline-block mt-3 bg-teal text-dark-1 font-bold rounded-md px-6 py-3 hover:brightness-95">Check my eligibility${chev}</a>
      </div>`
});

// Topic cards: one per group, each jumping to its list further down the page
const groupCards = GROUPS.map((gr) => `        <li><a href="#${gr.id}" class="cat-tile">${svg(gr.icon, "cat-ico")}<div class="cat-body"><h3 class="cat-name">${esc(gr.name)}</h3><p class="cat-desc">${esc(gr.text)}</p><span class="cat-count">${gr.guides.length} guides &darr;</span></div></a></li>`).join("\n");

const cards = POPULAR.map((g) => `        <article class="relative shrink-0 w-[calc((100%-3rem)/3)] max-md:w-[85%] bg-white border border-[#E6D5FB]" data-rank="${POPULAR.indexOf(g) + 1}">
          <img src="${photoFor(g)}" alt="" loading="lazy" class="w-full aspect-[16/9] object-cover">
          <div class="p-4 pb-6"><span class="inline-block bg-[#E6D5FB] text-dark-1 text-sm px-3 py-1">${esc(g.tag)}</span>
            <h3 class="font-bold mt-3"><a href="${liveUrl(g)}" class="hover:underline after:absolute after:inset-0">${esc(titleCase(g.title))}</a></h3>
            <p class="mt-2 text-sm">${esc(g.summary)}</p></div>
        </article>`).join("\n");

// Every guide, grouped under its topic, all visible: no filter, no pager. Two columns on desktop, reading down each column.
const groupLists = GROUPS.map((gr) => `      <section id="${gr.id}" aria-labelledby="${gr.id}-h" class="scroll-mt-6">
        <h3 id="${gr.id}-h" class="flex items-center gap-3 text-2xl font-bold">${svg(gr.icon, "w-8 h-8 shrink-0 text-primary")}${esc(gr.name)} <span class="text-base font-semibold text-gray-600">(${gr.guides.length})</span></h3>
        <ul class="mt-3 md:columns-2 md:gap-x-10">
${gr.guides.map((g) => `          <li class="break-inside-avoid border-b border-gray-200">
            <a href="${liveUrl(g)}" class="flex items-center gap-4 py-3 hover:bg-tint/60">
              <span class="flex-1 min-w-0 font-semibold text-gray-900">${esc(titleCase(g.title))}</span>
              <span class="text-primary text-xl" aria-hidden="true">&rarr;</span>
            </a>
          </li>`).join("\n")}
        </ul>
      </section>`).join("\n");

const otherCards = OTHERS.map(([name, icon, href, text, n]) => `        <li><a href="${BASE}${href}" class="cat-tile">${svg(icon, "cat-ico")}<div class="cat-body"><h3 class="cat-name">${esc(name)}</h3><p class="cat-desc">${esc(text)}</p><span class="cat-count">${n} guides &rarr;</span></div></a></li>`).join("\n");

const START = [
  ["Car Finance Explained", "Buying a car is one of the few major purchases you’ll make in your life, so it’s important to do it right. Learn more about car finance here.", PHOTOS.pcp, "/guide/finance-options"],
  ["How Car Finance Works", "Not sure how car finance works and what will be expected from you? Learn everything about the process and what you’ll be expected to do here.", PHOTOS.licence, "/guide/finance-options"]
].map(([t, text, img, href]) => `        <article class="relative flex bg-cardbg hover:shadow-md transition-shadow">
          <img src="${img}" alt="" loading="lazy" class="w-1/3 md:w-1/4 shrink-0 object-cover">
          <div class="flex-1 min-w-0 p-4 md:p-5"><h3 class="font-bold"><a href="${BASE}${href}" class="hover:underline after:absolute after:inset-0">${esc(t)}</a></h3><p class="mt-1 text-sm max-md:line-clamp-3">${esc(text)}</p><span class="mt-2 inline-block text-sm font-semibold text-primary" aria-hidden="true">Explore Finance Options &rarr;</span></div>
        </article>`).join("\n");

const body = `<body class="bg-white antialiased">

${header}

<main>
${hero}

  <!-- Browse by topic: icon cards that jump to the lists below -->
  <section class="px-4 py-12" aria-labelledby="topics-h">
    <div class="max-w-screen-lg mx-auto">
      <h2 id="topics-h" class="text-3xl font-bold">Browse Eligibility Guides by Topic</h2>
      <p class="mt-2 text-gray-700">Pick a topic to jump to its guides.</p>
      <ul class="cat-grid cat-grid-4">
${groupCards}
      </ul>
    </div>
  </section>

  <!-- Most helpful: every card is in the HTML with a real link; the carousel only scrolls what is already there -->
  <section class="band-tint px-4 py-12" aria-labelledby="helpful-h">
    <div class="max-w-screen-lg mx-auto" data-carousel>
      <h2 id="helpful-h" class="text-3xl font-bold">Most Helpful Guides</h2>
      <p class="mt-2 mb-5 text-gray-700">The guides customers come back to most often when they&rsquo;re sorting out an issue.</p>
      <div data-track class="hscroll flex gap-6 overflow-x-auto pb-2">
${cards}
      </div>
      <div data-controls class="flex items-center justify-between mt-4"></div>
    </div>
  </section>

  <!-- All ${GUIDES.length} guides, grouped by topic. Nothing is hidden or paged. -->
  <section id="all-guides" class="px-4 py-12" aria-labelledby="all-h">
    <div class="max-w-screen-lg mx-auto">
      <h2 id="all-h" class="text-3xl font-bold">All ${GUIDES.length} Guides</h2>
      <p class="mt-2 text-gray-700">Every guide in this section, grouped by topic.</p>
      <div class="mt-8 space-y-10">
${groupLists}
      </div>
    </div>
  </section>

  <!-- Other guide categories -->
  <section class="band-tint px-4 py-12" aria-labelledby="cross-h">
    <div class="max-w-screen-lg mx-auto">
      <h2 id="cross-h" class="text-3xl font-bold">Explore Other Guide Categories</h2>
      <ul class="cat-grid cat-grid-4">
${otherCards}
      </ul>
    </div>
  </section>

  <!-- Get started -->
  <section class="px-4 py-12" aria-labelledby="start-h">
    <div class="max-w-4xl mx-auto">
      <h2 id="start-h" class="text-3xl font-bold text-center mb-6">Get Started with Car Finance</h2>
      <div class="grid grid-cols-1 gap-4">
${START}
      </div>
    </div>
  </section>

  <!-- Contact CTA: sits directly above the footer navigation -->
  <section id="help-cta" class="band-tint px-4 py-12 text-center">
    <h2 class="text-2xl font-bold">Can’t Find the Right Answer?</h2>
    <p class="mt-1 text-gray-700">Our Manchester based team is ready to help you.</p>
    <a href="${BASE}/contact-us" class="inline-block mt-4 bg-teal text-dark-1 font-bold rounded-md px-6 py-3 hover:brightness-95">Get in touch${chev}</a>
    <p class="mt-4 text-xs text-gray-600">Representative 19.5% APR.<br>Car Finance 247 Limited is a credit broker, not a lender.</p>
  </section>
</main>

${footer}

${sprite}

${dock}

<script>window.CF247_AI_CONFIG = ${JSON.stringify(AI_CONFIG)};</script>
<script src="assets/guides.js"></script>
<script src="assets/ai-search.js"></script>
<script src="assets/page.js"></script>
</body>
</html>
`;

// The page is served at /am-i-eligible/, one level below the site root, so shared assets are referenced with ../
const OUT_DIR = "am-i-eligible";
const html = `<!doctype html>
<html lang="en-GB" data-design="current">
${head}
${body}`
  .replace(/(href|src)="assets\//g, '$1="../assets/')
  .replace(/href="\.\/"/g, 'href="../"');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(`${OUT_DIR}/index.html`, html);
console.log(`${OUT_DIR}/index.html written: ${POPULAR.length} helpful cards, ${GUIDES.length} guides in ${GROUPS.length} groups (${GROUPS.map((g) => g.guides.length).join(" + ")})`);
