(() => {
  const CATEGORY = { accepted: "Eligibility", choosing: "Choosing a car", comparing: "Finance types", existing: "Agreements", credit: "Credit" };
  const PAGE_SIZE = 3;
  const DAY = 86400000;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const arrowBtn = (dir, label) => {
    const b = el("button", "w-8 h-8 rounded-md border border-gray-300 text-gray-600 hover:bg-tint disabled:opacity-30", dir < 0 ? "‹" : "›");
    b.type = "button";
    b.setAttribute("aria-label", label);
    return b;
  };
  const setDots = (box, count, active, go) => {
    box.replaceChildren();
    for (let i = 0; i < count; i++) {
      const d = el("button", "h-2 rounded-full " + (i === active ? "w-6 bg-[#4b22a8]" : "w-2 bg-gray-300"));
      d.type = "button";
      d.setAttribute("aria-label", "Go to page " + (i + 1));
      if (i === active) d.setAttribute("aria-current", "true");
      d.addEventListener("click", () => go(i));
      box.appendChild(d);
    }
  };

  /* ---------- Recently updated: the cards are in the HTML; only the "New" call-out is kept in step with today's date ---------- */
  document.querySelectorAll("#recent-track li").forEach((li) => {
    const t = li.querySelector("time");
    const title = li.querySelector(".font-medium");
    if (!t || !title) return;
    const fresh = Date.now() - new Date(t.dateTime).getTime() < 7 * DAY;
    const badge = title.querySelector(".new-badge");
    if (fresh && !badge) title.append(" ", el("span", "new-badge ml-1 align-middle text-xs bg-[#D8F0E3] text-[#1d6b45] px-2 py-0.5 rounded", "New"));
    if (!fresh && badge) badge.remove();
  });

  /* ---------- Recently updated, 2 columns (v2): on phones the second column sits behind a "Show more" button ---------- */
  document.querySelectorAll("[data-more-btn]").forEach((btn) => {
    const more = document.getElementById(btn.getAttribute("aria-controls"));
    btn.addEventListener("click", () => {
      const open = more.classList.toggle("max-md:hidden") === false;
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = open ? "Show fewer" : "Show 4 more";
    });
  });

  /* ---------- Scroll-snap carousels (swipe on touch, dots + arrows) ---------- */
  document.querySelectorAll("[data-carousel]").forEach((root) => {
    const t = root.querySelector("[data-track]");
    const controls = root.querySelector("[data-controls]");
    const dots = el("div", "flex gap-2"), arrows = el("div", "flex gap-2");
    const prev = arrowBtn(-1, "Previous"), next = arrowBtn(1, "Next");
    arrows.append(prev, next);
    controls.append(dots, arrows);

    const pages = () => Math.max(1, Math.round(t.scrollWidth / t.clientWidth));
    const current = () => Math.round(t.scrollLeft / t.clientWidth);
    const go = (i) => t.scrollTo({ left: i * t.clientWidth, behavior: "smooth" });
    const update = () => {
      const n = pages(), c = Math.min(current(), n - 1);
      setDots(dots, n, c, go);
      prev.disabled = c <= 0;
      next.disabled = c >= n - 1;
      controls.hidden = n <= 1;
    };
    prev.addEventListener("click", () => go(current() - 1));
    next.addEventListener("click", () => go(current() + 1));
    t.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    addEventListener("resize", update);
    update();
  });
})();
