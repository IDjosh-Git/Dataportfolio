const { test, expect } = require('@playwright/test');
const pages = ['/', '/projects.html', '/certifications.html', '/profile.html', '/contact.html', '/owner.html'];
for (const route of pages) {
  test(`mobile and desktop smoke ${route}`, async ({ browser }) => {
    for (const viewport of [{ width: 390, height: 844 }, { width: 1366, height: 768 }]) {
      const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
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
    const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: 'reduce' });
    try {
      const page = await context.newPage();
      await page.route('**/rest/v1/portfolio_projects?**', route => route.fulfill({ json: [] }));
      await page.goto('http://127.0.0.1:4173/');
      const hero = page.getByRole('img', { name: /illustrative analytics workflow/i });
      await expect(hero).toBeVisible();
      const stages = hero.locator('.insight-stage');
      await expect(stages).toHaveCount(2);
      const [source, model, dashboard] = await Promise.all([
        stages.nth(0).boundingBox(),
        stages.nth(1).boundingBox(),
        hero.locator('.insight-dashboard').boundingBox(),
      ]);
      expect(dashboard.width).toBeGreaterThan(source.width);
      expect(dashboard.x + dashboard.width).toBeLessThanOrEqual(width + 1);
      if (width === 390) expect(model.y).toBeGreaterThan(source.y);
      else expect(model.x).toBeGreaterThan(source.x);
      await expect(hero.locator('.insight-connector--model')).toHaveCSS('position', 'relative');
      expect(await hero.locator('.insight-connector--model').evaluate(el =>
        getComputedStyle(el, '::after').animationName
      )).toBe('none');

      for (const route of ['/', '/contact.html']) {
        if (route !== '/') await page.goto('http://127.0.0.1:4173' + route);
        await page.evaluate(() => {
          document.documentElement.dataset.theme = 'light';
        });
        const selectors = route === '/'
          ? ['.nav-contact', '.mobile-panel-footer > a']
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

test('analytics motion loops automatically', async ({ browser }) => {
  for (const width of [390, 1366]) {
    const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: 'no-preference' });
    try {
      const page = await context.newPage();
      await page.route('**/rest/v1/portfolio_projects?**', route => route.fulfill({ json: [] }));
      await page.goto('http://127.0.0.1:4173/');
      const endpoint = page.locator('.insight-chart-point--end');
      const connector = page.locator('.insight-connector--model');
      await expect(endpoint).toHaveCSS('animation-iteration-count', 'infinite');
      await expect(page.locator('.insight-float-label')).toHaveText(['Raw Data', 'Data Model', 'Dashboard']);
      await expect(page.locator('[data-insight-count]')).toHaveText(['$128k', '24.6%']);
      expect(await page.locator('.insight-dashboard').evaluate(el => getComputedStyle(el, '::after').animationName)).toBe('insight-border-travel');
      await expect(page.locator('.insight-chart-trace')).toHaveCSS('animation-iteration-count', 'infinite');
      expect(await page.locator('.insight-workflow').evaluate(el => getComputedStyle(el, '::after').animationDuration)).toBe('6s');
      expect(await connector.evaluate(el => getComputedStyle(el, '::after').animationIterationCount)).toBe('infinite');
      await expect(endpoint).toHaveCSS('animation-play-state', 'running');
    } finally {
      await context.close();
    }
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
  await expect(page.locator('#heroInsightReportTitle')).toHaveText(/Fleet report|Sales report/);
  await expect(page.locator('#heroInsightWorkflow')).not.toContainText('featured report');
  const current = await page.locator('#heroInsightReportTitle').textContent();
  const selected = projects.find(project => project.title === current);
  expect(selected).toBeDefined();
  await expect(page.locator('#featuredProjectCard [data-featured="title"]').first()).toHaveText(selected.title);
  await expect(page.locator('#heroInsightWorkflow .insight-float-label')).toHaveText(['Raw Data', 'Data Model', 'Dashboard']);
  await expect(page.locator('#heroInsightWorkflow')).not.toContainText(selected.case_study.objectives);
  await expect(page.locator('#heroInsightWorkflow')).not.toContainText(selected.case_study.data_sources);
  await expect(page.locator('#heroInsightImageLink')).toHaveAttribute('href', /gallery\/report-[ab]\.png$/);
  await expect(page.locator('#heroInsightExample')).toBeHidden();
  expect(await page.locator('#heroInsightWorkflow').evaluate(element => element.getBoundingClientRect().right)).toBeLessThanOrEqual(391);

  await page.locator('#heroInsightImageLink').scrollIntoViewIfNeeded();
  await expect(page.locator('#heroInsightImageLink')).toHaveAttribute('href', /gallery\/report-[ab]-second\.png$/, { timeout: 12000 });

  const next = projects.find(project => project !== selected);
  copy = { 'homepage.featuredProjectId': next.id };
  await page.reload();
  await expect(page.locator('#heroInsightReportTitle')).toHaveText(next.title);
  await expect(page.locator('#heroInsightCaseStudy')).toHaveAttribute('href', 'case-study.html?id=' + next.id);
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
  await expect(root).toHaveCSS('background-color', 'rgb(238, 248, 248)');
  await page.locator('[data-theme-switch]:visible').first().click();
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect(root).toHaveAttribute('data-palette', 'teal');
  await expect(root).toHaveCSS('background-color', 'rgb(16, 28, 32)');
  await expect(root).toHaveCSS('--resolved-primary', '#69D4D3');
  await expect(page.locator('#themeFavicon')).toHaveAttribute('href', /portfolio-mark-teal/);
  await page.reload();
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect(root).toHaveAttribute('data-palette', 'teal');
});


test('theme studio stacks the live preview and keeps three columns without horizontal scrolling', async ({ page }) => {
  // Render the shipped panel in a layout fixture. The admin session is not needed.
  await page.route('**/owner.html', async route => {
    const response = await route.fetch();
    const html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    await route.fulfill({ response, body: html });
  });
  for (const width of [1200, 360]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('http://127.0.0.1:4173/owner.html');
    await page.evaluate(width => {
      const root = document.documentElement;
      root.dataset.palette = 'teal';
      root.dataset.theme = 'light';
      root.dataset.adminMode = 'light';
      root.dataset.studioStartup = 'ready';
      const panel = document.querySelector('#ownerPaletteMenu');
      const host = document.createElement('div');
      host.id = width < 700 ? 'studioAppearancePortal' : 'adminPanel';
      document.querySelector('#adminPanel').id = 'fixture-original-admin';
      document.body.replaceChildren(host);
      host.append(panel);
      panel.hidden = false;
      panel.style.setProperty('position', 'relative', 'important');
      panel.style.setProperty('width', Math.min(width - 20, 760) + 'px', 'important');
    }, width);
    const geometry = await page.locator('#themeStudioWorkspace').evaluate(workspace => {
      const preview = workspace.querySelector('.v55-theme-preview').getBoundingClientRect();
      const palette = workspace.querySelector('#themeStudioPalettes');
      const tiles = [...palette.children].map(tile => tile.getBoundingClientRect());
      const scroll = workspace.closest('#themeStudioScroll');
      const footer = scroll.parentElement.querySelector('#themeStudioFooter');
      const footerTop = footer.getBoundingClientRect().top;
      const scrollBottom = scroll.getBoundingClientRect().bottom;
      const actions = footer.querySelector('.v5837-studio-actions');
      scroll.scrollTop = scroll.scrollHeight;
      const footerStayedPut = footer.getBoundingClientRect().top === footerTop;

      return {
        previewBottom: preview.bottom,
        previewWidth: preview.width,
        workspaceWidth: workspace.clientWidth,
        firstTop: tiles[0].top,
        columns: getComputedStyle(palette).gridTemplateColumns.split(' ').length,
        secondRow: tiles[3].top > tiles[0].top && tiles[2].top === tiles[0].top,
        footerSeparated: footerTop >= scrollBottom && !scroll.contains(footer),
        footerStayedPut,
        actionsInFlow: getComputedStyle(actions).position === 'static',
        overflow: scroll.scrollWidth - scroll.clientWidth
      };
    });
    expect(geometry.previewBottom).toBeLessThan(geometry.firstTop);
    expect(geometry.previewWidth).toBeCloseTo(geometry.workspaceWidth, 0);
    expect(geometry.columns).toBe(3);
    expect(geometry.secondRow).toBe(true);
    expect(geometry.overflow).toBeLessThanOrEqual(1);
    expect(geometry.footerSeparated).toBe(true);
    expect(geometry.footerStayedPut).toBe(true);
    expect(geometry.actionsInFlow).toBe(true);
  }
});


test('theme colour rows apply presets and custom hex to the selected role and mode', async ({ page }) => {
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
  await page.evaluate(() => {
    document.querySelector('#adminAppearanceSlot [data-palette-toggle]').click();
    document.querySelector('.studio-customize-theme').open = true;
  });
  const editor = page.locator('#ownerPaletteMenu');
  await expect(editor.locator('#studioSwatchRole')).toHaveCount(0);
  const brand = editor.locator('[data-edit-colour="brand"]');
  const background = editor.locator('[data-edit-colour="background"]');
  const select = selector => editor.locator(selector).evaluate(button => button.click());

  await brand.evaluate(button => button.click());
  await expect(brand).toHaveAttribute('aria-expanded', 'true');
  await select('[data-studio-swatch="#FFD600"]');
  await expect(brand.locator('.studio-colour-value')).toHaveText('#FFD600');

  await background.evaluate(button => button.click());
  const hex = editor.locator('#studioColourHex');
  await hex.evaluate(input => {
    input.value = '#123456';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(background.locator('.studio-colour-value')).toHaveText('#123456');
  await select('[data-site-mode-choice="dark"]');
  await expect(editor.locator('#studioModeColourLegend')).toHaveText('Dark mode colours');
  await expect(background.locator('.studio-colour-value')).not.toHaveText('#123456');
  await expect(brand.locator('.studio-colour-value')).toHaveText('#FFD600');
  await select('[data-site-mode-choice="light"]');
  await expect(background.locator('.studio-colour-value')).toHaveText('#123456');
  await expect(editor.locator('#studioApplyTheme')).toBeEnabled();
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
    await page.evaluate(mode => Object.assign(document.documentElement.dataset, {
      theme: mode, adminMode: mode, palette: 'teal', studioStartup: 'ready'
    }), mode);
    const card = page.locator('#authPanel');
    await expect(card.locator('#loginPassword')).toBeVisible();
    await expect(card.locator('#loginEmail')).toHaveAttribute('readonly', '');
    expect(await card.locator('.auth-feedback-slot').evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThan(25);
    await expect(card.locator('.auth-content')).toHaveCSS('background-color', mode === 'dark' ? 'rgb(26, 35, 48)' : 'rgb(255, 255, 255)');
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
  const photo = backdrop.locator('img');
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
