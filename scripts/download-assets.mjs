#!/usr/bin/env node
// Downloads all static assets referenced by nomad-tanzania.com homepage into public/,
// preserving the site's directory structure so cloned markup can use identical paths.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const BASE = 'https://www.nomad-tanzania.com/';
const OUT = new URL('../public/', import.meta.url).pathname;

const paths = [
  // fonts
  'assets/font/RocaOne-Lt.woff2',
  'assets/font/RocaOne-Lt.woff',
  'assets/font/RocaOne-Lt.ttf',
  'assets/font/fontello.woff2',
  'assets/font/fontello.woff',
  'assets/font/fontello.ttf',
  // favicons / meta
  'favicon/favicon.ico',
  'favicon/apple-touch-icon.png',
  'favicon/favicon-32x32.png',
  'favicon/favicon-16x16.png',
  'favicon/site.webmanifest',
  'favicon/safari-pinned-tab.svg',
  // brand / ui images
  'assets/images/logo.svg',
  'assets/images/nomad-cta.svg',
  'assets/images/nomad-loading-gif.gif',
  'assets/images/fathom-sub-icon.svg',
  'assets/images/pure-life.png',
  'assets/images/atta.png',
  'assets/uploads/icons/logo-icon.svg',
  // press logos
  'assets/uploads/logos/afar.png',
  'assets/uploads/logos/conde-nast.svg',
  'assets/uploads/logos/financial-times.svg',
  'assets/uploads/logos/telegraph.svg',
  'assets/uploads/logos/the-times.png',
  'assets/uploads/logos/travel-leisure.png',
  // content images
  'assets/uploads/images-craft/CS-090622-tangire-002.jpg',
  'assets/uploads/images-craft/_1000xAUTO_crop_center-center_90_none_ns/35529747324_bc08d0b7c5_o.jpg',
  'assets/uploads/images-craft/_1000xAUTO_crop_center-center_90_none_ns/DSC_0391.jpg',
  'assets/uploads/images-craft/_1000xAUTO_crop_center-center_90_none_ns/kigelia-ruaha-starbeds-sunrise.jpg',
  'assets/uploads/images-craft/_1200xAUTO_crop_center-center_90_none_ns/L1004495.jpg',
  'assets/uploads/images-craft/_1200xAUTO_crop_center-center_90_none_ns/girls-at-hope-centre-smiling.jpg',
  'assets/uploads/images-craft/_1600xAUTO_crop_center-center_90_none_ns/17204/Layer-536_2023-02-02-111723_olzf.webp',
  'assets/uploads/images-craft/_1600xAUTO_crop_center-center_90_none_ns/32529/southern-tanzania.webp',
  'assets/uploads/images-craft/_1600xAUTO_crop_center-center_90_none_ns/32532/western-tanzania.webp',
  'assets/uploads/images-craft/_1600xAUTO_crop_center-center_90_none_ns/5925889/Expeditionary-Walking-Camp-Ruaha-17.webp',
  'assets/uploads/images-craft/_1600xAUTO_crop_center-center_90_none_ns/DSC_8437.jpg',
  'assets/uploads/images-craft/_1600xAUTO_crop_center-center_90_none_ns/MkombesHouse01.jpg',
  'assets/uploads/images-craft/_1600xAUTO_crop_center-center_90_none_ns/NomadKuro-93.jpeg',
  'assets/uploads/images-craft/_1600xAUTO_crop_center-center_90_none_ns/SSC_camp_1074x648.jpg',
  'assets/uploads/images-craft/_2560xAUTO_crop_center-center_90_none_ns/Layer-527.jpg',
  'assets/uploads/images-craft/_2560xAUTO_crop_center-center_90_none_ns/Layer-545.jpg',
  'assets/uploads/images-craft/_2560xAUTO_crop_center-center_90_none_ns/Mahale_Gallery_1_1074_648_80_s_c1_c_c.jpg',
  'assets/uploads/images-craft/_2560xAUTO_crop_center-center_90_none_ns/homepage-banner-placeholder-2.jpg',
  'assets/uploads/images-craft/_800xAUTO_crop_center-center_90_none_ns/Charlie_Gol_2649.jpg',
  'assets/uploads/images-craft/_800xAUTO_crop_center-center_90_none_ns/DJI_0034.jpg',
  'assets/uploads/images-craft/_800xAUTO_crop_center-center_90_none_ns/DJI_20251207122859_0049_D.jpg',
  'assets/uploads/images-craft/_800xAUTO_crop_center-center_90_none_ns/EntPvtCampListing.jpg',
  'assets/uploads/images-craft/_800xAUTO_crop_center-center_90_none_ns/KP_Gallery_1_1074_648_80_s_c1_c_c.jpg',
  'assets/uploads/images-craft/_800xAUTO_crop_center-center_90_none_ns/LSPListing688x468.jpg',
  'assets/uploads/images-craft/_800xAUTO_crop_center-center_90_none_ns/chada-listing-placeholder.jpg',
  'assets/uploads/images-craft/_800xAUTO_crop_center-center_90_none_ns/charlie-ugalla-tent-wide.jpg',
  'assets/uploads/images-craft/_800xAUTO_crop_center-center_90_none_ns/entamanu-listing-placeholder.jpg',
  'assets/uploads/images-craft/_800xAUTO_crop_center-center_90_none_ns/greystoke-mahale-aerial-from-lake.jpg',
  'assets/uploads/images-craft/_800xAUTO_crop_center-center_90_none_ns/kigelia-listing-placeholder.jpg',
  'assets/uploads/images-craft/_800xAUTO_crop_center-center_90_none_ns/kuro-listing-placeholder.jpg',
  'assets/uploads/images-craft/_800xAUTO_crop_center-center_90_none_ns/kusini-serengeti-hero-on-kopjes.jpg',
  'assets/uploads/images-craft/_800xAUTO_crop_center-center_90_none_ns/lamai-serengeti-mess-view.jpg',
  'assets/uploads/images-craft/_800xAUTO_crop_center-center_90_none_ns/mkombes-listing-placeholder.jpg',
  'assets/uploads/images-craft/_800xAUTO_crop_center-center_90_none_ns/sand-rivers-listing-placeholder.jpg',
  'assets/uploads/images-craft/_800xAUTO_crop_center-center_90_none_ns/ssc-listing-placeholder.jpg',
];

async function download(path) {
  const url = BASE + path;
  const dest = join(OUT, path);
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    await mkdir(dirname(dest), { recursive: true });
    await writeFile(dest, buf);
    return { path, ok: true, size: buf.length };
  } catch (err) {
    return { path, ok: false, error: err.message };
  }
}

const results = [];
for (let i = 0; i < paths.length; i += 4) {
  results.push(...await Promise.all(paths.slice(i, i + 4).map(download)));
}
const failed = results.filter(r => !r.ok);
console.log(`Downloaded ${results.length - failed.length}/${results.length}`);
failed.forEach(f => console.log(`FAILED: ${f.path} (${f.error})`));
