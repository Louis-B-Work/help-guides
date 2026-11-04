// The sticky Ask Carla bar that fades in at the bottom of the screen once the hero search has scrolled out of view
// (shared by the v2 homepage and the Am I Eligible page). It names Carla and says she is an AI assistant: the "Ask Carla" ghost text (which goes away
// when the bar is clicked into), the sparkle badge and a purple "Ask Carla" button.  label: what the bar is about, for the input's accessible name.
module.exports = ({ label }) => `<!-- Sticky Ask Carla dock: fades in when the hero search leaves the viewport -->
<div id="ai-dock" aria-hidden="true">
  <div class="max-w-3xl mx-auto">
    <form data-ai-form data-ai-empty="focus" role="search" aria-label="Ask Carla, our AI assistant" class="relative">
      <div data-ai-panel hidden class="ai-panel mb-3 bg-white text-dark-1 rounded-2xl shadow-2xl border border-gray-200 p-5" role="region" aria-live="polite" aria-label="Carla's answer"></div>
      <div class="ai-field bg-white rounded-lg shadow-2xl border border-gray-200 flex items-center">
        <span class="ai-badge" aria-hidden="true"><svg class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.9 5.6L19.5 9.5l-5.6 1.9L12 17l-1.9-5.6L4.5 9.5l5.6-1.9L12 2zm7 11l.9 2.6 2.6.9-2.6.9L19 20l-.9-2.6-2.6-.9 2.6-.9L19 13z"/></svg></span>
        <input data-ai-input type="text" autocomplete="off" tabindex="-1" role="combobox" aria-expanded="false" aria-controls="dock-suggest" aria-autocomplete="list" placeholder="Type your question…" aria-label="Ask Carla anything about ${label}" class="w-full bg-transparent text-dark-1 py-4 pl-[4rem] pr-24 sm:pr-32 rounded-lg outline-none focus:ring-4 focus:ring-teal/50 text-base">
        <div class="ai-ghost" data-ai-ghost data-ai-prefix="Ask Carla" aria-hidden="true"></div>
        <button type="submit" tabindex="-1" class="ask-btn absolute right-2 h-10 px-4 rounded-md font-bold text-sm focus:outline-none focus:ring-4 focus:ring-teal/50" aria-label="Ask Carla"><span class="max-sm:hidden">Ask Carla</span><span class="sm:hidden">Ask</span></button>
        <ul id="dock-suggest" class="ai-suggest ai-suggest-up" role="listbox" aria-label="Suggested questions" data-ai-suggest data-ai-suggest-max="3" hidden></ul>
      </div>
    </form>
  </div>
</div>
`;
