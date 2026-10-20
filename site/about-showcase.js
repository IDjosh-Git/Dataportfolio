/* About showcase: preserve existing profile CMS while offering editorial presentation. */
(function () {
  "use strict";
  function ready() {
    const bio = document.getElementById("aboutBio");
    const story = document.getElementById("aboutBiography");
    const toggle = document.getElementById("aboutBioToggle");
    if (bio && story && toggle) {
      let opened = false;
      const update = () => {
        const lengthy = (bio.textContent || "").trim().length > 740;
        if (!lengthy) opened = false;
        story.classList.toggle("is-collapsed", lengthy && !opened);
        toggle.hidden = !lengthy;
        toggle.setAttribute("aria-expanded", String(lengthy && opened));
        toggle.firstChild.textContent = opened ? "Show less " : "Read full biography ";
      };
      toggle.addEventListener("click", () => { opened = !opened; update(); });
      if ("MutationObserver" in window) new MutationObserver(update).observe(bio, { childList: true, characterData: true, subtree: true });
      update();
    }
    const source = document.getElementById("publicProfileImage");
    const target = document.getElementById("aboutPortraitImage");
    const fallback = document.getElementById("aboutPortraitFallback");
    if (source && target) {
      let lastSrc = "";
      function syncPortrait() {
        const src = source.currentSrc || source.src || "";
        const loaded = src && source.complete && source.naturalWidth > 0;
        if (loaded) {
          if (lastSrc !== src) { target.src = src; lastSrc = src; }
          target.alt = source.alt || "Professional portrait";
          target.hidden = false;
          target.classList.add("is-loaded");
          if (fallback) fallback.hidden = true;
        } else if (source.complete && source.naturalWidth === 0) {
          // Do not discard a previously loaded image on a transient CMS failure.
          if (!target.complete || !target.naturalWidth) {
            target.hidden = true;
            target.classList.remove("is-loaded");
            if (fallback) fallback.hidden = false;
          }
        }
      }
      target.addEventListener("load", () => {
        target.hidden = false;
        if (fallback) fallback.hidden = true;
      });
      target.addEventListener("error", () => {
        target.hidden = true;
        if (fallback) fallback.hidden = false;
      });
      source.addEventListener("load", syncPortrait);
      source.addEventListener("error", syncPortrait);
      if ("MutationObserver" in window) new MutationObserver(syncPortrait).observe(source, { attributes: true, attributeFilter: ["src"] });
      syncPortrait();
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready, { once: true });
  else ready();
})();
