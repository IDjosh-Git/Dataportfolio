import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

test('passive events share an active refresh and publication still gets a follow-up', async () => {
  const document = new EventTarget();
  document.hidden = false;
  const window = new EventTarget();
  window.setInterval = () => {};
  let calls = 0;
  let finish;
  window.PortfolioPublicData = { refresh() {
    calls++;
    return new Promise(resolve => { finish = resolve; });
  } };
  const source = readFileSync(new URL('../public/portfolio-live-refresh.js', import.meta.url), 'utf8');
  runInNewContext(source, { document, window, CustomEvent });
  const first = window.PortfolioLiveRefresh.refresh();
  window.dispatchEvent(new Event('focus'));
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(calls, 1);
  finish();
  await first;
  assert.equal(calls, 1);

  const published = window.PortfolioLiveRefresh.refresh('published');
  window.dispatchEvent(new Event('portfolio-content-published'));
  assert.equal(calls, 2);
  finish();
  await published;
  assert.equal(calls, 3);
  finish();
  await new Promise(resolve => setImmediate(resolve));
  document.hidden = true;
  window.dispatchEvent(new Event('portfolio-content-published'));
  assert.equal(calls, 3);
  document.hidden = false;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(calls, 4);
  finish();
});
