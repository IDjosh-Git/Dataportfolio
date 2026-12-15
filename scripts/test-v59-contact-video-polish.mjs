import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const contact = fs.readFileSync('public/contact.html', 'utf8');
const videos = fs.readFileSync('public/videos.html', 'utf8');
const styles = fs.readFileSync('styles/pages/home.css', 'utf8');
const gallery = fs.readFileSync('public/youtube-gallery.js', 'utf8');

test('contact form explains what context is useful and exposes the message hint accessibly', () => {
  assert.match(contact, /class="contact-message-prompt"/);
  assert.match(contact, /aria-describedby="contactMessageHint"/);
  assert.match(contact, /id="contactMessageHint"/);
  assert.match(contact, /id="contactForm"/);
  assert.match(contact, /id="contactSubmit"/);
});

test('contact polish includes clear focus states and mobile-sized actions', () => {
  assert.match(styles, /html\[data-theme\]\[data-palette\]\[data-public-page="contact"\].*#contactForm :is\(input,select,textarea\):focus-visible/);
  assert.match(styles, /html\[data-theme\]\[data-palette\]\[data-public-page="contact"\].*contactForm #contactSubmit\{min-height:50px/);
  assert.match(styles, /@media\(max-width:760px\).*contactForm #contactSubmit\{width:100%\}/);
});

test('video search clarifies what visitors can search, while existing player and filters remain', () => {
  assert.match(videos, /Search videos by topic, tool, or outcome/);
  assert.match(videos, /placeholder="Search by topic or tool"/);
  assert.match(videos, /id="youtubeFilters"/);
  assert.match(videos, /id="cinemaDialog"/);
  assert.match(gallery, /function render\(\)/);
  assert.match(gallery, /function play\(/);
});

test('video controls preserve visible keyboard focus and usable mobile filter targets', () => {
  assert.match(styles, /html\[data-theme\]\[data-palette\]\[data-public-page="videos"\].*cinema-filter\{min-height:44px\}/);
  assert.match(styles, /html\[data-theme\]\[data-palette\]\[data-public-page="videos"\].*cinema-search\{min-height:46px;font-size:16px\}/);
  assert.match(styles, /cinema-filter,.cinema-search,.cinema-round-button/);
  assert.match(styles, /flex-wrap:nowrap;overflow-x:auto/);
});
