/** Create installable app icons from the same illustrated Josh logo used by the site loader. */
import fs from 'node:fs';
import path from 'node:path';
import {createCanvas,loadImage} from '@napi-rs/canvas';

const dir = 'public/assets';
const logo = await loadImage(fs.readFileSync(path.join(dir,'josh-loader-logo.webp')));
if (!logo.width || !logo.height) throw new Error('Unable to decode the portfolio brand logo');
const variants = [
  ['pwa-josh-logo-192.png',192,0.88],
  ['pwa-josh-logo-512.png',512,0.88],
  ['pwa-josh-maskable-512.png',512,0.56],
];
for (const [filename,size,ratio] of variants) {
  const canvas = createCanvas(size,size);
  const ctx = canvas.getContext('2d');
  // An opaque brand-neutral background prevents transparent corners turning white on devices.
  ctx.fillStyle = '#0b070a';
  ctx.fillRect(0,0,size,size);
  const scale = (size*ratio)/Math.max(logo.width,logo.height);
  const w = logo.width*scale, h = logo.height*scale;
  // The maskable version stays within Android's circular safe area, including the signature.
  ctx.drawImage(logo,(size-w)/2,(size-h)/2,w,h);
  fs.writeFileSync(path.join(dir,filename),canvas.toBuffer('image/png'));
}
console.log('Generated 192px, 512px and maskable 512px Josh app icons.');
