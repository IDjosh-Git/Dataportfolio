import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {V52_PDF_GALLERY_MIGRATION} from '../lib/v52-7-migration.mjs';
const read=x=>fs.readFileSync(x,'utf8');
test('PDF gallery requires explicit consent and explicit save',()=>{const owner=read('public/owner.html');const gallery=read('public/admin-pdf-gallery.js');assert.match(owner,/projectPdfGalleryEnabled/);assert.match(gallery,/enabled\.checked/);assert.match(owner,/galleryFiles=pdfGallery\?\.files/);assert.match(owner,/newlyUploaded\.push\(path\)/)});
test('gallery paths are rendered with captions and keyboard-accessible image enlargement',()=>{const renderer=read('public/case-study.js');assert.match(renderer,/caseMediaGalleryList/);assert.match(renderer,/gallery\\\//);assert.match(renderer,/case-media-open/);assert.match(renderer,/figcaption/);assert.match(renderer,/openImageDialog/);assert.match(renderer,/new Image\(\)/)});
test('database migration is available without archived SQL and no unreviewed gallery is published automatically',()=>{
 const migration=V52_PDF_GALLERY_MIGRATION;
 assert.match(migration,/ALTER TABLE public\.portfolio_projects ADD COLUMN IF NOT EXISTS media_gallery jsonb/);
 assert.match(migration,/NOT NULL DEFAULT '\[\]'::jsonb/);
 assert.doesNotMatch(migration,/DROP TABLE|DROP COLUMN|DELETE FROM|TRUNCATE/);
 const archive='docs/migrations/portfolio-v52-7-pdf-gallery.sql';
 if(fs.existsSync(archive))assert.equal(read(archive).replace(/\r\n?/g,'\n'),migration,'Archival SQL must match the deployable schema contract');
 assert.match(read('public/admin-pdf-gallery.js'),/Save the project to upload/);
});
