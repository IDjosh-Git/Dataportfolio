/* CINEMA / YouTube showcase — dependency-free, accessible, published content only.
   Content source: existing public Supabase portfolio_profile and portfolio_videos.
   No trackers or YouTube iframe are loaded before a visitor presses Play. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const section = $('#youtube');
  const grid = $('#youtubeVideoGrid');
  const dialog = $('#cinemaDialog');
  const compact = section?.hasAttribute('data-compact-gallery');
  if (!section || (!compact && (!grid || !dialog))) return;

  const config = window.PORTFOLIO_YOUTUBE || {};
  const feature = $('#cinemaFeature');
  const countDisplay = $('#cinemaVideoCount');
  const filters = $('#youtubeFilters');
  const search = $('#youtubeSearch');
  const status = $('#youtubeStatus');
  const empty = $('#youtubeEmpty');
  const emptyTitle = $('#cinemaEmptyTitle');
  const emptyMessage = $('#cinemaEmptyMessage');
  const clearFilters = $('#cinemaClearFilters');
  const filmstripFooter = $('#cinemaFilmstripControls');
  const prev = $('#youtubePrev');
  const next = $('#youtubeNext');
  const position = $('#cinemaPosition');
  const progressThumb = $('#cinemaProgressThumb');
  const closeButton = $('#cinemaDialogClose');
  const screen = $('#cinemaDialogScreen');
  const dialogTitle = $('#cinemaDialogTitle');
  const dialogDescription = $('#cinemaDialogDescription');
  const dialogCategory = $('#cinemaDialogCategory');
  const dialogYoutube = $('#cinemaDialogYoutube');
  const dialogPrev = $('#cinemaDialogPrev');
  const dialogNext = $('#cinemaDialogNext');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const scriptVersion = '2026.12.10-video-library';
  const ytWatch = id => `https://www.youtube.com/watch?v=${id}`;
  const ytPoster = (id, size) => `https://i.ytimg.com/vi/${id}/${size}.jpg`;
  let videos = [];
  let visible = [];
  let category = 'all';
  let view = 'grid';
  let activeIndex = 0;
  let opener = null;
  let animatingClose = false;
  let scrollQueued = false;
  let revealObserver = null;
  let loadFailed = false;

  function videoId(input) {
    const raw = String(input || '').trim();
    if (/^[\w-]{11}$/.test(raw)) return raw;
    try {
      const url = new URL(raw);
      if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
      const host = url.hostname.toLowerCase();
      let result = '';
      if (['www.youtube.com', 'youtube.com', 'm.youtube.com', 'music.youtube.com'].includes(host)) {
        result = url.pathname === '/watch' ? url.searchParams.get('v') || '' : /^\/(shorts|embed|live)\//.test(url.pathname) ? url.pathname.split('/')[2] || '' : '';
      } else if (host === 'youtu.be' || host === 'www.youtu.be') {
        result = url.pathname.slice(1).split('/')[0];
      }
      return /^[\w-]{11}$/.test(result) ? result : null;
    } catch (_) { return null; }
  }
  function channelUrl(value) {
    try {
      const url = new URL(String(value || '').trim());
      const hostname = url.hostname.toLowerCase();
      if (url.protocol !== 'https:' || !['www.youtube.com', 'youtube.com', 'm.youtube.com'].includes(hostname)) return null;
      const pathname = url.pathname.replace(/\/(featured|videos|shorts|streams|playlists)\/?$/, '').replace(/\/$/, '');
      return /^\/@[\w.-]+$/.test(pathname) || /^\/(channel\/UC[\w-]+|c\/[\w.-]+|user\/[\w.-]+)$/.test(pathname)
        ? `https://www.youtube.com${pathname}` : null;
    } catch (_) { return null; }
  }
  function applyChannel(value) {
    const valid = channelUrl(value);
    section.querySelectorAll('[data-youtube-channel]').forEach(link => {
      if (valid) { link.href = valid; link.hidden = false; }
      else { link.removeAttribute('href'); link.hidden = true; }
    });
  }
  function safeText(value, max = 300) { return String(value ?? '').trim().slice(0, max); }
  const leadVideo = 'YzDyW75q0X8';
  const walkthroughs = {
    B6JmACmhGi8: ['WatchSales', 'Watch Sales Dashboard Walkthrough', 'See how the dashboard tracks watch sales over time.'],
    V1lG6AtPBlA: ['Weather Forecast', '2025 Weather Forecast Report', 'Explore how the report presents forecast trends.'],
    x11cbevMOQE: ['Order Tracker', 'Order Tracking Walkthrough', 'Follow the steps for tracking orders.'],
    'TG_IqUQw-2c': ['Coca Cola Sales', 'Coca-Cola Sales Dashboard Walkthrough', 'See how the report tracks sales and order fulfilment.', '904677b5-b438-447a-a628-bc5578c0ba88'],
    lQzAfNY9QII: ['Sunrise Coffee Chain', 'Sunrise Coffee Chain Performance Walkthrough', 'Compare store profitability, loyalty value, and product mix.', '30252fc8-9b3a-4329-a8ea-7cee72fb105f'],
    YzDyW75q0X8: ['Turning hospital data into operational insight', 'Turning hospital data into operational insight', 'See how a Power BI dashboard brings hospital operations and clinical measures into one view.', '5460cdee-ef9e-44f2-9903-93f31f3551ee']
  };
  function normalizeVideos(records) {
    const used = new Set();
    return (Array.isArray(records) ? records : []).filter(item => item && item.is_published !== false).map(item => {
      const id = videoId(item.youtube_id);
      if (!id || used.has(id)) return null;
      used.add(id);
      const details = walkthroughs[id];
      const savedTitle = safeText(item.title, 200);
      return {
        id,
        title: (savedTitle === details?.[0] ? details[1] : savedTitle) || 'Untitled video',
        shortDescription: details?.[2] || safeText(item.description, 700),
        caseStudy: details?.[3],
        description: safeText(item.description, 700),
        category: safeText(item.category, 60) || 'Tutorials',
        duration: /^(?:\d{1,2}:)?\d{1,2}:[0-5]\d$/.test(item.duration || '') ? item.duration : ''
      };
    }).filter(Boolean).sort((a, b) => Number(b.id === leadVideo) - Number(a.id === leadVideo));
  }
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function setStatus(text) { status.textContent = text; }
  function twoDigits(num) { return String(num).padStart(2, '0'); }
  function categoryText(item) { return item.category.toUpperCase(); }

  /* YouTube can respond with a 120px placeholder even on HTTP 200; detect it. */
  function posterImage(video, isHero = false) {
    const img = el('img', 'cinema-poster__image');
    img.alt = '';
    img.decoding = 'async';
    img.width = 480; img.height = 270;
    // Gallery is below the first viewport; defer thumbnails until near view.
    img.loading = 'lazy';
    img.fetchPriority = isHero ? 'auto' : 'low';
    const variants = isHero ? ['maxresdefault', 'sddefault', 'hqdefault', 'mqdefault'] : ['mqdefault', 'hqdefault', 'sddefault'];
    let index = 0;
    let finished = false;
    const attemptNext = () => {
      if (finished) return;
      index += 1;
      if (index >= variants.length) {
        finished = true;
        img.classList.add('cinema-poster__image--unavailable');
        return;
      }
      img.src = ytPoster(video.id, variants[index]);
    };
    img.addEventListener('load', () => { if (img.naturalWidth < 320) attemptNext(); else finished = true; });
    img.addEventListener('error', attemptNext);
    img.src = ytPoster(video.id, variants[0]);
    return img;
  }
  function poster(video, isHero = false) {
    const wrapper = el('span', 'cinema-poster');
    wrapper.append(posterImage(video, isHero));
    return wrapper;
  }
  function playIcon(className = '') {
    const span = el('span', `cinema-play ${className}`.trim());
    span.setAttribute('aria-hidden', 'true');
    span.append(el('span', 'cinema-play__triangle', '▶'));
    return span;
  }
  function play(video, index, source) {
    opener = source;
    activeIndex = index;
    buildPlayer();
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    document.documentElement.classList.add('cinema-modal-open');
    closeButton.focus({preventScroll: true});
    if (!reducedMotion.matches && source?.isConnected && dialog.animate) {
      const start = source.getBoundingClientRect();
      const finish = $('.cinema-dialog__panel', dialog).getBoundingClientRect();
      const scaleX = Math.max(.12, Math.min(1, start.width / Math.max(finish.width, 1)));
      const scaleY = Math.max(.12, Math.min(1, start.height / Math.max(finish.height, 1)));
      const dx = start.left + start.width / 2 - finish.left - finish.width / 2;
      const dy = start.top + start.height / 2 - finish.top - finish.height / 2;
      $('.cinema-dialog__panel', dialog).animate([
        {transform: `translate3d(${dx}px,${dy}px,0) scale(${scaleX},${scaleY})`, opacity: .6},
        {transform: 'translate3d(0,0,0) scale(1)', opacity: 1}
      ], {duration: 320, easing: 'cubic-bezier(.16,1,.3,1)'});
    }
  }
  function playerFrame(video) {
    const frame = el('iframe', 'cinema-dialog__iframe');
    frame.title = `YouTube player: ${video.title}`;
    frame.src = `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&playsinline=1`;
    frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    return frame;
  }
  function buildPlayer() {
    const video = visible[activeIndex];
    if (!video) return;
    screen.replaceChildren(); // stop earlier playback before loading the next film
    const loading = el('div','cinema-dialog__loading','Preparing your video…');
    loading.setAttribute('role','status');
    screen.append(loading);
    const frame = playerFrame(video);
    frame.addEventListener('load', () => { loading.remove(); }, {once:true});
    screen.append(frame);
    dialogTitle.textContent = video.title;
    dialogCategory.textContent = `${categoryText(video)} / ${twoDigits(activeIndex + 1)} OF ${twoDigits(visible.length)}`;
    dialogDescription.textContent = video.description || 'Watch the full lesson and discover more on YouTube.';
    dialogYoutube.href = ytWatch(video.id);
    dialogPrev.disabled = dialogNext.disabled = visible.length < 2;
  }
  function navigatePlayer(direction) {
    if (visible.length < 2) return;
    activeIndex = (activeIndex + direction + visible.length) % visible.length;
    buildPlayer();
    closeButton.focus({preventScroll: true});
  }
  async function closePlayer() {
    if (!dialog.open || animatingClose) return;
    animatingClose = true;
    const panel = $('.cinema-dialog__panel', dialog);
    if (!reducedMotion.matches && panel?.animate) {
      const animation = panel.animate([{opacity:1, transform:'scale(1)'}, {opacity:0, transform:'scale(.94) translateY(16px)'}], {duration:180, easing:'ease-in', fill:'forwards'});
      try { await animation.finished; } catch (_) { /* interrupted */ }
      animation.cancel();
    }
    screen.replaceChildren();
    if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute('open');
    document.documentElement.classList.remove('cinema-modal-open');
    if (opener?.isConnected) opener.focus({preventScroll: true});
    else $('#youtubeHeading')?.focus?.({preventScroll: true});
    opener = null;
    animatingClose = false;
  }
  closeButton?.addEventListener('click', closePlayer);
  dialog?.addEventListener('cancel', event => { event.preventDefault(); closePlayer(); });
  dialog?.addEventListener('click', event => { if (event.target === dialog) closePlayer(); });
  dialogPrev?.addEventListener('click', () => navigatePlayer(-1));
  dialogNext?.addEventListener('click', () => navigatePlayer(1));
  dialog?.addEventListener('keydown', event => {
    if (event.target.closest('iframe')) return;
    if (event.key === 'ArrowLeft' && !event.altKey && !event.ctrlKey) {event.preventDefault();navigatePlayer(-1);}
    if (event.key === 'ArrowRight' && !event.altKey && !event.ctrlKey) {event.preventDefault();navigatePlayer(1);}
  });

  function createCaseLink(video) {
    if (!video.caseStudy) return null;
    const link = el('a', 'cinema-case-link', 'View case study ↗');
    link.href = '/case-study.html?id=' + encodeURIComponent(video.caseStudy);
    return link;
  }
  function renderCompact() {
    const playlist = $('#homePlaylist');
    feature.replaceChildren();
    playlist.replaceChildren();
    $('#homePlaylistHeading').hidden = !videos.length;
    status.hidden = Boolean(videos.length);
    status.textContent = videos.length ? '' : loadFailed
      ? 'The video library is temporarily unavailable.'
      : 'No published videos yet.';
    if (!videos.length) return;

    const featured = videos[0];
    const player = el('div', 'home-video-player');
    const title = el('h3', 'home-video-title', featured.title);
    const details = el('div', 'home-video-details');
    const buttons = new Map();
    const updateDetails = video => {
      title.textContent = video.title;
      details.replaceChildren(title);
      const link = createCaseLink(video);
      if (link) details.append(link);
    };
    const playInline = video => {
      const restoreFocus = player.contains(document.activeElement);
      const frame = playerFrame(video);
      player.replaceChildren(frame);
      if (restoreFocus) frame.focus({preventScroll: true});
      updateDetails(video);
      for (const [id, item] of buttons) item.setAttribute('aria-pressed', String(id === video.id));
    };
    const preview = el('button', 'home-video-preview');
    preview.type = 'button';
    preview.setAttribute('aria-label', `Play ${featured.title}`);
    preview.append(poster(featured, true), playIcon());
    preview.addEventListener('click', () => playInline(featured));
    player.append(preview);
    feature.append(player, details);
    updateDetails(featured);

    for (const video of videos.slice(0, 3)) {
      const item = el('button', 'home-playlist-item');
      item.type = 'button';
      item.setAttribute('aria-pressed', String(video.id === featured.id));
      const thumbnail = poster(video);
      if (video.duration) thumbnail.append(el('span', 'home-playlist-duration', video.duration));
      item.append(thumbnail, el('span', 'home-playlist-title', video.title));
      item.addEventListener('click', () => playInline(video));
      buttons.set(video.id, item);
      playlist.append(item);
    }
  }
  function createTile(video, index) {
    const article = el('article', 'cinema-tile cinema-enter');
    article.style.setProperty('--enter-delay', `${Math.min(index, 8) * 48}ms`);
    const inside = el('div', 'cinema-tile__inside');
    const visual = el('button', 'cinema-tile__visual');
    visual.type = 'button';
    visual.setAttribute('aria-label', `Play ${video.title}`);
    visual.append(poster(video));
    const top = el('span', 'cinema-tile__top');
    top.append(el('span','cinema-chip',categoryText(video)));
    if (video.duration) top.append(el('span','cinema-chip',video.duration));
    visual.append(top, playIcon('cinema-play--tile'));
    visual.addEventListener('click', () => play(video, index, visual));
    const copy = el('div', 'cinema-tile__copy');
    const title = el('h4','cinema-tile__title');
    const titleButton = el('button','cinema-tile__title-button',video.title);
    titleButton.type='button'; titleButton.setAttribute('aria-label',`Play ${video.title} in pop-up player`);
    titleButton.addEventListener('click',()=>play(video,index,titleButton));
    title.append(titleButton);
    const description = el('p','cinema-tile__description',video.shortDescription);
    const watch = el('button','cinema-tile__watch','Play video');
    watch.type='button'; watch.setAttribute('aria-label',`Open ${video.title} in video player`);
    watch.addEventListener('click',()=>play(video,index,watch));
    const external = el('a','cinema-tile__external','WATCH ON YOUTUBE ↗');
    external.href = ytWatch(video.id);
    external.target = '_blank'; external.rel = 'noopener noreferrer';
    copy.append(title);
    if (video.shortDescription) copy.append(description);
    copy.append(watch,external);
    const caseLink = createCaseLink(video);
    if (caseLink) copy.append(caseLink);
    inside.append(visual,copy);
    article.append(inside);
    return article;
  }

  function drawFilters() {
    const names = ['all', ...new Set(videos.map(v => v.category))];
    filters.replaceChildren();
    for (const name of names) {
      const count = name === 'all' ? videos.length : videos.filter(v => v.category === name).length;
      const selected = name === category;
      const button = el('button', `cinema-filter${selected?' is-active':''}`);
      button.type = 'button';
      button.setAttribute('aria-pressed', String(selected));
      const label = el('span','cinema-filter__label', name === 'all' ? 'All videos' : name);
      const counter = el('span','cinema-filter__count',twoDigits(count));
      button.append(label,counter);
      button.addEventListener('click', () => { if (category !== name) { category = name; drawFilters(); render(); }});
      filters.append(button);
    }
  }
  function showEmpty(reason) {
    if (!reason) { empty.hidden = true; return; }
    empty.hidden = false;
    if (reason === 'empty') {
      emptyTitle.textContent = 'The first frame is coming.';
      emptyMessage.textContent = loadFailed
        ? 'The video library is temporarily unavailable. Please visit the YouTube channel to watch the latest uploads.'
        : 'Published videos from the portfolio dashboard will appear here automatically.';
    } else {
      emptyTitle.textContent = 'No films match that search.';
      emptyMessage.textContent = 'Try a different topic or reset your filters to browse the complete collection.';
    }
    clearFilters.hidden = reason !== 'no-match';
  }
  function render() {
    if (compact) { renderCompact(); return; }
    const query = (search.value || '').trim().toLocaleLowerCase();
    visible = videos.filter(v => (category === 'all' || v.category === category) && (!query || [v.title,v.description,v.shortDescription,v.category].some(s => s.toLocaleLowerCase().includes(query))));
    if (revealObserver) revealObserver.disconnect();
    grid.replaceChildren();
    grid.scrollLeft = 0;
    showEmpty(visible.length ? null : videos.length ? 'no-match' : 'empty');
    const fragment = document.createDocumentFragment();
    visible.forEach((video, index) => fragment.append(createTile(video, index)));
    grid.append(fragment);
    setStatus(visible.length ? `${visible.length} ${visible.length === 1 ? 'video' : 'videos'} in this collection`
      : videos.length ? 'No videos found. Try another search or category.'
      : loadFailed ? 'Video library unavailable; use the YouTube channel link.' : 'No published videos yet');
    setupReveals();
    updateFilmstrip();
  }
  clearFilters?.addEventListener('click', () => {category = 'all';search.value='';drawFilters();render();search.focus();});
  search?.addEventListener('input', render);

  function setupReveals() {
    const elements = grid.querySelectorAll('.cinema-enter');
    if (reducedMotion.matches || !('IntersectionObserver' in window)) {
      elements.forEach(item=>item.classList.add('is-visible'));
      return;
    }
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {if (entry.isIntersecting) {entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target);}});
    }, {rootMargin:'0px 0px 50px 0px',threshold:.07});
    elements.forEach(item => revealObserver.observe(item));
  }
  function setView(nextView) {
    if (nextView !== 'grid' && nextView !== 'filmstrip') return;
    view = nextView;
    grid.classList.toggle('is-filmstrip',view === 'filmstrip');
    section.querySelectorAll('[data-cinema-view]').forEach(btn => {
      const selected = btn.dataset.cinemaView === view;
      btn.classList.toggle('is-active',selected);
      btn.setAttribute('aria-pressed',String(selected));
    });
    grid.scrollLeft = 0;
    updateFilmstrip();
  }
  section.querySelectorAll('[data-cinema-view]').forEach(btn=>btn.addEventListener('click',()=>setView(btn.dataset.cinemaView)));
  function scrollStep() {
    const card = $('.cinema-tile',grid);
    if (!card) return grid.clientWidth;
    return card.getBoundingClientRect().width + (parseFloat(getComputedStyle(grid).columnGap)||0);
  }
  function updateFilmstrip() {
    scrollQueued = false;
    const max = Math.max(0,grid.scrollWidth-grid.clientWidth);
    const overflowing = view === 'filmstrip' && max > 3;
    filmstripFooter.hidden = !overflowing;
    prev.disabled = !overflowing || grid.scrollLeft<=3;
    next.disabled = !overflowing || grid.scrollLeft>=max-3;
    const count = grid.childElementCount;
    const current = count ? Math.min(count,Math.max(1,Math.round(grid.scrollLeft/Math.max(1,scrollStep()))+1)) : 0;
    position.textContent = `${twoDigits(current)} / ${twoDigits(count)}`;
    if (max > 0) {
      const width = Math.max(12,grid.clientWidth/grid.scrollWidth*100);
      progressThumb.style.width = `${width}%`;
      progressThumb.style.left = `${(100-width)*Math.min(1,Math.max(0,grid.scrollLeft/max))}%`;
    }
  }
  function scheduleFilmstrip() {if (!scrollQueued) {scrollQueued=true;requestAnimationFrame(updateFilmstrip);}}
  grid?.addEventListener('scroll',scheduleFilmstrip,{passive:true});
  function advance(direction) {grid.scrollBy({left:scrollStep()*direction,behavior:reducedMotion.matches?'auto':'smooth'});scheduleFilmstrip();}
  prev?.addEventListener('click',()=>advance(-1));
  next?.addEventListener('click',()=>advance(1));
  grid?.addEventListener('keydown',event=>{
    if (event.target!==grid || view!=='filmstrip') return;
    if (event.key==='ArrowRight'||event.key==='ArrowLeft') {event.preventDefault();advance(event.key==='ArrowRight'?1:-1);}
  });
  if (grid) window.addEventListener('resize',scheduleFilmstrip,{passive:true});

  async function fetchJson(path) {
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),12000);
    try {
      const url = new URL(`rest/v1/${path}`, `${String(config.url).replace(/\/$/,'')}/`);
      const response = await fetch(url,{headers:{apikey:config.key,Accept:'application/json'},cache:'no-store',signal:controller.signal});
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } finally {clearTimeout(timeout);}
  }
  async function initialize() {
    const yearNode = $('#cinemaCurrentYear');
    if (yearNode) yearNode.textContent = String(new Date().getFullYear());
    applyChannel(config.channelUrl);
    let rows = null;
    if (Array.isArray(config.videos)) {
      rows = config.videos;
    } else if (config.url && config.key && /^https:\/\//.test(config.url)) {
      const [profileResult, videoResult] = await Promise.allSettled([
        fetchJson('portfolio_profile?id=eq.main&select=youtube_channel_url'),
        fetchJson('portfolio_videos?select=id,title,description,category,youtube_id,sort_order,duration&is_published=eq.true&order=sort_order.asc,created_at.desc')
      ]);
      if (profileResult.status === 'fulfilled') applyChannel(profileResult.value?.[0]?.youtube_channel_url || config.channelUrl);
      if (videoResult.status === 'fulfilled') rows = videoResult.value;
      else {loadFailed=true; console.warn('[YouTube showcase] Failed to load published videos:',videoResult.reason);}
    }
    videos = normalizeVideos(rows);
    if (countDisplay) countDisplay.textContent = twoDigits(videos.length);
    if (filters) drawFilters();
    render();
    section.dataset.cinemaReady = 'true';
  }
  initialize().catch(error=>{
    loadFailed=true;
    console.warn('[YouTube showcase] Could not initialize:',error);
    videos=[];if (filters) drawFilters();render();section.dataset.cinemaReady='true';
  });
  window.PortfolioYouTube = Object.freeze({videoId,channelUrl,version:scriptVersion,refresh:initialize});
})();
