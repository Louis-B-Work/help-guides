// Builds v2/index.html: the second redesign of the guides homepage (Ask Carla hero, videos first, category cards, Most Helpful guides,
// Recently Updated in two columns, tinted section bands). Head, header, footer, sprite, sticky dock, videos, calculators, CTA, the
// popular cards (shown as Most Helpful) and the recent cards are taken from index.html, so run tools/build-home.js first.   Run from the project root:  node tools/build-v2.js
const fs = require("fs");

const index = fs.readFileSync("index.html", "utf8");
const pick = (re, what) => { const m = index.match(re); if (!m) throw new Error("index.html: could not find " + what); return m[0]; };
const BASE = "https://www.carfinance247.co.uk";

const head = pick(/<head>[\s\S]*?<\/head>/, "head")
  .replace(/<title>[\s\S]*?<\/title>/, "<title>Car Finance Guides (v2) | Help, Advice &amp; Guides | Car Finance 247</title>")
  .replace(/<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex">')
  .replace('href="assets/', 'href="../assets/');
const header = pick(/<header[\s\S]*?<\/header>/, "header");
const footer = pick(/<footer[\s\S]*?<\/footer>/, "footer");
const sprite = pick(/<svg width="0" height="0"[\s\S]*?<\/svg>/, "svg sprite");
const dock = pick(/<!-- Sticky AI dock[\s\S]*?(?=<script src="assets\/guides\.js">)/, "AI dock");
const videos = pick(/<section class="px-4 pb-12" aria-labelledby="video-h">[\s\S]*?<\/section>/, "video section")
  .replace('class="px-4 pb-12"', 'class="band-tint px-4 py-12"');
const calcs = pick(/<section class="px-4 pb-14" aria-labelledby="calc-h">[\s\S]*?<\/section>/, "calculators section")
  .replace('class="px-4 pb-14"', 'class="band-tint px-4 py-12"');
const cta = pick(/<section id="help-cta"[\s\S]*?<\/section>/, "CTA section");

// Recently updated: the first 8 cards from the homepage, 4 per column
const recentHtml = pick(/<!-- build:recent -->[\s\S]*?<!-- \/build:recent -->/, "recent cards");
const items = recentHtml.match(/<li class="[^"]*">[\s\S]*?<\/li>/g).slice(0, 8);
const column = (list, attrs) => `<ul ${attrs}>\n${list.map((li, i) => li.replace(/^<li class="[^"]*">/, `<li class="${i === list.length - 1 ? "" : "border-b border-gray-200"}">`)).join("\n")}\n        </ul>`;

// Most helpful: the 9 guides the homepage features (placeholder ranking until real usage data is available), as the same carousel cards
const popularHtml = pick(/<!-- build:popular -->[\s\S]*?<!-- \/build:popular -->/, "popular cards");
const helpfulCards = popularHtml.match(/<article[\s\S]*?<\/article>/g).map((a) => a.replace("bg-cardbg", "bg-white border border-[#E6D5FB]"));
const text = (s) => s.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&rsquo;/g, "’").replace(/\s+/g, " ").trim();
const linkOf = (s) => (s.match(/href="([^"]+)"/) || [])[1];
const helpful = helpfulCards.map((a) => ({ name: text(a.match(/<h3[\s\S]*?<\/h3>/)[0]), url: linkOf(a.match(/<h3[\s\S]*?<\/h3>/)[0]) }));
const recentList = items.map((li) => ({ name: text(li.replace(/<span class="new-badge[\s\S]*?<\/span>/, "").match(/<span class="block font-medium[^>]*>([\s\S]*?)<\/span>/)[1]), url: linkOf(li) }));
const columns = column(items.slice(0, 4), 'class="w-full"') + "\n        " +
  column(items.slice(4, 8), 'id="recent-more" class="w-full max-md:hidden"');

const TOPICS = [
  ["Am I Eligible", "../am-i-eligible/"],
  ["Choosing a Vehicle", BASE + "/guide/choosing-a-vehicle"],
  ["Finance Options", BASE + "/guide/finance-options"],
  ["Looking to Upgrade", BASE + "/guide/looking-to-upgrade"],
  ["My Credit", BASE + "/guide/my-credit"]
];
const pills = TOPICS.map(([t, h]) => `        <li><a href="${h}" class="hero-pill block whitespace-nowrap rounded-full font-bold text-sm px-4 py-3">${t}</a></li>`).join("\n");

const hero = `  <!-- Hero: title, Ask Carla search and topics, all on the purple -->
  <section class="hero-bg text-white pt-32 pb-20 px-4 text-center" aria-labelledby="page-title">
    <div class="max-w-3xl mx-auto">
      <h1 id="page-title" class="text-4xl md:text-5xl font-bold leading-tight">Car Finance Guides</h1>
      <p class="mt-3 text-sm max-w-[26rem] mx-auto text-white/90">Learn more about the different types of car finance, eligibility, credit scores and managing your agreement.</p>

      <div id="hero-search" class="mt-20">
        <h2 class="carla-title"><span class="sr-only">Ask Carla, our AI assistant, anything about car finance</span><span aria-hidden="true">Ask Carla <span class="carla-roll" data-ai-roll></span></span></h2>
        <form data-ai-form role="search" aria-label="Ask Carla, our AI assistant" class="relative mt-3 text-left">
          <div class="ai-field bg-white rounded-lg shadow-lg flex items-center">
            <span class="ai-badge" aria-hidden="true"><svg class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.9 5.6L19.5 9.5l-5.6 1.9L12 17l-1.9-5.6L4.5 9.5l5.6-1.9L12 2zm7 11l.9 2.6 2.6.9-2.6.9L19 20l-.9-2.6-2.6-.9 2.6-.9L19 13z"/></svg></span>
            <input data-ai-input type="text" autocomplete="off" placeholder="Type your question…" aria-label="Ask Carla anything about car finance" class="w-full bg-transparent text-dark-1 placeholder:text-gray-500 py-4 pl-[4rem] pr-28 rounded-lg outline-none focus:ring-4 focus:ring-teal/50 text-base">
            <button type="submit" class="absolute right-2 h-10 px-4 rounded-md bg-primary text-white font-bold text-sm hover:brightness-110 focus:outline-none focus:ring-4 focus:ring-teal/50">Ask Carla</button>
          </div>
          <p class="mt-3 text-sm text-center text-white">Carla can help you find the right guide, understand how car finance works and see what lenders look for.</p>
          <div data-ai-panel hidden class="ai-panel mt-3 bg-white text-dark-1 rounded-2xl shadow-xl p-5" role="region" aria-live="polite" aria-label="Carla's answer"></div>
        </form>
      </div>

      <div class="mt-10">
        <h2 class="text-sm font-semibold uppercase tracking-wide text-white/90">Or browse by topic</h2>
        <ul class="hero-topics mt-4">
${pills}
        </ul>
        <p class="mt-5"><a href="${BASE}/guides" class="inline-flex items-center gap-1 text-white font-semibold text-sm underline hover:no-underline">See all guides <svg class="w-3 h-3" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 2l4 4-4 4"/></svg></a></p>
      </div>
    </div>
  </section>`;

// Category cards (icon, name, one-line description, live guide count). Descriptions are placeholders.
const ICON = {
  person: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 9.5l2 2 3.5-4"/>',
  car: '<path d="M5 11l1.6-4.4A2 2 0 018.5 5h7a2 2 0 011.9 1.6L19 11"/><rect x="3" y="11" width="18" height="6" rx="1.5"/><circle cx="7.5" cy="14" r=".6"/><circle cx="16.5" cy="14" r=".6"/><path d="M6 17v2M18 17v2"/>',
  doc: '<path d="M6 3h8l5 5v12a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z"/><path d="M14 3v5h5M8.5 13h7M8.5 16.5h5"/>',
  swap: '<path d="M4 9h14l-3-3M20 15H6l3 3"/>',
  gauge: '<path d="M4 17a9 9 0 1116 0"/><path d="M12 14l4-5"/><circle cx="12" cy="14" r="1"/>'
};
const CATEGORIES = [
  ["Am I Eligible", "person", "Who can get car finance, and what lenders check.", 36, TOPICS[0][1]],
  ["Choosing a Vehicle", "car", "Picking the right car, age and mileage limits, dealer or private sale.", 35, TOPICS[1][1]],
  ["Finance Options", "doc", "PCP, hire purchase, leasing and how each one works.", 47, TOPICS[2][1]],
  ["Looking to Upgrade", "swap", "Swapping, part exchanging or settling your current finance.", 9, TOPICS[3][1]],
  ["My Credit", "gauge", "Credit scores, defaults, CCJs and how they affect your options.", 19, TOPICS[4][1]]
];
const cats = CATEGORIES.map(([name, icon, text, n, href]) => `        <li><a href="${href}" class="cat-tile"><svg class="cat-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[icon]}</svg><div class="cat-body"><h3 class="cat-name">${name}</h3><p class="cat-desc">${text}</p><span class="cat-count">${n} guides &rarr;</span></div></a></li>`).join("\n");
const categories = `  <!-- Browse by category: icon cards -->
  <section class="px-4 py-12" aria-labelledby="cat-h">
    <div class="max-w-screen-lg mx-auto">
      <h2 id="cat-h" class="text-3xl font-bold">Browse Guides by Category</h2>
      <p class="mt-2 text-gray-700">Pick a category to see every guide in it.</p>
      <ul class="cat-grid">
${cats}
      </ul>
    </div>
  </section>`;

const helpfulSection = `  <!-- Most helpful: guides customers use most often when sorting out an issue (carousel, 3 visible) -->
  <section class="band-tint px-4 py-12" aria-labelledby="helpful-h">
    <div class="max-w-screen-lg mx-auto" data-carousel>
      <h2 id="helpful-h" class="text-3xl font-bold">Most Helpful Guides</h2>
      <p class="mt-2 mb-5 text-gray-700">The guides customers come back to most often when they&rsquo;re sorting out an issue.</p>
      <div data-track class="hscroll flex gap-6 overflow-x-auto pb-2">
${helpfulCards.join("\n")}
      </div>
      <div data-controls class="flex items-center justify-between mt-4"></div>
    </div>
  </section>`;

// Structured data describes what is on this page: the categories, the most helpful guides and the recently updated guides
const live = (u) => u.replace(/^\.\.\/am-i-eligible\/$/, BASE + "/guide/am-i-eligible");
const itemList = (name, list) => ({ "@type": "ItemList", name, itemListElement: list.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, url: live(x.url) })) });
const ld = { "@context": "https://schema.org", "@graph": [
  { "@type": "CollectionPage", name: "Car Finance Guides", url: BASE + "/guides", publisher: { "@type": "Organization", name: "Car Finance 247", url: BASE } },
  { "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: BASE + "/" },
    { "@type": "ListItem", position: 2, name: "Help & Guides", item: BASE + "/guides" } ] },
  itemList("Guide categories", CATEGORIES.map(([name, , , , href]) => ({ name, url: href }))),
  itemList("Most helpful guides", helpful),
  itemList("Recently updated guides", recentList)
] };
const ldScript = `<script type="application/ld+json">\n${JSON.stringify(ld, null, 2)}\n</script>`;

const recent = `  <!-- Recently updated: 2 columns on desktop; on phones the second column opens with a button -->
  <section class="px-4 py-12" aria-labelledby="recent-h">
    <div class="max-w-screen-lg mx-auto">
      <h2 id="recent-h" class="text-3xl font-bold mb-4">Recently Updated</h2>
      <div id="recent-track" class="md:grid md:grid-cols-2 md:gap-x-10">
        ${columns}
      </div>
      <button type="button" data-more-btn aria-controls="recent-more" aria-expanded="false" class="pg-btn md:hidden mt-4 w-full">Show 4 more</button>
    </div>
  </section>`;

const html = `<!doctype html>
<html lang="en-GB" data-design="current">
${head.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, () => ldScript)}
<body class="bg-white antialiased">

<!-- Header -->
${header}

<main>
${hero}

  <!-- Video guides first -->
${videos}

${categories}

${helpfulSection}

${recent}

  <!-- Calculators -->
${calcs}

  <!-- Contact CTA -->
  ${cta}
</main>

${footer}

${sprite}

${dock}<script src="../assets/guides.js"></script>
<script src="../assets/ai-search.js"></script>
<script src="../assets/page.js"></script>
</body>
</html>
`;
fs.mkdirSync("v2", { recursive: true });
fs.writeFileSync("v2/index.html", html);
console.log("v2/index.html written: " + items.length + " recent cards, " + html.length + " bytes");
