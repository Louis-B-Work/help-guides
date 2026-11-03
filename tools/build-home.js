// Writes the "Most Popular" and "Recently Updated" cards into index.html as real HTML (so every link is in the page source,
// not added by script) and makes every site link absolute so it works on the prototype's host.
// Run from the project root:  node tools/build-home.js
const fs = require("fs");

const BASE = "https://www.carfinance247.co.uk";
global.window = {};
eval(fs.readFileSync("assets/guides.js", "utf8"));
const { GUIDES, TOPIC_IMAGES } = global.window;

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const SMALL = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "from", "in", "into", "of", "on", "or", "the", "to", "vs", "with"]);
const titleCase = (t) => {
  const words = t.split(" ");
  return words.map((w, i) => {
    const bare = w.toLowerCase().replace(/[^a-z]/g, "");
    const afterColon = i > 0 && /[:?]$/.test(words[i - 1]);
    if (SMALL.has(bare) && i > 0 && i < words.length - 1 && !afterColon) return w.toLowerCase();
    return w.replace(/[A-Za-z]/, (c) => c.toUpperCase());
  }).join(" ");
};
const photoFor = (g) => {
  const pool = TOPIC_IMAGES[g.topic];
  let h = 0;
  for (const c of g.t) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return pool[h % pool.length];
};

const CATEGORY = { accepted: "Am I Eligible", choosing: "Choosing a Vehicle", comparing: "Finance Options", existing: "Looking to Upgrade", credit: "My Credit" };
const AUTHORS = { "louis-rix": "Louis Rix", "louise-haines": "Louise Haines", "matthew-evans": "Matthew Evans" };
const authorLink = (slug) => `<a href="${BASE}/author/${slug}" class="relative z-10 text-primary font-semibold hover:underline">${AUTHORS[slug]}</a>`;

// ---- Most popular: the 9 guides to feature. Placeholder ranking until the traffic / deal-volume feed is available. ----
// Authors and descriptions are the live ones from each guide page.
const POPULAR = [
  ["is-it-hard-to-get-accepted-for-car-finance", "Is it hard to get accepted for car finance?", "accepted", "matthew-evans", "The common reasons for rejection, and tips to improve your chances of getting approved."],
  ["what-do-lenders-look-for-when-approving-car-finance", "What do lenders look for when approving car finance?", "accepted", "louis-rix", "What lenders check before approving you: credit score, affordability, employment, ID and the vehicle."],
  ["what-credit-score-is-needed-for-car-finance", "What credit score is needed for car finance?", "credit", "louis-rix", "How your credit score affects your chances of approval."],
  ["can-i-get-pcp-car-finance-with-bad-credit", "Can I get PCP car finance with bad credit?", "credit", "louis-rix", "Whether PCP is possible with bad credit and what lenders may consider."],
  ["can-you-swap-a-car-on-finance", "Can you swap a car on finance?", "comparing", "louis-rix", "How swapping, trading in or part exchanging works when you still owe finance."],
  ["car-finance-with-a-default", "Car finance with a default", "credit", "louise-haines", "It is harder and rates are usually higher, but here is how to improve your chances."],
  ["car-finance-on-benefits", "Car finance on benefits", "accepted", "louis-rix", "Which benefits we could accept, how affordability works and tips for your application."],
  ["hire-purchase-vs-leasing", "Hire purchase vs leasing", "comparing", "louis-rix", "The key differences in cost, ownership and flexibility, to help you pick the right option."],
  ["can-you-get-car-finance-on-an-older-car", "Can you get car finance on an older car?", "choosing", "louis-rix", "Whether you can finance an older car and the age limits or conditions lenders impose."]
];
const popular = POPULAR.map(([slug, title, topic, author, text]) => `        <article class="relative shrink-0 w-[calc((100%-3rem)/3)] max-md:w-[85%] bg-cardbg">
          <img src="${photoFor({ t: title, topic })}" alt="" loading="lazy" class="w-full aspect-[16/9] object-cover">
          <div class="p-4 pb-6"><span class="inline-block bg-[#E6D5FB] text-dark-1 text-sm px-3 py-1">${CATEGORY[topic]}</span>
            <h3 class="font-bold mt-3"><a href="${BASE}/guide/${slug}" class="hover:underline after:absolute after:inset-0">${esc(titleCase(title))}</a></h3>
            <p class="mt-2 text-sm">${esc(text)}</p>
            <p class="mt-3 text-sm text-gray-600">By ${authorLink(author)}</p></div>
        </article>`).join("\n");

// ---- Recently updated: the 9 newest guides, three per page. Dates are placeholders (offsets from today) until fed from the CMS. ----
const DAY = 86400000;
const OFFSETS = [2, 4, 8, 11, 15, 19, 24, 30, 36];
const today = new Date();
const dateOf = (n) => new Date(today.getTime() - n * DAY);
const iso = (d) => d.toISOString().slice(0, 10);
const nice = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const recentGuides = [...GUIDES].sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 9);
const li = (g, n, last) => {
  const d = dateOf(OFFSETS[n]);
  const isNew = OFFSETS[n] < 7;
  return `          <li class="${last ? "" : "border-b border-gray-200"}">
            <a href="${g.u}" class="flex items-center gap-4 py-4 hover:bg-tint/60">
              <img src="${photoFor(g)}" alt="" loading="lazy" class="w-20 h-16 rounded object-cover shrink-0">
              <span class="flex-1 min-w-0">
                <span class="block font-medium text-gray-800">${esc(titleCase(g.t))}${isNew ? ' <span class="new-badge ml-1 align-middle text-xs bg-[#D8F0E3] text-[#1d6b45] px-2 py-0.5 rounded">New</span>' : ""}</span>
                <span class="flex flex-wrap items-center gap-2 mt-1 text-sm text-gray-500"><span class="tag-chip" style="margin-top:0">${CATEGORY[g.topic]}</span><span>Updated <time datetime="${iso(d)}">${nice(d)}</time></span></span>
              </span>
              <span class="text-gray-500 text-xl" aria-hidden="true">&rsaquo;</span>
            </a>
          </li>`;
};
let recent = "";
for (let i = 0; i < recentGuides.length; i += 3) {
  const slice = recentGuides.slice(i, i + 3);
  recent += `        <ul class="w-full shrink-0">\n${slice.map((g, k) => li(g, i + k, k === slice.length - 1)).join("\n")}\n        </ul>\n`;
}

// ---- Write into index.html between markers (added on the first run) ----
let html = fs.readFileSync("index.html", "utf8");
const put = (name, open, body) => {
  const start = `<!-- build:${name} -->`, end = `<!-- /build:${name} -->`;
  if (!html.includes(start)) {
    const i = html.indexOf(open);
    if (i < 0) throw new Error("anchor not found: " + name);
    const from = i + open.length;
    const to = html.indexOf(name === "popular" ? "      </div>\n      <div data-controls" : "</div>\n        <div data-controls", from);
    if (to < 0) throw new Error("end not found: " + name);
    html = html.slice(0, from) + `\n${start}\n${end}\n` + html.slice(to);
  }
  const a = html.indexOf(start) + start.length, b = html.indexOf(end);
  html = html.slice(0, a) + "\n" + body + (body.endsWith("\n") ? "" : "\n") + html.slice(b);
};
put("popular", '<div data-track class="hscroll flex gap-6 overflow-x-auto pb-2">', popular);
put("recent", '<div id="recent-track" data-track class="hscroll flex overflow-x-auto">', recent);
// Links to the live site must be absolute: the prototype is not served from the site root.
html = html.replace(/href="\/(?!\/)/g, `href="${BASE}/`);
fs.writeFileSync("index.html", html);
console.log("index.html: 9 popular cards, 9 recent items, absolute links");
