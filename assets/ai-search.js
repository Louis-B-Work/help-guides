(() => {
  // A page can narrow Carla to one topic by setting window.CF247_AI_CONFIG before this script loads (the Am I Eligible page does):
  //   suggestions: rolling questions · answers: [{ k: keywords, a: text, guides: slugs }] · guides: [{ t, u }] to pick related guides from
  //   fallback / fallbackLinks: reply when nothing matches · others: { topic: { name, u } } where off-topic questions are sent
  const CFG = window.CF247_AI_CONFIG || {};
  const SUGGESTIONS = CFG.suggestions || [
    "Can I get car finance with bad credit?",
    "What's the difference between PCP and HP?",
    "How long does car finance approval take?",
    "Can I swap my car while on finance?",
    "What credit score do I need?",
    "Can I get finance on benefits?",
    "What is a settlement figure?",
    "Can I give back my car early?"
  ];
  const ROTATE_MS = 3200;

  /* ---------- Responder (mock). Swap this one function for a real API call. ---------- */
  const tokens = (s) => s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 2);

  const hits = (q, keys) => keys.reduce((n, k) => n + (q.includes(k) ? 1 : 0), 0);

  // Narrowed to one topic: answer from the page's own answers, point other topics at their category, otherwise say what Carla can help with
  function scopedAnswer(q) {
    const best = CFG.answers.map((a) => ({ a, score: hits(q, a.k) })).filter((x) => x.score > 0).sort((x, y) => y.score - x.score)[0];
    if (best) {
      const guides = best.a.guides.map((slug) => CFG.guides.find((g) => g.u.endsWith("/" + slug))).filter(Boolean).slice(0, 4);
      return { text: best.a.a, guides };
    }
    const other = (window.GUIDE_ANSWERS || []).filter((a) => CFG.others && CFG.others[a.topic])
      .map((a) => ({ a, score: hits(q, a.k) })).filter((x) => x.score > 0).sort((x, y) => y.score - x.score)[0];
    if (other) {
      const o = CFG.others[other.a.topic];
      return { text: "That one is covered in our " + o.name + " guides.", guides: [], links: [{ href: o.u, text: "Browse " + o.name }] };
    }
    return { text: CFG.fallback, guides: [], links: CFG.fallbackLinks, noMatch: true };
  }

  async function answer(query) {
    await new Promise((r) => setTimeout(r, 700));
    const q = query.toLowerCase();
    if (CFG.answers) return scopedAnswer(q);
    let best = null, bestScore = 0;
    for (const a of window.GUIDE_ANSWERS) {
      const score = a.k.reduce((n, k) => n + (q.includes(k) ? 1 : 0), 0);
      if (score > bestScore) { best = a; bestScore = score; }
    }
    const qt = tokens(query);
    const guides = window.GUIDES
      .map((g) => {
        const gt = tokens(g.t);
        const overlap = qt.filter((w) => gt.some((x) => x.startsWith(w) || w.startsWith(x))).length;
        return { g, score: overlap * 2 + (best && g.topic === best.topic ? 1 : 0) };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((x) => x.g);
    return {
      text: best ? best.a : "I couldn't find an exact match. Try rephrasing, or get in touch and our Manchester team will help.",
      guides,
      noMatch: !best
    };
  }
  window.CF247_AI = { answer };

  /* ---------- Search bars (hero + dock share one value and one rotation) ---------- */
  const forms = [...document.querySelectorAll("[data-ai-form]")];
  const bars = forms.map((form) => ({
    form,
    input: form.querySelector("[data-ai-input]"),
    ghost: form.querySelector("[data-ai-ghost]"),
    panel: form.querySelector("[data-ai-panel]")
  }));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let idx = 0, focused = false;

  const show = (box, text) => {
    const prefix = box.dataset.aiPrefix;
    if (prefix) {
      // e.g. the dock's ghost text: "Ask Carla" stays put and only the question after it rolls
      let q = box.querySelector(".ghost-q");
      if (!q) {
        box.replaceChildren();
        const line = document.createElement("span");
        line.className = "ghost-line";
        const b = document.createElement("b");
        b.className = "ghost-prefix";
        b.textContent = prefix;
        q = document.createElement("span");
        q.className = "ghost-q";
        line.append(b, q);
        box.appendChild(line);
      }
      q.classList.remove("out");
      q.textContent = ": " + text;
      q.style.animation = "none";
      void q.offsetWidth;
      q.style.animation = "";
      return;
    }
    box.replaceChildren();
    const s = document.createElement("span");
    s.textContent = text;
    box.appendChild(s);
  };
  const showGhost = (text) => {
    bars.forEach((b) => b.ghost && show(b.ghost, text));
  };
  const syncGhostVisibility = () =>
    bars.forEach((b) => b.ghost && b.ghost.classList.toggle("hidden-ghost", b.input.value.length > 0));

  function rotate() {
    if (focused || bars.some((b) => b.input.value)) return;
    const next = (idx + 1) % SUGGESTIONS.length;
    const swap = () => { idx = next; showGhost(SUGGESTIONS[idx]); };
    if (reduceMotion) return swap();
    bars.map((b) => b.ghost).forEach((g) => { const t = g && (g.querySelector(".ghost-q") || g.firstElementChild); if (t) t.classList.add("out"); });
    setTimeout(swap, 340);
  }
  showGhost(SUGGESTIONS[0]);
  setInterval(rotate, ROTATE_MS);

  /* ---------- Panel rendering ---------- */
  function closePanels() { bars.forEach((b) => { b.panel.hidden = true; }); }

  function render(bar, state) {
    const p = bar.panel;
    p.replaceChildren();
    p.hidden = false;
    if (state.loading) {
      const d = document.createElement("div");
      d.className = "ai-dots";
      d.setAttribute("aria-label", "Thinking");
      d.innerHTML = "<span></span><span></span><span></span>";
      p.appendChild(d);
      return;
    }
    const head = document.createElement("div");
    head.className = "flex items-start justify-between gap-3";
    const txt = document.createElement("p");
    txt.className = "text-sm leading-relaxed";
    txt.textContent = state.text;
    const close = document.createElement("button");
    close.type = "button";
    close.className = "shrink-0 text-gray-500 hover:text-dark-1 text-xl leading-none";
    close.setAttribute("aria-label", "Close answer");
    close.textContent = "×";
    close.addEventListener("click", closePanels);
    head.append(txt, close);
    p.appendChild(head);

    if (state.guides.length) {
      const h = document.createElement("p");
      h.className = "mt-4 mb-2 text-xs font-bold uppercase tracking-wide text-primary";
      h.textContent = "Related guides";
      const ul = document.createElement("ul");
      ul.className = "space-y-1";
      state.guides.forEach((g) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = g.u;
        a.textContent = g.t;
        a.className = "block rounded-lg px-3 py-2 text-sm font-semibold text-primary hover:bg-tint";
        li.appendChild(a);
        ul.appendChild(li);
      });
      p.append(h, ul);
    }
    (state.links || []).forEach((l) => {
      const a = document.createElement("a");
      a.href = l.href;
      a.className = "mt-3 mr-4 inline-block text-sm font-semibold text-primary hover:underline";
      a.textContent = l.text + " →";
      p.appendChild(a);
    });
    if (state.noMatch) {
      const c = document.createElement("a");
      c.href = "https://www.carfinance247.co.uk/contact-us";
      c.className = "mt-4 inline-block rounded-md bg-teal px-4 py-2 text-sm font-bold text-dark-1 hover:brightness-95";
      c.textContent = "Contact our team";
      p.appendChild(c);
    }
    const foot = document.createElement("p");
    foot.className = "mt-3 text-xs text-gray-500";
    foot.textContent = "AI-generated guidance, not financial advice. ";
    const a = document.createElement("a");
    // checkLink (page config): where "check eligibility" should really go, e.g. the apply form from the Am I Eligible page
    a.href = (CFG.checkLink && CFG.checkLink.href) || "https://www.carfinance247.co.uk/guide/am-i-eligible";
    a.className = "text-primary font-semibold hover:underline";
    a.textContent = (CFG.checkLink && CFG.checkLink.text) || "Check your eligibility";
    foot.appendChild(a);
    p.appendChild(foot);
  }

  bars.forEach((bar) => {
    bar.input.addEventListener("focus", () => { focused = true; });
    bar.input.addEventListener("blur", () => { focused = false; });
    bar.input.addEventListener("input", () => {
      bars.forEach((b) => { if (b !== bar) b.input.value = bar.input.value; });
      syncGhostVisibility();
    });
    bar.form.addEventListener("submit", async (e) => {
      e.preventDefault();
      // Pressed with nothing typed: on forms marked data-ai-empty="focus" just put the cursor in the box rather than asking a question the user didn't choose
      if (!bar.input.value.trim() && bar.form.dataset.aiEmpty === "focus") { bar.input.focus(); return; }
      const query = bar.input.value.trim() || SUGGESTIONS[idx];
      if (!bar.input.value.trim()) { bars.forEach((b) => { b.input.value = query; }); syncGhostVisibility(); }
      closePanels();
      render(bar, { loading: true });
      try { render(bar, await window.CF247_AI.answer(query)); }
      catch { render(bar, { text: "Sorry, something went wrong. Please try again or get in touch with our team.", guides: [] }); }
    });
    bar.form.addEventListener("keydown", (e) => { if (e.key === "Escape") closePanels(); });
  });

  /* ---------- Predictive questions: clicking into a bar that has a [data-ai-suggest] list opens it; typing narrows it ---------- */
  // CFG.questions is the pool to suggest from (the Am I Eligible page sets its own); other pages use these plus the rolling questions.
  const QUESTIONS = CFG.questions || [...SUGGESTIONS,
    "Can I get car finance with a CCJ?", "Can I get car finance with a disability?", "How do I apply for car finance?",
    "Can I cancel my car finance?", "What's the difference between hire purchase and leasing?", "Can I get finance on a used car?",
    "Can I get car finance on an older car?", "Can I get car finance with a default?"];
  const MAX_SUGGESTIONS = 6;
  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  function setupSuggest(bar) {
    const list = bar.form.querySelector("[data-ai-suggest]");
    if (!list) return;
    const max = Number(list.dataset.aiSuggestMax) || MAX_SUGGESTIONS;   // the bottom bar shows fewer
    let shown = [], active = -1, closeTimer;

    const matches = (query) => {
      const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
      if (!tokens.length) return QUESTIONS.slice(0, max);
      const res = QUESTIONS.filter((q) => tokens.every((t) => new RegExp("(^|[^a-z0-9])" + escapeRe(t)).test(q.toLowerCase())));
      const lead = query.trim().toLowerCase();
      // questions that start with what was typed come first
      return [...res.filter((q) => q.toLowerCase().startsWith(lead)), ...res.filter((q) => !q.toLowerCase().startsWith(lead))].slice(0, max);
    };
    const setActive = (i) => {
      active = i;
      [...list.querySelectorAll("[role=option]")].forEach((o, n) => o.setAttribute("aria-selected", String(n === i)));
      if (i >= 0) bar.input.setAttribute("aria-activedescendant", list.querySelectorAll("[role=option]")[i].id);
      else bar.input.removeAttribute("aria-activedescendant");
    };
    const close = () => {
      list.hidden = true;
      active = -1;
      bar.input.setAttribute("aria-expanded", "false");
      bar.input.removeAttribute("aria-activedescendant");
    };
    const choose = (text) => {
      bars.forEach((b) => { b.input.value = text; });
      syncGhostVisibility();
      close();
      bar.form.requestSubmit();
    };
    function open() {
      clearTimeout(closeTimer);
      const query = bar.input.value.trim();
      shown = matches(query);
      if (!shown.length) return close();
      list.replaceChildren();
      const head = document.createElement("li");
      head.className = "sg-head";
      head.setAttribute("role", "presentation");
      head.textContent = query ? "Suggested questions" : "Popular questions";
      list.appendChild(head);
      shown.forEach((text, n) => {
        const li = document.createElement("li");
        li.id = list.id + "-" + n;
        li.setAttribute("role", "option");
        li.setAttribute("aria-selected", "false");
        const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        icon.setAttribute("viewBox", "0 0 24 24");
        icon.setAttribute("fill", "currentColor");
        icon.setAttribute("aria-hidden", "true");
        icon.innerHTML = '<path d="M12 2l1.9 5.6L19.5 9.5l-5.6 1.9L12 17l-1.9-5.6L4.5 9.5l5.6-1.9L12 2zm7 11l.9 2.6 2.6.9-2.6.9L19 20l-.9-2.6-2.6-.9 2.6-.9L19 13z"/>';
        const span = document.createElement("span");
        const at = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
        if (at >= 0) {
          const b = document.createElement("b");
          b.textContent = text.slice(at, at + query.length);
          span.append(text.slice(0, at), b, text.slice(at + query.length));
        } else {
          span.textContent = text;
        }
        li.append(icon, span);
        li.addEventListener("click", () => choose(text));
        list.appendChild(li);
      });
      list.hidden = false;
      setActive(-1);
      bar.input.setAttribute("aria-expanded", "true");
      closePanels();
    }

    bar.input.addEventListener("focus", open);
    bar.input.addEventListener("input", open);
    bar.input.addEventListener("blur", () => { closeTimer = setTimeout(close, 150); });
    // keep the input focused when an option is pressed, so the click lands before the list closes
    list.addEventListener("mousedown", (e) => e.preventDefault());
    bar.input.addEventListener("keydown", (e) => {
      const open_ = !list.hidden;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        if (list.hidden) open();
        if (list.hidden) return;
        e.preventDefault();
        const n = shown.length;
        setActive(e.key === "ArrowDown" ? (active + 1) % n : (active - 1 + n) % n);
      } else if (e.key === "Enter" && open_ && active >= 0) {
        e.preventDefault();
        choose(shown[active]);
      } else if (e.key === "Escape" && open_) {
        e.stopPropagation();
        close();
      }
    });
    bar.form.addEventListener("submit", close);
  }
  bars.forEach(setupSuggest);

  /* ---------- Sticky dock ---------- */
  const dock = document.getElementById("ai-dock");
  const hero = document.querySelector("#hero-search .ai-field");
  const cta = document.getElementById("help-cta");
  const dockBar = bars.find((b) => dock.contains(b.form));
  let heroGone = false, ctaVisible = false, footerVisible = false;

  function updateDock() {
    const on = heroGone;
    dock.classList.toggle("show", on);
    dock.classList.toggle("over-dark", footerVisible);
    dock.setAttribute("aria-hidden", String(!on));
    dockBar.input.tabIndex = on ? 0 : -1;
    dockBar.form.querySelector("button[type=submit]").tabIndex = on ? 0 : -1;
    if (!on) dockBar.panel.hidden = true;
  }
  new IntersectionObserver(([en]) => {
    heroGone = !en.isIntersecting && en.boundingClientRect.top < 0;
    updateDock();
  }, { threshold: 0 }).observe(hero);
  new IntersectionObserver(([en]) => { ctaVisible = en.isIntersecting; updateDock(); }, { threshold: 0.2 }).observe(cta);
  new IntersectionObserver(([en]) => { footerVisible = en.isIntersecting; updateDock(); }, { threshold: 0, rootMargin: "0px 0px -100px 0px" }).observe(document.querySelector("footer"));

})();
