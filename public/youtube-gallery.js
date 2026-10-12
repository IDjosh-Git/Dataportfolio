/* Idowu Joshua — accessible horizontal YouTube gallery. Public, published records only. */
(() => {
  'use strict';
  const grid = document.getElementById('youtubeVideoGrid');
  if (!grid) return;
  const config = window.PORTFOLIO_YOUTUBE || {};
  const channelLinks = document.querySelectorAll('[data-youtube-channel]');
  const status = document.getElementById('youtubeStatus');
  const search = document.getElementById('youtubeSearch');
  const filters = document.getElementById('youtubeFilters');
  const empty = document.getElementById('youtubeEmpty');
  const carousel = document.getElementById('youtubeCarousel');
  const controls = document.getElementById('youtubeCarouselControls');
  const progress = document.getElementById('youtubeCarouselProgress');
  const thumb = document.getElementById('youtubeProgressThumb');
  const previous = document.getElementById('youtubePrev');
  const next = document.getElementById('youtubeNext');
  const position = document.getElementById('youtubePosition');
  const origin = config.url || '';
  const key = config.key || '';
  let videos = [];
  let category = 'all';
  const motionPreference = window.matchMedia?.('(prefers-reduced-motion: reduce)');

  function channelUrl(value) {
    try {
      const parsed = new URL(String(value || '').trim());
      const hostname = parsed.hostname.toLowerCase();
      if (parsed.protocol !== 'https:' || !['youtube.com','www.youtube.com','m.youtube.com'].includes(hostname)) return null;
      const path = parsed.pathname.replace(/\/(videos|featured|shorts|streams|playlists)$/, '').replace(/\/$/, '');
      if (!/^\/@[\w.-]+$/.test(path) && !/^\/(channel\/UC[\w-]+|c\/[\w.-]+|user\/[\w.-]+)$/.test(path)) return null;
      return `https://www.youtube.com${path}`;
    } catch (_) { return null; }
  }
  function videoId(value) {
    try {
      const raw = String(value || '').trim();
      if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;
      const url = new URL(raw);
      if (!['https:','http:'].includes(url.protocol)) return null;
      const host = url.hostname.toLowerCase();
      let id = '';
      if (['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com'].includes(host)) {
        if (url.pathname === '/watch') id = url.searchParams.get('v') || '';
        else if (/^\/(shorts|embed|live)\//.test(url.pathname)) id = url.pathname.split('/')[2] || '';
      } else if (host === 'youtu.be' || host === 'www.youtu.be') id = url.pathname.slice(1).split('/')[0];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    } catch (_) { return null; }
  }
  function setChannel(url) {
    const valid = channelUrl(url);
    channelLinks.forEach(link => {
      if (valid) { link.href = valid; link.hidden = false; }
      else { link.removeAttribute('href'); link.hidden = true; }
    });
  }
  function message(value) { if (status) status.textContent = value; }
  function stepSize() {
    const card = grid.querySelector('.youtube-card');
    if (!card) return grid.clientWidth;
    const gap = parseFloat(getComputedStyle(grid).columnGap || getComputedStyle(grid).gap || '0') || 0;
    return card.getBoundingClientRect().width + gap;
  }
  let queued = false;
  function updateCarousel() {
    queued = false;
    const count = grid.childElementCount;
    const max = Math.max(0, grid.scrollWidth - grid.clientWidth);
    const left = Math.max(0, grid.scrollLeft);
    const overflow = count > 1 && max > 3;
    if (controls) controls.hidden = !overflow;
    if (progress) progress.hidden = !overflow;
    const atStart = left <= 3;
    const atEnd = max - left <= 3;
    if (previous) previous.disabled = atStart || !overflow;
    if (next) next.disabled = atEnd || !overflow;
    if (carousel) {
      carousel.dataset.atStart = String(atStart || !overflow);
      carousel.dataset.atEnd = String(atEnd || !overflow);
    }
    if (position && count) {
      const current = Math.min(count, Math.max(1, Math.round(left / Math.max(1, stepSize())) + 1));
      position.textContent = `${current} / ${count}`;
    }
    if (thumb) {
      const fraction = Math.min(1, grid.clientWidth / Math.max(1, grid.scrollWidth));
      const width = Math.max(12, fraction * 100);
      const fractionTravel = max ? Math.min(1, left / max) : 0;
      thumb.style.width = `${width}%`;
      thumb.style.left = `${(100 - width) * fractionTravel}%`;
    }
  }
  function scheduleUpdate() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(updateCarousel);
  }
  function advance(direction) {
    grid.scrollBy({left: direction * stepSize(), behavior: motionPreference?.matches ? 'instant' : 'smooth'});
    scheduleUpdate();
  }
  previous?.addEventListener('click', () => advance(-1));
  next?.addEventListener('click', () => advance(1));
  grid.addEventListener('scroll', scheduleUpdate, {passive:true});
  grid.addEventListener('keydown', event => {
    if (event.target !== grid || !['ArrowRight','ArrowLeft'].includes(event.key)) return;
    event.preventDefault();
    advance(event.key === 'ArrowRight' ? 1 : -1);
  });
  window.addEventListener('resize', scheduleUpdate, {passive:true});
  if ('ResizeObserver' in window) new ResizeObserver(scheduleUpdate).observe(grid);
  /* Drag card whitespace/text with a mouse; buttons, links, and video playback keep native click behavior. */
  let drag = null;
  grid.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('button,a,iframe,input')) return;
    drag = {x:event.clientX,left:grid.scrollLeft,pointerId:event.pointerId};
  });
  grid.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const delta = event.clientX - drag.x;
    if (Math.abs(delta) < 5 && !grid.classList.contains('is-dragging')) return;
    if (!grid.classList.contains('is-dragging')) {grid.classList.add('is-dragging');grid.setPointerCapture?.(event.pointerId);}
    grid.scrollLeft = drag.left - delta;
    scheduleUpdate();
  });
  function endDrag() { drag = null; grid.classList.remove('is-dragging'); scheduleUpdate(); }
  grid.addEventListener('pointerup', endDrag);
  grid.addEventListener('pointercancel', endDrag);
  grid.addEventListener('lostpointercapture', endDrag);

  function showVideos() {
    const query = (search?.value || '').trim().toLocaleLowerCase();
    const matching = videos.filter(video => (category === 'all' || (video.category || 'Other') === category)
      && (!query || [video.title,video.description,video.category].join(' ').toLocaleLowerCase().includes(query)));
    grid.replaceChildren();
    grid.scrollLeft = 0;
    for (const video of matching) {
      const id = videoId(video.youtube_id);
      if (!id) continue;
      const categoryLabel = video.category || 'Tutorial';
      const card = document.createElement('article');
      card.className = 'youtube-card';
      const preview = document.createElement('button');
      preview.type = 'button'; preview.className = 'youtube-preview';
      preview.setAttribute('aria-label', `Play ${video.title} on YouTube · ${categoryLabel}`);
      const img = document.createElement('img');
      img.src = `https://i.ytimg.com/vi/${id}/sddefault.jpg`;
      img.addEventListener('error', () => { if (!img.dataset.fallback) { img.dataset.fallback = '1'; img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; } }, {once:true});
      img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
      const play = document.createElement('span'); play.className = 'youtube-play';
      play.setAttribute('aria-hidden','true'); play.setAttribute('data-youtube-brand','play');
      const tag = document.createElement('span'); tag.className = 'youtube-category'; tag.textContent = categoryLabel;
      preview.append(img,play,tag);
      preview.addEventListener('click', () => {
        const frame = document.createElement('iframe');
        frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
        frame.title = `YouTube video: ${video.title}`; frame.loading = 'lazy';
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        frame.allowFullscreen = true; frame.className = 'youtube-player';
        preview.replaceWith(frame);
      });
      const copy = document.createElement('div'); copy.className = 'youtube-card-copy';
      const title = document.createElement('h3'); title.textContent = video.title;
      const desc = document.createElement('p'); desc.textContent = video.description || 'Watch this video on YouTube.';
      const link = document.createElement('a'); link.href = `https://www.youtube.com/watch?v=${id}`;
      link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = 'Watch on YouTube ↗';
      copy.append(title,desc,link); card.append(preview,copy); grid.append(card);
    }
    const count = grid.childElementCount;
    if (empty) empty.hidden = count !== 0;
    message(`${count} ${count === 1 ? 'video' : 'videos'} shown`);
    scheduleUpdate();
  }
  function drawFilters() {
    const categories = ['all', ...new Set(videos.map(v => v.category || 'Other'))];
    filters?.replaceChildren();
    categories.forEach(item => {
      const button = document.createElement('button'); button.type = 'button';
      button.className = 'youtube-filter' + (item === category ? ' active' : '');
      button.textContent = item === 'all' ? 'All videos' : item;
      button.setAttribute('aria-pressed', String(item === category));
      button.addEventListener('click', () => {category = item; drawFilters(); showVideos();});
      filters?.append(button);
    });
  }
  async function getJson(path) {
    const response = await fetch(`${origin}/rest/v1/${path}`, {headers:{apikey:key,Accept:'application/json'}});
    if (!response.ok) throw new Error(`Supabase returned HTTP ${response.status}`);
    return response.json();
  }
  async function initialize() {
    setChannel(null);
    if (!origin || !key) {drawFilters();showVideos();message('Video gallery is awaiting database configuration.');return;}
    try {
      const profiles = await getJson('portfolio_profile?id=eq.main&select=youtube_channel_url');
      setChannel(profiles?.[0]?.youtube_channel_url);
    } catch (error) { console.warn('YouTube channel link unavailable:',error.message); }
    try {
      const result = await getJson('portfolio_videos?select=id,title,description,category,youtube_id,sort_order&is_published=eq.true&order=sort_order.asc,created_at.desc');
      videos = Array.isArray(result) ? result.filter(v => videoId(v.youtube_id)) : [];
      drawFilters();showVideos();
    } catch (error) {
      console.warn('YouTube videos unavailable:',error.message);
      message('Videos are temporarily unavailable. Please visit the YouTube channel instead.');
      if (empty) empty.hidden = false;
      scheduleUpdate();
    }
  }
  search?.addEventListener('input',showVideos);
  initialize();
  window.PortfolioYouTube = Object.freeze({videoId,channelUrl});
})();
