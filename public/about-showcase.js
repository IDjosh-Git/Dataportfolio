/* About showcase: preserve existing profile CMS while offering editorial presentation. */
(function () {
  "use strict";
  function ready() {
    const bio = document.getElementById("aboutBio");
    const story = document.getElementById("aboutBiography");
    const toggle = document.getElementById("aboutBioToggle");
    const preview = document.getElementById("aboutBioPreview");
    const dialog = document.getElementById("aboutBioDialog");
    const full = document.getElementById("aboutBioFull");
    if (bio && story && toggle && preview && full && typeof dialog?.showModal === "function") {
      function update() {
        const text = bio.textContent.trim();
        const limit = 245;
        const firstParagraph = document.documentElement.dataset.publicPage === "profile"
          ? text.split(/\n\s*\n/, 1)[0]
          : null;
        const shorten = firstParagraph !== null ? firstParagraph.length < text.length : text.length > limit;
        const cutoff = text.lastIndexOf(" ", limit);
        preview.textContent = shorten ? (firstParagraph ?? text.slice(0, cutoff > 0 ? cutoff : limit).trimEnd() + "…") : "";
        preview.hidden = !shorten;
        bio.hidden = shorten;
        toggle.hidden = !shorten;
      }
      toggle.addEventListener("click", () => {
        full.replaceChildren(...bio.textContent.trim().split(/\n\s*\n/).map(text => {
          const paragraph = document.createElement("p");
          paragraph.textContent = text;
          return paragraph;
        }));
        dialog.showModal();
      });
      dialog.addEventListener("close", () => toggle.focus());
      if ("MutationObserver" in window) new MutationObserver(update).observe(bio, {childList:true, characterData:true, subtree:true});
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
          if (fallback) fallback.hidden = true;
        } else if (source.complete && source.naturalWidth === 0) {
          target.hidden = true;
          target.removeAttribute("src");
          lastSrc = "";
          if (fallback) fallback.hidden = false;
        }
      }
      source.addEventListener("load", syncPortrait);
      source.addEventListener("error", syncPortrait);
      if ("MutationObserver" in window) new MutationObserver(syncPortrait).observe(source, { attributes: true, attributeFilter: ["src"] });
      syncPortrait();
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready, { once: true });
  else ready();
})();
