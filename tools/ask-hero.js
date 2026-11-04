// The purple "Ask Carla" hero shared by the v2 homepage and the Am I Eligible page: page title block, the rolling "Ask Carla ..." title,
// the white search bar and one sentence about what Carla can do, with optional content (the topic pills) underneath.
//   top:      HTML above the Ask Carla block (breadcrumb, h1, intro line)
//   sentence: the line under the search bar
//   label:    what the search is about, for the input's accessible name (e.g. "car finance", "car finance eligibility")
//   below:    HTML after the search block (inside the same hero)
module.exports = ({ top, sentence, label, below = "" }) => `  <!-- Hero: title, Ask Carla search and what goes with it, all on the purple -->
  <section class="hero-bg hero-open text-white pt-32 pb-20 px-4 text-center" aria-labelledby="page-title">
    <div class="hero-deco" aria-hidden="true"></div>
    <div class="max-w-3xl mx-auto">
${top}

      <div id="hero-search" class="mt-20">
        <h2 class="carla-title"><span class="sr-only">Ask Carla, our AI assistant, anything about ${label}</span><span aria-hidden="true">Ask Carla</span></h2>
        <form data-ai-form data-ai-empty="focus" role="search" aria-label="Ask Carla, our AI assistant" class="relative mt-3 text-left">
          <div class="ai-field bg-white rounded-lg shadow-lg flex items-center">
            <span class="ai-badge" aria-hidden="true"><svg class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.9 5.6L19.5 9.5l-5.6 1.9L12 17l-1.9-5.6L4.5 9.5l5.6-1.9L12 2zm7 11l.9 2.6 2.6.9-2.6.9L19 20l-.9-2.6-2.6-.9 2.6-.9L19 13z"/></svg></span>
            <input data-ai-input type="text" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="hero-suggest" aria-autocomplete="list" placeholder="Type your question…" aria-label="Ask Carla anything about ${label}" class="w-full bg-transparent text-dark-1 py-4 pl-[4rem] pr-20 sm:pr-28 rounded-lg outline-none focus:ring-4 focus:ring-teal/50 text-base">
            <div class="ai-ghost" data-ai-ghost aria-hidden="true"></div>
            <button type="submit" class="absolute right-2 h-10 px-4 rounded-md bg-primary text-white font-bold text-sm hover:brightness-110 focus:outline-none focus:ring-4 focus:ring-teal/50" aria-label="Ask Carla"><span class="max-sm:hidden">Ask Carla</span><span class="sm:hidden">Ask</span></button>
            <ul id="hero-suggest" class="ai-suggest" role="listbox" aria-label="Suggested questions" data-ai-suggest hidden></ul>
          </div>
          <p class="mt-3 text-sm text-center text-white">${sentence}</p>
          <div data-ai-panel hidden class="ai-panel mt-3 bg-white text-dark-1 rounded-2xl shadow-xl p-5" role="region" aria-live="polite" aria-label="Carla's answer"></div>
        </form>
      </div>
${below}
    </div>
  </section>`;
