const {test,expect,newFixtureContext} = require('./media-fixtures.cjs');
const pages = ['/', '/projects.html', '/certifications.html', '/profile.html', '/contact.html', '/owner.html'];
for (const route of pages) {
  test(`mobile and desktop smoke ${route}`, async ({ browser }) => {
    for (const viewport of [{ width: 390, height: 844 }, { width: 1366, height: 768 }]) {
      const context = await newFixtureContext(browser, { viewport, reducedMotion: 'reduce' });
      const page = await context.newPage();
      const localErrors = [];
      page.on('pageerror', error => { if (!/network|fetch|supabase|unauthorized|authentication/i.test(error.message)) localErrors.push(error.message); });
      const response = await page.goto(`http://127.0.0.1:4173${route}`, { waitUntil: 'domcontentloaded' });
      expect(response.status()).toBeLessThan(400);
      await expect(page.locator('body')).toBeVisible();
      expect(await page.title()).not.toBe('');
      // Only validate layout when all page-specific boot scripts have had a chance to run.
      await page.waitForTimeout(700);
      const width = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(width).toBeLessThanOrEqual(viewport.width + 8);
      expect(localErrors, `Unexpected browser exceptions at ${route}`).toEqual([]);
      await context.close();
    }
  });
}

test('analytics hero and light-mode action contrast', async ({ browser }) => {
  for (const width of [390, 1366]) {
    const context = await newFixtureContext(browser, { viewport: { width, height: 844 }, reducedMotion: 'reduce' });
    try {
      const page = await context.newPage();
      await page.route('**/rest/v1/portfolio_projects?**', route => route.fulfill({ json: [] }));
      await page.goto('http://127.0.0.1:4173/');
      const hero = page.locator('#home.hero');
      await expect(hero.locator('h1')).toBeVisible();
      await expect(hero.locator('#heroInsightWorkflow')).toHaveCount(0);
      await expect(hero.locator('#heroWorkspaceImage')).toHaveCSS('animation-name','none');
      expect(await hero.evaluate(element => element.scrollWidth)).toBeLessThanOrEqual(width + 1);

      for (const route of ['/', '/contact.html']) {
        if (route !== '/') await page.goto('http://127.0.0.1:4173' + route);
        await page.evaluate(() => {
          document.documentElement.dataset.theme = 'light';
        });
        const selectors = route === '/'
          ? ['.nav-contact']
          : ['#contactSubmit', '.v47-contact-option[data-profile-link="email"]', '.contact-fallback a'];
        for (const selector of selectors) {
          await expect(page.locator(selector)).toHaveCSS('color', 'rgb(255, 255, 255)');
          await expect(page.locator(selector)).toHaveCSS('background-color', 'rgb(52, 38, 50)');
        }
      }
    } finally {
      await context.close();
    }
  }
});

test('workspace background is static even without reduced motion', async ({ browser }) => {
  for (const width of [390, 1366]) {
    const context = await newFixtureContext(browser, { viewport: { width, height: 844 }, reducedMotion: 'no-preference' });
    try {
      const page = await context.newPage();
      await page.goto('http://127.0.0.1:4173/');
      await expect(page.locator('#heroInsightWorkflow')).toHaveCount(0);
      await expect(page.locator('#heroWorkspaceImage')).toHaveCSS('animation-name','none');
      await expect(page.locator('#heroWorkspaceImage')).toHaveCSS('transform','none');
    } finally { await context.close(); }
  }
});

test('featured report follows the homepage project and recovers from a broken screenshot', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let copy = { 'homepage.featuredProjectId': '__weekly__' };
  const projects = [
    {
      id: 'demo-a', title: 'Fleet report', is_published: true,
      media_gallery: ['gallery/missing-a.png', 'gallery/report-a.png', 'gallery/report-a-second.png'],
      case_study: { data_sources: 'Rental records.', approach: 'Trips by vehicle.', objectives: 'Which vehicles need attention?' }
    },
    {
      id: 'demo-b', title: 'Sales report', is_published: true,
      media_gallery: ['gallery/missing-b.png', 'gallery/report-b.png', 'gallery/report-b-second.png'],
      case_study: { data_sources: 'Sales records.', approach: 'Orders by region.', objectives: 'Where did sales change?' }
    },
  ];
  await page.route('**/rest/v1/portfolio_projects?**', route => route.fulfill({ json: projects }));
  await page.route('**/rest/v1/portfolio_profile?**', route => route.fulfill({ json: [{ site_copy: copy }] }));
  await page.route('**/gallery/missing-*.png', route => route.fulfill({ status: 404 }));
  await page.route('**/gallery/report-*.png', route => route.fulfill({
    contentType: 'image/png',
    body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a3uoAAAAASUVORK5CYII=', 'base64'),
  }));
  await page.goto('http://127.0.0.1:4173/');
  const card = page.locator('#featuredProjectCard');
  const title = card.locator('[data-featured="title"]').first();
  await expect(title).toHaveText(/Fleet report|Sales report/);
  const current = await title.textContent();
  const selected = projects.find(project => project.title === current);
  expect(selected).toBeDefined();
  await expect(page.locator('#heroInsightWorkflow')).toHaveCount(0);
  await expect(card.locator('[data-featured="image"]')).toHaveAttribute('src', /gallery\/report-[ab]\.png$/);
  await expect(page.locator('#homeSelectedGrid .editorial-project-card')).toHaveCount(1);
  await card.locator('[data-gallery-step="1"]').click();
  await expect(card.locator('[data-featured="image"]')).toHaveAttribute('src', /gallery\/report-[ab]-second\.png$/);
  const next = projects.find(project => project !== selected);
  copy = { 'homepage.featuredProjectId': next.id };
  await page.reload();
  await expect(title).toHaveText(next.title);
  await expect(card.locator('[data-featured="primary-action"]')).toHaveAttribute('href', 'case-study.html?id=' + next.id);
});

test('portfolio stats stay aligned on narrow screens', async ({ page }) => {
  for (const width of [320, 390, 667]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('http://127.0.0.1:4173/');
    const strip = page.getByRole('list', { name: 'Portfolio quick statistics' });
    const rows = strip.getByRole('listitem');
    await expect(rows).toHaveCount(3);
    const layout = await rows.evaluateAll(items => items.map(item => {
      const row = item.getBoundingClientRect();
      const copy = item.querySelector('.hero-stat-copy').getBoundingClientRect();
      const value = item.querySelector('[data-home-stat-value]').getBoundingClientRect();
      return { top: row.top, left: row.left, right: row.right, copyLeft: copy.left, copyRight: copy.right, valueRight: value.right };
    }));
    for (const [index, row] of layout.entries()) {
      expect(row.left).toBeCloseTo(layout[0].left);
      expect(row.copyLeft).toBeGreaterThan(row.valueRight);
      expect(row.copyRight).toBeLessThan(row.right);
      expect(row.right).toBeLessThanOrEqual(width);
      if (index > 0) expect(row.top).toBeGreaterThan(layout[index - 1].top);
    }
    await expect(strip.getByRole('link', { name: /Browse projects/ })).toHaveAttribute('href', '/projects.html');
    await expect(strip.getByRole('link', { name: /View industries/ })).toHaveAttribute('href', '/profile.html#industry-experience');
  }
});

test('project gallery curates, sorts, and searches one set of cards', async ({ page }) => {
  const projects = [
    ['5776436b-88a0-4c5a-a85b-b2e306d391dd', 'Fleet sample', 'dashboard', '2026-01-01'],
    ['5460cdee-ef9e-44f2-9903-93f31f3551ee', 'Hospital sample', 'dashboard', '2026-01-02'],
    ['30252fc8-9b3a-4329-a8ea-7cee72fb105f', 'Coffee sample', 'dashboard', '2026-01-03'],
    ['86aa3a68-34d0-4237-bdc8-6a3df4220050', 'Analysis sample', 'analysis', '2026-01-04'],
  ].map(([id, title, category, created_at]) => ({
    id, title, category, created_at, is_published: true,
    summary: title + ' summary', tools: ['Power BI', 'Excel', 'DAX', 'SQL'],
  }));
  await page.route(/\/rest\/v1\/portfolio_projects\?/, route => route.fulfill({ json: projects }));
  await page.goto('http://127.0.0.1:4173/projects.html');
  const cards = page.locator('#publicProjectsGrid .project');
  const titles = cards.locator('h3');
  const sort = page.getByLabel('Sort', { exact: true });
  await expect(titles).toHaveText(['Fleet sample', 'Hospital sample', 'Coffee sample', 'Analysis sample']);
  await expect(cards.first().locator('.project-tech-pill')).toHaveCount(3);
  await sort.selectOption('newest');
  await expect(titles).toHaveText(['Analysis sample', 'Coffee sample', 'Hospital sample', 'Fleet sample']);
  await sort.selectOption('title');
  await expect(titles).toHaveText(['Analysis sample', 'Coffee sample', 'Fleet sample', 'Hospital sample']);
  await page.getByRole('searchbox', { name: 'Search portfolio projects' }).fill('SQL');
  await expect(page.locator('#publicProjectsGrid .project:visible')).toHaveCount(4);
  await page.getByRole('searchbox', { name: 'Search portfolio projects' }).fill('hospital');
  await expect(page.locator('#publicProjectsGrid .project:visible h3')).toHaveText(['Hospital sample']);
  await expect(cards).toHaveCount(4);
});

test('homepage places the featured report and copy in distinct desktop columns', async ({ page }) => {
  await page.route(/\/rest\/v1\/portfolio_projects\?/, route => route.fulfill({ json: [{
    id: '5776436b-88a0-4c5a-a85b-b2e306d391dd', title: 'Featured report', category: 'dashboard',
    summary: 'Example report summary', is_published: true
  }] }));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('http://127.0.0.1:4173/');
  const card = page.locator('#featuredProjectCard');
  await expect(card).toBeVisible();
  const cover = card.locator(':scope > .featured-project-cover');
  const copy = card.locator(':scope > .featured-project-content');
  const desktop = await Promise.all([cover.boundingBox(), copy.boundingBox()]);
  expect(desktop[1].x).toBeGreaterThan(desktop[0].x);
  expect(desktop[0].x + desktop[0].width).toBeLessThanOrEqual(desktop[1].x + 1);
  await page.setViewportSize({ width: 390, height: 844 });
  const mobile = await Promise.all([cover.boundingBox(), copy.boundingBox()]);
  expect(mobile[1].y).toBeGreaterThan(mobile[0].y);
  expect(mobile[1].x).toBeCloseTo(mobile[0].x);
});


test('profile tool cards size to their content and fill the last row', async ({ page }) => {
  await page.route('**/rest/v1/portfolio_profile?**', route => route.fulfill({ json: [{
    skills: ['Power BI', 'Excel', 'SQL', 'Claude', 'Dashboard design'],
    skill_metadata: {
      'Power BI': { related_skills: Array.from({ length: 15 }, (_, index) => 'Reporting workflow ' + index) },
      'Dashboard design': { kind: 'capability' }
    }
  }] }));
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('http://127.0.0.1:4173/profile.html');
  const cards = page.locator('#publicTechnicalTools > button');
  await expect(cards).toHaveCount(4);
  const [tall, short, last] = await Promise.all([0, 1, 3].map(index => cards.nth(index).boundingBox()));
  expect(tall.height).toBeGreaterThan(short.height);
  expect(last.width).toBeGreaterThan(tall.width * 2);
  const capabilities = await page.locator('.v50-capability-section').boundingBox();
  expect(capabilities.y - (last.y + last.height)).toBeGreaterThan(40);

  await page.setViewportSize({ width: 360, height: 800 });
  const card = await cards.first().boundingBox();
  const chips = await cards.first().locator('.v50-related-skill-chips').boundingBox();
  expect(chips.width).toBeGreaterThan(card.width * .8);
  expect(card.x + card.width).toBeLessThanOrEqual(361);
});


test('published Petrol Teal survives the public theme toggle and reload', async ({ page }) => {
  await page.route('**/rest/v1/portfolio_profile?**', route => route.fulfill({ json: [{
    active_palette: 'teal', site_copy: { 'appearance.mode': 'light' }
  }] }));
  await page.goto('http://127.0.0.1:4173/');
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-palette', 'teal');
  await expect(root).toHaveAttribute('data-theme', 'light');
  await expect(root).toHaveCSS('background-color', 'rgb(238, 251, 250)');
  await page.locator('[data-theme-switch]:visible').first().click();
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect(root).toHaveAttribute('data-palette', 'teal');
  await expect(root).toHaveCSS('background-color', 'rgb(5, 9, 13)');
  await expect(root).toHaveCSS('--resolved-primary', '#59E5E1');
  await expect(page.locator('#themeFavicon')).toHaveAttribute('href', /portfolio-mark-teal/);
  await page.reload();
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect(root).toHaveAttribute('data-palette', 'teal');
});


test('website appearance has 30 presets, independent preview and three default modes', async ({ page }) => {
  await page.route('**/owner.html', async route => {
    const response = await route.fetch();
    const html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    await route.fulfill({ response, body: html });
  });
  await page.route('**/rest/v1/portfolio_profile?**', route => route.fulfill({
    json: [{ active_palette: 'teal', site_copy: { 'appearance.mode': 'light' } }],
  }));
  await page.goto('http://127.0.0.1:4173/owner.html');
  await page.addScriptTag({ url: '/site-palette-bootstrap.js' });
  await page.evaluate(() => window.PortfolioSitePalette.ready);
  await page.addScriptTag({ url: '/owner-palette.js' });
  await page.evaluate(() => document.querySelector('#adminAppearanceSlot [data-palette-toggle]').click());
  const editor = page.locator('#ownerPaletteMenu');
  const select = editor.locator('#studioThemeSelect');
  await expect(select.locator('option')).toHaveCount(30);
  await expect(editor.locator('[data-theme-colour],#studioColourHex,.studio-customize-theme')).toHaveCount(0);
  await expect(editor.locator('#studioApplyTheme')).toBeDisabled();
  await editor.locator('[data-preview-mode-choice="dark"]').evaluate(b=>b.click());
  await expect(editor.locator('.v55-theme-preview')).toHaveAttribute('data-preview-mode','dark');
  await expect(editor.locator('[data-site-mode-choice="light"]')).toHaveAttribute('aria-pressed','true');
  await expect(editor.locator('#studioApplyTheme')).toBeDisabled();
  await select.evaluate(el=>{el.value='blue';el.dispatchEvent(new Event('change',{bubbles:true}));});
  await expect(editor.locator('#studioApplyTheme')).toBeEnabled();
  await expect(page.locator('html')).toHaveAttribute('data-palette','teal');
  await editor.locator('[data-site-mode-choice="system"]').evaluate(b=>b.click());
  await expect(editor.locator('[data-site-mode-choice="system"]')).toHaveAttribute('aria-pressed','true');
  await editor.locator('#studioResetDraft').evaluate(b=>b.click());
  await expect(select).toHaveValue('teal');
  await expect(editor.locator('#studioApplyTheme')).toBeDisabled();
});

test('sign-in card fits desktop and mobile in light and dark', async ({ page }) => {
  await page.route('**/owner.html', async route => {
    const response = await route.fetch();
    const html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    await route.fulfill({ response, body: html });
  });
  for (const [width, mode] of [[1200, 'dark'], [1200, 'light'], [360, 'dark'], [360, 'light']]) {
    await page.setViewportSize({ width, height: 620 });
    await page.goto('http://127.0.0.1:4173/owner.html');
    await page.route('**/rest/v1/portfolio_profile?**',route=>route.fulfill({json:[]}));
    await page.addScriptTag({url:'/site-palette-bootstrap.js'});
    await page.evaluate(async mode => {await window.PortfolioSitePalette.ready;Object.assign(document.documentElement.dataset,{theme:mode,adminMode:mode,studioStartup:'ready'});window.PortfolioSitePalette.apply('teal');window.PortfolioSitePalette.applyMode(mode,true);},mode);
    const card = page.locator('#authPanel');
    await expect(card.locator('#loginPassword')).toBeVisible();
    await expect(card.locator('#loginEmail')).toHaveAttribute('readonly', '');
    expect(await card.locator('.auth-feedback-slot').evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThan(25);
    await expect(card.locator('.auth-content')).toHaveCSS('background-color', mode === 'dark' ? 'rgb(14, 28, 33)' : 'rgb(255, 255, 255)');
    if (width < 761) await expect(card.locator('.signin-cover')).toBeHidden();
    else await expect(card.locator('.auth-brand')).toBeHidden();
    expect(await card.evaluate(node => node.getBoundingClientRect().right)).toBeLessThanOrEqual(width);
    await expect(card.locator('#ownerSignIn')).toBeEnabled();
    const contrasts = await card.evaluate(panel => {
      const luminance = color => {
        const channels = color.match(/[\d.]+/g).slice(0, 3).map(Number);
        const linear = channels.map(channel => {
          const value = channel / 255;
          return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
      };
      const feedback = panel.querySelector('#authMessage');
      feedback.textContent = 'Unable to sign in.';
      feedback.dataset.error = 'true';
      const pairs = [
        ['#loginTitle', '.auth-content'],
        ['label[for="loginEmail"] span', '.auth-content'],
        ['label[for="loginPassword"]', '.auth-content'],
        ['#loginEmail', '.auth-field-wrap'],
        ['#loginPassword', '.password-field', '::placeholder'],
        ['#togglePassword', '.password-field'],
        ['#requestPasswordReset', '.auth-content'],
        ['#ownerSignIn span', '#ownerSignIn'],
        ['.owner-login-note a', '.auth-content'],
        ['#authMessage', '#authMessage']
      ];
      return pairs.map(([selector, surface, pseudo]) => {
        const foregroundStyle = getComputedStyle(panel.querySelector(selector), pseudo);
        const foreground = luminance(foregroundStyle.webkitTextFillColor || foregroundStyle.color);
        const background = luminance(getComputedStyle(panel.querySelector(surface)).backgroundColor);
        return [selector + (pseudo || ''), (Math.max(foreground, background) + 0.05) /
          (Math.min(foreground, background) + 0.05)];
      });
    });
    for (const [selector, ratio] of contrasts) {
      expect(ratio, `${mode} mode contrast for ${selector}`).toBeGreaterThanOrEqual(4.5);
    }
  }
});


test('built case study styles keep sidebar, facts and evidence responsive', async ({ page }) => {
  await page.route('**/case-study.html', async route => {
    const response = await route.fetch();
    const html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    await route.fulfill({ response, body: html });
  });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('http://127.0.0.1:4173/case-study.html');
  await page.evaluate(() => {
    Object.assign(document.documentElement.dataset, {theme: 'light', palette: 'teal'});
    document.querySelector('#caseLoading').hidden = true;
    document.querySelector('#caseDetail').hidden = false;
    document.querySelector('#caseEvidence').hidden = false;
    document.querySelector('#caseFactsList').innerHTML = '<div class="case-fact"><dt>Type</dt><dd>BI</dd></div><div class="case-fact"><dt>Tools</dt><dd>Power BI Desktop and Microsoft Excel</dd></div>';
    document.querySelector('#caseLinks').innerHTML = '<a class="case-evidence-link" href="#"><span class="case-evidence-link__label">View report</span></a><a class="case-evidence-link" href="#"><span class="case-evidence-link__label">Open Power BI report</span></a>';
  });
  const sidebar = page.locator('.case-sidebar');
  await expect(sidebar).toHaveCSS('border-top-left-radius', '18px');
  await expect(sidebar).toHaveCSS('position', 'sticky');
  for (const width of [1280, 360]) {
    await page.setViewportSize({ width, height: 900 });
    for (const selector of ['#caseFactsList', '#caseLinks']) {
      const region = page.locator(selector);
      await expect(region).toHaveCSS('display', 'flex');
      const widths = await region.evaluate(node => [node, ...node.children].map(el => el.getBoundingClientRect().width));
      expect(widths[1]).toBeLessThan(widths[2]);
      expect(widths[2]).toBeLessThanOrEqual(widths[0]);
    }
  }
  await expect(sidebar).toHaveCSS('position', 'static');
});


test('professional bio previews the first paragraph and opens the full biography', async ({ page }) => {
  await page.route('**/profile.html', async route => {
    const response = await route.fetch();
    const html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    await route.fulfill({ response, body: html });
  });
  await page.goto('http://127.0.0.1:4173/profile.html');
  const paragraphs = ['A complete opening paragraph describes the portfolio. '.repeat(6).trim(), 'A second paragraph gives more detail.'];
  await page.evaluate(parts => {
    Object.assign(document.documentElement.dataset, { theme: 'light', palette: 'teal' });
    document.documentElement.classList.add('page-ready');
    document.querySelector('.about-story-panel').classList.remove('reveal');
    document.querySelector('#aboutBio').textContent = parts.join('\n\n');
  }, paragraphs);
  await page.addScriptTag({ url: '/about-showcase.js' });
  const card = page.locator('.about-story-panel');
  const preview = page.locator('#aboutBioPreview');
  const button = page.getByRole('button', { name: /Read full biography/ });
  const dialog = page.locator('#aboutBioDialog');
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(card).toHaveCSS('contain', 'none');
    await expect(preview).toHaveText(paragraphs[0]);
    await expect(page.locator('#aboutBio')).toBeHidden();
    await expect(button).toBeVisible();
    const fits = await card.evaluate(node => node.querySelector('#aboutBioPreview').getBoundingClientRect().bottom < node.getBoundingClientRect().bottom);
    expect(fits).toBe(true);
    await button.click({ force: true });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('#aboutBioFull p')).toHaveText(paragraphs);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  }
});


test('workspace photograph covers the full homepage hero on desktop and mobile', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('http://127.0.0.1:4173/');
  const hero = page.locator('#home.hero');
  const backdrop = hero.locator(':scope > .hero-workspace-backdrop');
  const photo = backdrop.locator('#heroWorkspaceImage');
  await expect.poll(() => photo.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
  await expect(photo).toHaveCSS('animation-name', 'none');
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(async () => {
      const [frame, layer] = await Promise.all([hero.boundingBox(), backdrop.boundingBox()]);
      return frame && layer && ['x','y','width','height'].every(key => Math.abs(frame[key] - layer[key]) <= 2);
    }).toBe(true);
    await expect(photo).toHaveCSS('object-fit', 'cover');
  }
});


test('homepage keeps a floating gradient header and hides only the desktop scrollbar', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:4173/');
  const header = page.locator('#siteHeader');
  const shell = header.locator('.nav-shell');
  await expect(header).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(shell).toHaveCSS('background-image', /linear-gradient/);
  await expect(page.locator('html')).toHaveCSS('scrollbar-width', 'none');
  await page.mouse.move(300, 650);
  await page.mouse.wheel(0, 540);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(16);
  await expect(header).toHaveAttribute('data-past-top', '');
  await page.setViewportSize({ width: 390, height: 850 });
  await expect(page.locator('html')).not.toHaveCSS('scrollbar-width', 'none');
  await expect(header.locator('#menuBtn')).toBeVisible();
});

test('mobile menu exposes one set of links and groups navigation tools below them', async ({ browser }) => {
  const context = await newFixtureContext(browser, { viewport: { width: 320, height: 720 }, reducedMotion: 'reduce' });
  try {
    const page = await context.newPage();
    for (const route of ['/', '/profile.html', '/projects.html', '/certifications.html', '/contact.html']) {
      await page.goto('http://127.0.0.1:4173' + route);
      const toggle = page.locator('#menuBtn');
      await toggle.click();
      const menu = page.getByRole('navigation', { name: 'Mobile navigation' });
      const links = menu.getByRole('link');
      await expect(links).toHaveText([/Home/, /Profile/, /Projects/, /Certifications/, /Contact/]);
      const current = menu.locator('a[aria-current="page"]');
      await expect(current).toHaveAttribute('href', route);
      await expect(current).toBeFocused();
      expect(await current.evaluate(el => getComputedStyle(el, '::after').borderRightWidth)).toBe('2px');
      const heights = await links.evaluateAll(items => items.map(el => el.getBoundingClientRect().height));
      expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(1);
      const backdrop = page.locator('.mobile-navigation-backdrop');
      await expect(backdrop).toBeVisible();
      await expect(backdrop).toHaveCSS('backdrop-filter', 'blur(7px)');
      expect(await page.evaluate(() => document.elementFromPoint(3, innerHeight - 4)?.classList.contains('mobile-navigation-backdrop'))).toBe(true);
      const tools = menu.getByRole('group', { name: 'Navigation tools' });
      await expect(tools.getByRole('button', { name: 'Search portfolio sections' })).toBeVisible();
      await expect(tools.locator('[data-theme-switch]')).toBeVisible();
      expect(await menu.evaluate(el => el.scrollWidth)).toBeLessThanOrEqual(await menu.evaluate(el => el.clientWidth));
      await page.keyboard.press('Escape');
      await expect(toggle).toBeFocused();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(backdrop).toBeHidden();
      if (route === '/profile.html') {
        await toggle.click();
        await page.mouse.click(3, 716);
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await expect(backdrop).toBeHidden();
        await expect(toggle).toBeFocused();
      }
    }
  } finally {
    await context.close();
  }
});

test('public footers keep a single FAQ link and compact mobile shortcuts', async ({ browser }) => {
  const context = await newFixtureContext(browser, { viewport: { width: 320, height: 720 }, reducedMotion: 'reduce' });
  try {
    const page = await context.newPage();
    for (const route of ['/', '/contact.html', '/videos.html', '/questions.html']) {
      await page.goto('http://127.0.0.1:4173' + route);
      const footer = page.getByRole('contentinfo', { name: 'Portfolio footer' });
      await expect(footer.getByRole('link', { name: 'FAQ', exact: true })).toHaveCount(1);
      await expect(footer.getByRole('link', { name: /Start a conversation/ })).toHaveCount(route === '/contact.html' ? 0 : 1);
      const nav = footer.getByRole('navigation', { name: 'Footer navigation' });
      await expect(nav.getByRole('link')).toHaveCount(4);
      const positions = await nav.locator('a').evaluateAll(links => links.map(link => {
        const rect = link.getBoundingClientRect();
        return { top: rect.top, right: rect.right, height: rect.height };
      }));
      expect(positions[0].top).toBe(positions[1].top);
      expect(positions[2].top).toBe(positions[3].top);
      expect(positions[2].top).toBeGreaterThan(positions[0].top);
      expect(positions.every(rect => rect.right <= 321 && rect.height >= 44)).toBe(true);
      await expect(footer.getByRole('link', { name: /Back to top/ })).toBeVisible();
    }
  } finally {
    await context.close();
  }
});


test('premium public surfaces and AI backdrop respond to both modes without blurring the panel',async({browser})=>{
 const context=await newFixtureContext(browser,{viewport:{width:1440,height:900},reducedMotion:'reduce'});
 try{
  const page=await context.newPage();
  await page.goto('http://127.0.0.1:4173/');
  await page.evaluate(async()=>{await window.PortfolioSitePalette.ready;window.PortfolioSitePalette.apply('monochrome');window.PortfolioSitePalette.applyMode('dark',true);});
  const nav=page.locator('#siteHeader .nav-shell');
  await expect(nav).toHaveCSS('border-top-left-radius','36px');
  const launcher=page.locator('#aiLauncher');
  const backdrop=page.locator('.ai-panel-backdrop');
  const dialog=page.locator('#aiWindow');
  for(const mode of ['dark','light']){
   await page.evaluate(mode=>window.PortfolioSitePalette.applyMode(mode,true),mode);
   await launcher.click();
   await expect(backdrop).toBeVisible();
   await expect(backdrop).toHaveCSS('backdrop-filter','blur(10px)');
   await expect(dialog).toHaveCSS('filter','none');
   await expect(dialog).toHaveAttribute('aria-modal','true');
   await page.keyboard.press('Escape');
   await expect(backdrop).toBeHidden();
   await expect(launcher).toBeFocused();
  }
  await page.setViewportSize({width:390,height:850});
  await expect(nav).toHaveCSS('border-top-left-radius','26px');
  await page.locator('#menuBtn').click();
  await expect(page.locator('#mobilePanel')).toHaveCSS('border-top-left-radius','26px');
  await page.keyboard.press('Escape');
 }finally{await context.close();}
});


test('premium case study renders published evidence and responsive section navigation',async({browser})=>{
 const context=await newFixtureContext(browser,{viewport:{width:1440,height:900},reducedMotion:'reduce'});
 const project={id:'e80638f6-e739-4a74-a29a-7966a99c11cb',title:'Fixture sales dashboard',summary:'A published dashboard summary.',category:'dashboard',tools:['Power BI','DAX'],cover_path:'covers/fixture.png',media_gallery:['gallery/fixture.png'],report_path:'reports/fixture.pdf',case_study:{problem:'Reporting was manual.',approach:'Built a semantic model.',impact:'Reduced manual reporting.',impact_verified:true}};
 try{
  await context.route('**/rest/v1/portfolio_projects?**',r=>r.fulfill({json:[project]}));
  await context.route('**/rest/v1/portfolio_profile?**',r=>r.fulfill({json:[]}));
  await context.route('**/rest/v1/project_public_reviews?**',r=>r.fulfill({json:[]}));
  const page=await context.newPage();
  await page.goto('http://127.0.0.1:4173/case-study.html?id='+project.id);
  await expect(page.locator('#caseTitle')).toHaveText(project.title);
  await expect(page.locator('#caseOverview')).toBeHidden();
  await expect(page.locator('#caseImpact')).toBeVisible();
  await expect(page.locator('#caseHeroReport')).toBeVisible();
  await expect(page.locator('#caseEvidence .case-report-preview')).toBeVisible();
  await expect(page.locator('#caseHeroTools')).toContainText('Power BI');
  await page.locator('#caseHeroMedia .case-media-open').click();
  await expect(page.locator('#caseMediaDialog')).toBeVisible();
  await expect(page.locator('#caseViewerCount')).toHaveText('1 / 2');
  await page.locator('#caseViewerNext').click();
  await expect(page.locator('#caseViewerCount')).toHaveText('2 / 2');
  await page.locator('#caseViewerZoomIn').click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#caseMediaDialog')).toBeHidden();
  await expect(page.locator('#caseHeroMedia .case-media-open')).toBeFocused();
  // Exercise actual PDF.js decoding, rendering and navigation using a local
  // synthetic report; no public storage reads or private project files.
  const {PDFDocument}=require('pdf-lib');
  const pdf=await PDFDocument.create();pdf.addPage([360,480]);pdf.addPage([360,480]);
  const bytes=Buffer.from(await pdf.save());
  await page.route('**/reports/fixture.pdf',r=>r.fulfill({status:200,contentType:'application/pdf',body:bytes,headers:{'Access-Control-Allow-Origin':'*'}}));
  await page.locator('#caseEvidence .case-report-preview').click();
  await expect(page.locator('#caseViewerCanvas')).toBeVisible({timeout:15000});
  await expect(page.locator('#caseViewerStatus')).toHaveText('',{timeout:15000});
  await expect(page.locator('#caseViewerCount')).toHaveText('1 / 2');
  await page.locator('#caseViewerNext').click();
  await expect(page.locator('#caseViewerCount')).toHaveText('2 / 2');
  await expect(page.locator('#caseViewerStatus')).toHaveText('');
  await page.locator('#caseViewerZoomIn').click();
  await expect(page.locator('#caseViewerStatus')).toHaveText('');
  await page.keyboard.press('Escape');
  await expect(page.locator('#caseMediaDialog')).toBeHidden();
  for(const mode of ['light','dark']){
   await page.evaluate(mode=>window.PortfolioSitePalette.applyMode(mode,true),mode);
   for(const width of [320,390,768,1440]){
    await page.setViewportSize({width,height:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
    if(width<=900)await expect(page.locator('#caseSectionSelect')).toBeVisible();
    else await expect(page.locator('#caseSectionNav')).toBeVisible();
   }
  }
 }finally{await context.close();}
});


test('shared navigation has identical rendered components across all eight routes',async({browser})=>{
 test.setTimeout(120000);
 const context=await newFixtureContext(browser,{viewport:{width:1440,height:900},reducedMotion:'reduce'});
 try{
  const fixture={name:'Idowu Joshua',professional_title:'Data Analyst',active_palette:'teal',site_copy:{'appearance.mode':'dark','branding.tagline':'Data Analysis Portfolio','branding.navButton':"Let's Talk"}};
  await context.route('**/rest/v1/portfolio_profile?**',r=>r.fulfill({json:[fixture]}));
  await context.route('**/rest/v1/portfolio_projects?**',r=>r.fulfill({json:[{id:'e80638f6-e739-4a74-a29a-7966a99c11cb',title:'Fixture',summary:'Published project',category:'dashboard',tools:['Power BI']}]}));
  const page=await context.newPage();
  const routes=['/','/profile.html','/projects.html','/certifications.html','/contact.html','/case-study.html?id=e80638f6-e739-4a74-a29a-7966a99c11cb','/videos.html','/questions.html'];
  const desktopSelectors=['.nav-shell','.brand','.brand-mark','.brand-initials','.brand-copy strong','.brand-copy small','.nav-links','.nav-links a:nth-child(3)','.nav-actions','.quick-nav-trigger','.public-mode-toggle','.nav-contact'];
  const mobileSelectors=['.nav-shell','.brand','.brand-mark','.brand-initials','.brand-copy strong','.brand-copy small','#menuBtn','#mobilePanel','.mobile-panel-footer','.mobile-nav-search','.mobile-panel-footer [data-theme-switch]','#mobilePanel a:nth-child(3)'];
  async function snapshot(selectors){
   return page.evaluate(selectors=>{
    const root=document.querySelector('#siteHeader'),shell=root.querySelector('.nav-shell').getBoundingClientRect();
    const properties=['display','position','fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','color','backgroundColor','backgroundImage','borderTopWidth','borderTopStyle','borderTopColor','borderTopLeftRadius','boxShadow','paddingTop','paddingRight','paddingBottom','paddingLeft','opacity','transform','filter','backdropFilter'];
    return selectors.map(selector=>{const el=root.querySelector(selector);if(!el)throw Error(selector);const r=el.getBoundingClientRect(),s=getComputedStyle(el);return {selector,rect:[r.x-shell.x,r.y-shell.y,r.width,r.height].map(x=>Math.round(x)),css:properties.map(x=>s[x])};});
   },selectors);
  }
  async function normalizeSelection(){
   // Active-page identity is intentional; compare the same selected control to isolate styling.
   await page.evaluate(()=>{document.querySelectorAll('#siteHeader nav a[aria-current]').forEach(a=>a.removeAttribute('aria-current'));document.querySelectorAll('#siteHeader nav a[href="/projects.html"]').forEach(a=>a.setAttribute('aria-current','page'));document.activeElement?.blur();});
   await page.mouse.move(1,899);
  }
  for(const mode of ['dark','light']){
   let desktop,mobile;
   for(const route of routes){
    await page.setViewportSize({width:1440,height:900});
    await page.goto('http://127.0.0.1:4173'+route);
    await page.evaluate(async mode=>{await window.PortfolioSitePalette.ready;window.PortfolioSitePalette.applyMode(mode,true);await document.fonts.ready;},mode);
    const shell=page.locator('#siteHeader .nav-shell');
    await expect(shell).toBeVisible();
    await expect(page.locator('#siteHeader .brand-copy strong')).toHaveText('Idowu Joshua');
    await expect(page.locator('#siteHeader .nav-links a')).toHaveText(['Home','Profile','Projects','Certifications','Contact']);
    const expected=route.startsWith('/case-study')?'/projects.html':route;
    if(!['/videos.html','/questions.html'].includes(route))await expect(page.locator('#siteHeader .nav-links a[aria-current]')).toHaveAttribute('href',expected);
    await normalizeSelection();
    const d=await snapshot(desktopSelectors);if(!desktop)desktop=d;else expect(d,route+' desktop '+mode).toEqual(desktop);
    await page.setViewportSize({width:390,height:850});
    await page.locator('#menuBtn').click();
    await expect(page.locator('#mobilePanel')).toBeVisible();
    await normalizeSelection();
    const m=await snapshot(mobileSelectors);if(!mobile)mobile=m;else expect(m,route+' mobile '+mode).toEqual(mobile);
    await expect(page.locator('#mobilePanel [data-theme-switch]')).toBeVisible();
    await page.locator('#mobilePanel .mobile-nav-search').click();
    await expect(page.locator('#wineCommand')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#wineCommand')).toBeHidden();
   }
  }
 }finally{await context.close();}
});

test('premium discovery opens a responsive grid and searches published projects',async({browser})=>{
 test.setTimeout(60000);
 const context=await newFixtureContext(browser,{viewport:{width:1440,height:900},reducedMotion:'reduce'});
 try{
  await context.route('**/rest/v1/portfolio_projects?**',r=>r.fulfill({json:[{id:'e80638f6-e739-4a74-a29a-7966a99c11cb',title:'Fleet intelligence',category:'dashboard',tools:['Power BI','SQL'],summary:'Logistics performance',is_published:true},{id:'86aa3a68-34d0-4237-bdc8-6a3df4220050',title:'Private draft',category:'analysis',tools:['Python'],is_published:false}]}));
  const page=await context.newPage();
  for(const width of [1440,390,320]){
   await page.setViewportSize({width,height:850});await page.goto('http://127.0.0.1:4173/');
   const trigger=page.locator('#wineQuickNav'),dialog=page.locator('#wineCommand');
   await expect(trigger).toBeVisible();await trigger.click();await expect(dialog).toBeVisible();
   await expect(trigger).toHaveAttribute('aria-expanded','true');
   await expect(trigger.locator('svg path')).toHaveAttribute('d','M6 6l12 12M18 6 6 18');
   const grid=dialog.locator('.discovery-grid').first();
   expect(await grid.evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length)).toBe(width>900?3:2);
   expect(await dialog.locator('.discovery-panel').evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);
   await expect(dialog.getByRole('option',{name:/Fleet intelligence/})).toBeVisible();
   await expect(dialog.getByRole('option',{name:/Private draft/})).toHaveCount(0);
   const search=dialog.locator('#wineCommandInput');await search.fill('logistics');
   await expect(dialog.getByRole('option',{name:/Fleet intelligence/})).toBeVisible();
   await search.fill('zzzz-no-match');await expect(dialog.locator('.wine-command-empty')).toBeVisible();
   await search.fill('SQL');await expect(dialog.getByRole('option',{name:/SQL Projects using this technology/})).toBeVisible();
   await page.keyboard.press('Escape');await expect(dialog).toBeHidden();await expect(trigger).toHaveAttribute('aria-expanded','false');await expect(trigger).toBeFocused();
  }
 }finally{await context.close();}
});
test('project library supports deep links, technology filters and reset',async({page})=>{
 await page.route('**/rest/v1/portfolio_projects?**',r=>r.fulfill({json:[
  {id:'e80638f6-e739-4a74-a29a-7966a99c11cb',title:'Fleet sample',category:'dashboard',tools:['Power BI','SQL'],is_published:true},
  {id:'86aa3a68-34d0-4237-bdc8-6a3df4220050',title:'Analysis sample',category:'analysis',tools:['Python'],is_published:true}
 ]}));
 await page.setViewportSize({width:1440,height:900});await page.goto('http://127.0.0.1:4173/projects.html?category=dashboard&tool=SQL');
 const grid=page.locator('#publicProjectsGrid'),visible=grid.locator('.project:visible h3');
 await expect(visible).toHaveText(['Fleet sample']);await expect(page.locator('#projectTechnology')).toHaveValue('SQL');
 await expect(page.locator('#projectCategoryFilters .project-category-count')).toHaveCount(0);
 await expect(page.locator('#projectActiveFilters button')).toHaveCount(2);
 expect(await grid.evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length)).toBe(3);
 await page.locator('#projectResetInline').click();await expect(visible).toHaveCount(2);
 await page.locator('#projectTechnology').selectOption('Python');await expect(visible).toHaveText(['Analysis sample']);expect(page.url()).toContain('tool=Python');
 await page.reload();await expect(visible).toHaveText(['Analysis sample']);
 await page.getByRole('button',{name:'Remove filter: Python'}).click();await expect(visible).toHaveCount(2);
 await page.setViewportSize({width:390,height:850});expect(await grid.evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length)).toBe(2);
 await page.setViewportSize({width:320,height:850});expect(await grid.evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length)).toBe(1);
});
test('project category buttons remain readable, aligned and count-free across devices',async({browser})=>{
 test.setTimeout(60000);
 const context=await newFixtureContext(browser,{viewport:{width:1440,height:900},reducedMotion:'reduce'});
 try{
  const fixture={name:'Idowu Joshua',professional_title:'Data Analyst',active_palette:'oxford-burgundy',site_copy:{'appearance.mode':'dark'}};
  await context.route('**/rest/v1/portfolio_profile?**',r=>r.fulfill({json:[fixture]}));
  await context.route('**/rest/v1/portfolio_projects?**',r=>r.fulfill({json:[{id:'e80638f6-e739-4a74-a29a-7966a99c11cb',title:'Fleet sample',category:'dashboard',tools:['Power BI'],is_published:true},{id:'86aa3a68-34d0-4237-bdc8-6a3df4220050',title:'Analysis sample',category:'analysis',tools:['Python'],is_published:true}]}));
  const page=await context.newPage();await page.goto('http://127.0.0.1:4173/projects.html');
  const group=page.locator('#projectCategoryFilters'),buttons=group.locator('button');
  await expect(buttons).toHaveText(['All projects','Dashboards','Analysis','Reports']);
  await expect(page.locator('#projectResultCount')).toHaveText('2 projects shown');
  for(const mode of ['dark','light']){
   await page.evaluate(async mode=>{await window.PortfolioSitePalette.ready;window.PortfolioSitePalette.applyMode(mode,true);await document.fonts.ready;},mode);
   for(const width of [320,360,390,430,768,1024,1440,1920]){
    await page.setViewportSize({width,height:900});
    const geometry=await group.evaluate(el=>{
     const box=el.getBoundingClientRect(),style=getComputedStyle(el),items=[...el.querySelectorAll('button')].map(b=>{const r=b.getBoundingClientRect(),label=b.querySelector('span'),range=document.createRange();range.selectNodeContents(label);const text=[...range.getClientRects()];return {width:r.width,height:r.height,contained:r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1,labelFits:text.every(t=>t.left>=r.left+1&&t.right<=r.right-1&&t.top>=r.top&&t.bottom<=r.bottom),x:r.x,y:r.y};});
     return {columns:style.gridTemplateColumns.split(' ').length,overflow:el.scrollWidth>el.clientWidth+1,items};
    });
    expect(geometry.columns,mode+' '+width).toBe(width<768?2:4);
    expect(geometry.overflow,mode+' '+width).toBe(false);
    for(const item of geometry.items){expect(item.contained&&item.labelFits,mode+' '+width).toBe(true);expect(item.height).toBeGreaterThanOrEqual(48);expect(Math.abs(item.width-geometry.items[0].width)).toBeLessThan(1.1);expect(Math.abs(item.height-geometry.items[0].height)).toBeLessThan(1.1);}
    for(let i=0;i<geometry.items.length;i++)for(let j=i+1;j<geometry.items.length;j++){const a=geometry.items[i],b=geometry.items[j];expect(a.x+a.width<=b.x+1||b.x+b.width<=a.x+1||a.y+a.height<=b.y+1||b.y+b.height<=a.y+1).toBe(true);}
   }
  }
  await page.setViewportSize({width:390,height:850});await group.getByRole('button',{name:'Dashboards',exact:true}).click();await expect(group.getByRole('button',{name:'Dashboards',exact:true})).toHaveAttribute('aria-pressed','true');await expect(page.locator('#projectResultCount')).toHaveText('1 project shown');
  await group.getByRole('button',{name:'All projects',exact:true}).click();await expect(page.locator('#projectResultCount')).toHaveText('2 projects shown');
  await expect(group.locator('.project-category-count')).toHaveCount(0);
 }finally{await context.close();}
});
test('mobile menu icon switches between hamburger and close on every public page',async({browser})=>{
 test.setTimeout(60000);
 const context=await newFixtureContext(browser,{viewport:{width:390,height:850},reducedMotion:'reduce'});
 try{
  const page=await context.newPage();
  const toggle=page.locator('#menuBtn'),icon=toggle.locator('svg[data-menu-glyph]'),glyph=icon.locator('path');
  async function checkIcon(open){
   await expect(toggle).toHaveAttribute('aria-expanded',String(open));
   await expect(toggle).toHaveAccessibleName(open?'Close menu':'Open menu');
   await expect(icon).toBeVisible();
   await expect(icon).toHaveCSS('width','22px');
   await expect(icon).toHaveCSS('height','22px');
   await expect(glyph).toHaveAttribute('d',open?'M6 6l12 12 M18 6L6 18':'M4 6h16 M4 12h16 M4 18h16');
   await expect(glyph).not.toHaveCSS('stroke','none');
  }
  for(const route of ['/','/profile.html','/projects.html','/certifications.html','/contact.html','/case-study.html','/videos.html','/questions.html']){
   await page.goto('http://127.0.0.1:4173'+route);
   await expect(page.locator('link[href*="public-navigation-component.css"]')).toHaveAttribute('href',/public-navigation-component\.css\?v=[a-f0-9]{12}/);
   await expect(page.locator('script[src*="navigation-premium-final.js"]')).toHaveAttribute('src',/navigation-premium-final\.js\?v=[a-f0-9]{12}/);
   await expect(toggle).toBeVisible();
   await checkIcon(false);
   await toggle.click();await checkIcon(true);
   await toggle.click();await checkIcon(false);
   await toggle.click();await page.keyboard.press('Escape');await checkIcon(false);
  }
  await toggle.click();await checkIcon(true);
  await page.mouse.click(3,846);await checkIcon(false);
  await toggle.click();await checkIcon(true);
  await page.setViewportSize({width:1440,height:900});
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await page.setViewportSize({width:390,height:850});await checkIcon(false);
 }finally{await context.close();}
});

test('premium assistant is shared across all routes and handles conversation actions',async({browser})=>{
 const context=await newFixtureContext(browser,{viewport:{width:1440,height:900},reducedMotion:'reduce'});
 try{
  await context.route('**/api/portfolio-chat',async r=>{
   if(r.request().method()==='GET')return r.fulfill({json:{aiEnabled:true}});
   const q=r.request().postDataJSON().message;
   if(q==='Stop this request'){await new Promise(resolve=>setTimeout(resolve,800));}
   return r.fulfill({json:{answer:'**Published answer**\n\n- Evidence from the portfolio.',portfolioUpdated:true,projects:[]}}).catch(()=>{});
  });
  const page=await context.newPage();
  for(const route of ['/','/profile.html','/projects.html','/certifications.html','/contact.html','/case-study.html','/videos.html','/questions.html']){
   await page.goto('http://127.0.0.1:4173'+route);
   await expect(page.locator('#aiLauncher')).toBeVisible();
   await page.locator('#aiLauncher').click();
   await expect(page.locator('#aiWindow')).toBeVisible();
   await expect(page.locator('#aiWindow .ai-starter-questions button')).toHaveCount(4);
   await expect(page.locator('#aiWindow .ai-welcome h2')).toHaveText('How can I help you?');
   await page.keyboard.press('Escape');
   await expect(page.locator('#aiWindow')).toBeHidden();
  }
  await page.goto('http://127.0.0.1:4173/');
  await page.locator('#aiLauncher').click();
  await page.locator('#aiExpand').click();
  await expect(page.locator('#aiWindow')).toHaveClass(/ai-expanded/);
  await page.locator('#aiExpand').click();
  await expect(page.locator('#aiRemember,#aiCharacterCount,#aiStatusText')).toHaveCount(0);
  await page.locator('#aiInput').fill('What skills are published?');
  await page.locator('#aiSend').click();
  await expect(page.locator('#aiStream .ai-message.bot')).toContainText('Published answer');
  await expect(page.getByRole('button',{name:'Copy response'})).toBeVisible();
  await expect(page.getByRole('button',{name:'Regenerate',exact:true})).toBeVisible();
  await page.reload();await page.locator('#aiLauncher').click();
  await expect(page.locator('#aiStream .ai-welcome')).toBeVisible();
  await page.locator('#aiInput').fill('Stop this request');await page.locator('#aiSend').click();
  await page.locator('#aiStop').click();await expect(page.locator('#aiStream')).toContainText('Generation stopped.');
  await page.locator('#aiClear').click();await expect(page.locator('#aiStream .ai-welcome')).toBeVisible();
  await expect(page.locator('#aiClear svg')).toBeVisible();
  await expect(page.locator('#aiStream .ai-message')).toHaveCount(0);
  await expect(page.locator('#aiGenerationControls')).toBeHidden();
  for(const mode of ['dark','light']){
   await page.evaluate(mode=>window.PortfolioSitePalette.applyMode(mode,true),mode);
   for(const width of [320,390,768,1440]){
    await page.setViewportSize({width,height:850});
    const size=await page.locator('#aiWindow').boundingBox();
    expect(size.width).toBeLessThanOrEqual(width+1);
    await expect(page.locator('#aiInput')).toBeVisible();
   }
  }
 }finally{await context.close();}
});


test('new deployment reloads automatically only when the public page is safe',async({browser})=>{
 test.setTimeout(45000);
 const context=await newFixtureContext(browser,{viewport:{width:1366,height:900},reducedMotion:'reduce'});
 try{
  let release,requests=0;
  await context.route('**/delivery-release.json',async r=>{
   requests++;
   if(!release)return r.fulfill({status:503,body:'unavailable'});
   return r.fulfill({json:{releaseId:release},headers:{'Cache-Control':'no-store'}});
  });
  await context.route('**/api/portfolio-chat',r=>r.fulfill({json:{aiEnabled:true}}));
  const page=await context.newPage();
  await page.goto('http://127.0.0.1:4173/');
  const current=await page.locator('meta[name="portfolio-release-id"]').getAttribute('content');
  expect(current).toMatch(/^[a-f0-9]{16,64}$/i);
  release=current;
  await page.locator('#aiLauncher').click();
  release='a'.repeat(40);if(release===current)release='b'.repeat(40);
  await page.waitForTimeout(5100);
  await page.evaluate(()=>window.PortfolioReleaseRefresh.check());
  await expect.poll(()=>page.evaluate(()=>window.PortfolioReleaseRefresh.pending())).toBe(release);
  await expect(page.locator('#aiWindow')).toBeVisible();
  // Close the modal; the safe idle window then triggers exactly one reload.
  const navigation=page.waitForEvent('framenavigated',{predicate:f=>f===page.mainFrame(),timeout:18000});
  await page.keyboard.press('Escape');
  await navigation;
  await expect(page.locator('#aiWindow')).toBeHidden();
  expect(requests).toBeGreaterThan(1);
  // Simulated stale document has the old embedded ID; the loop guard prevents another reload.
  let navigations=0;page.on('framenavigated',f=>{if(f===page.mainFrame())navigations++;});
  await page.waitForTimeout(6000);
  expect(navigations).toBe(0);
 }finally{await context.close();}
});
