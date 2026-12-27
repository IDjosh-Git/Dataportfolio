/* Single source of truth for the owner's uploaded site logo. */
(() => {
  'use strict';
  const MEDIA_BASE = 'https://hotysnqorkqbiconjskl.supabase.co/storage/v1/object/public/portfolio-media/';
  const KEY = 'branding.logoPath';
  const themeFallback = () => `assets/portfolio-mark-${document.documentElement.dataset.themePreset || document.documentElement.dataset.palette || 'orange'}.svg`;
  let activePath = '';
  const CACHE_KEY = 'portfolio.loader.logoPath.v1';
  const validPath = value => typeof value === 'string' && /^branding\/[a-zA-Z0-9._/-]+\.(png|jpe?g|webp)$/i.test(value) && !value.includes('..');

  function getPath(profile) {
    const copy = profile?.site_copy;
    const value = copy && typeof copy === 'object' && !Array.isArray(copy) ? copy[KEY] : '';
    // Only paths stored by the owner branding uploader are eligible.
    return validPath(value) ? value : '';
  }
  function storageUrl(path) {
    return window.PortfolioCloudMedia?.resolve(path) || MEDIA_BASE + path.split('/').map(encodeURIComponent).join('/');
  }
  function setFavicon(url, type) {
    const icon = document.getElementById('themeFavicon');
    if (!icon) return;
    if (url) {
      icon.href = url;
      icon.type = type || 'image/png';
      icon.dataset.customLogo = 'true';
    } else {
      delete icon.dataset.customLogo;
      icon.href = themeFallback();
      icon.type = 'image/svg+xml';
    }
  }
  function imageMime(path) {
    if (/\.webp$/i.test(path)) return 'image/webp';
    return /\.jpe?g$/i.test(path) ? 'image/jpeg' : 'image/png';
  }
  function apply(profile) {
    const path = getPath(profile);
    const url = path ? storageUrl(path) : '';
    activePath = path;
    try { if (path) localStorage.setItem(CACHE_KEY, path); else localStorage.removeItem(CACHE_KEY); } catch {}
    const marks = [...document.querySelectorAll('[data-brand-logo]')];
    if (!url) setFavicon('', '');
    for (const img of marks) {
      const holder = img.parentElement;
      if (!url) {
        img.hidden = true;
        img.removeAttribute('src');
        holder?.classList.remove('has-custom-logo');
        continue;
      }
      img.onload = () => {
        if (activePath !== path) return;
        img.hidden = false;
        holder?.classList.add('has-custom-logo');
        setFavicon(url, imageMime(path));
      };
      img.onerror = () => {
        if (activePath !== path) return;
        img.hidden = true;
        holder?.classList.remove('has-custom-logo');
        setFavicon('', '');
      };
      if (img.getAttribute('src') !== url) {
        img.hidden = true;
        holder?.classList.remove('has-custom-logo');
        img.src = url;
      } else if (img.complete && img.naturalWidth > 0) {
        img.onload();
      }
    }
    // Pages without a visible mark can still use the published image for their tab icon.
    if (url && marks.length === 0) {
      const test = new Image();
      test.onload = () => { if (activePath === path) setFavicon(url, imageMime(path)); };
      test.onerror = () => { if (activePath === path) setFavicon('', ''); };
      test.src = url;
    }
  }

  // Warm the logo from this tab's last verified published path. The built-in SVG
  // stays visible until image decoding succeeds; never display a broken image.
  function warmLoaderLogo() {
    let cached = '';
    try { cached = localStorage.getItem(CACHE_KEY) || ''; } catch {}
    if (!validPath(cached)) return;
    const url = storageUrl(cached);
    const preload = new Image();
    preload.onload = async () => {
      try { if (preload.decode) await preload.decode(); } catch { return; }
      if (activePath && activePath !== cached) return;
      for (const img of document.querySelectorAll('.site-load-brand-custom[data-brand-logo]')) {
        img.onload = () => { img.hidden = false; img.parentElement?.classList.add('has-custom-logo'); };
        img.onerror = () => { img.hidden = true; img.parentElement?.classList.remove('has-custom-logo'); };
        img.src = url;
        if (img.complete && img.naturalWidth > 0) img.onload();
      }
    };
    preload.onerror = () => {};
    preload.src = url;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', warmLoaderLogo, {once:true});
  else warmLoaderLogo();
  window.PortfolioBranding = Object.freeze({apply, getPath, storageUrl});
  // The palette loader updates theme icons only when no custom mark is active.
  window.addEventListener('portfolio-palette-change', () => {
    if (!activePath) return;
    const icon = document.getElementById('themeFavicon');
    if (icon && icon.dataset.customLogo === 'true') icon.href = storageUrl(activePath);
  });
})();
