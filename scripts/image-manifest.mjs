/**
 * Phase 1 image manifest. Answers: which of the 2,812 files in
 * `old/wp-content/uploads` does the homepage actually reference?
 *
 * Matching is by upload-relative path (`2024/09/Foo.jpg`), taken from the live
 * URL. WordPress generates size variants (`-1536x1086`, `-300x212`) from one
 * original, so each reference is resolved to its **original** file when that
 * exists locally — the size suffix is a derivative, not a distinct asset.
 *
 * Query strings are stripped: Next 16 requires `images.localPatterns.search`
 * for local images carrying one, and there is no reason to keep `?ver=`.
 *
 * Usage: node scripts/image-manifest.mjs
 */
import { readFile, writeFile, mkdir, stat, readdir, open } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const RAW = 'docs/research/terratanganyikasafaris.com/raw';
const UPLOADS = 'old/wp-content/uploads';

/**
 * Intrinsic dimensions straight from the file header — Phase 2 needs these for
 * `next/image` and there is no image library in this project. Covers the three
 * formats present in the uploads tree.
 */
async function imageSize(file) {
  const fh = await open(file, 'r');
  try {
    const { buffer: buf } = await fh.read(Buffer.alloc(65536), 0, 65536, 0);

    // PNG: IHDR width/height at fixed offsets.
    if (buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
      return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
    }
    // GIF
    if (buf.slice(0, 3).toString('latin1') === 'GIF') {
      return { w: buf.readUInt16LE(6), h: buf.readUInt16LE(8) };
    }
    // WebP (VP8X / VP8 / VP8L)
    if (buf.slice(0, 4).toString('latin1') === 'RIFF' && buf.slice(8, 12).toString('latin1') === 'WEBP') {
      const fmt = buf.slice(12, 16).toString('latin1');
      if (fmt === 'VP8X') return { w: (buf.readUIntLE(24, 3) & 0xffffff) + 1, h: (buf.readUIntLE(27, 3) & 0xffffff) + 1 };
      if (fmt === 'VP8 ') return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
    }
    // JPEG: walk segments to the SOFn frame header.
    if (buf[0] === 0xff && buf[1] === 0xd8) {
      let off = 2;
      while (off < buf.length - 9) {
        if (buf[off] !== 0xff) { off++; continue; }
        const marker = buf[off + 1];
        const len = buf.readUInt16BE(off + 2);
        // SOF0-SOF15, excluding DHT(c4)/JPGA(c8)/DAC(cc)
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
          return { h: buf.readUInt16BE(off + 5), w: buf.readUInt16BE(off + 7) };
        }
        off += 2 + len;
      }
    }
    return null;
  } catch {
    return null;
  } finally {
    await fh.close();
  }
}

/** `…/wp-content/uploads/2024/09/Foo-300x212.jpg?ver=2` → `2024/09/Foo-300x212.jpg` */
const uploadPath = (url) => {
  if (!url) return null;
  const clean = url.split('?')[0].split('#')[0];
  const m = clean.match(/wp-content\/uploads\/(.+)$/);
  return m ? decodeURIComponent(m[1]) : null;
};

/** Strip a WordPress size suffix: `Foo-1536x1086.jpg` → `Foo.jpg` */
const stripSize = (rel) => rel.replace(/-\d+x\d+(?=\.[a-z0-9]+$)/i, '');

/** `Foo-scaled.jpg` → `Foo.jpg` (WP's >2560px "scaled" derivative) */
const stripScaled = (rel) => rel.replace(/-scaled(?=\.[a-z0-9]+$)/i, '');

const main = async () => {
  const content = JSON.parse(await readFile(`${RAW}/content.json`, 'utf8'));
  const assets = JSON.parse(await readFile(`${RAW}/assets.json`, 'utf8'));

  /** url → {url, where[]} */
  const refs = new Map();
  const note = (url, where) => {
    if (!url || url.startsWith('data:')) return;
    const key = url.split('?')[0];
    if (!refs.has(key)) refs.set(key, { url: key, where: [] });
    refs.get(key).where.push(where);
  };

  // --- every reference we know about, from the structured content -----------
  const walkSection = (s, label) => {
    if (!s) return;
    for (const u of s.background.slideshow ?? []) note(u, `${label} · hero-slideshow`);
    if (s.background.image) note(s.background.image, `${label} · section-bg`);
    for (const w of s.widgets ?? []) {
      const tag = `${label} · ${w.type.replace('.default', '')}`;
      if (w.image?.src) note(w.image.src, tag);
      if (w.bgImage) note(w.bgImage, `${tag} (bg)`);
      for (const sl of w.slides ?? []) if (sl.image?.src) note(sl.image.src, `${tag} slide`);
    }
  };
  walkSection(content.header, 'header');
  for (const s of content.sections) walkSection(s, `section-${s.index}(${s.eid})`);
  walkSection(content.footer, 'footer');

  // --- plus anything the raw asset sweep saw that content extraction missed --
  for (const i of assets.imgs ?? []) note(i.src, 'dom-img');
  for (const b of assets.bgImages ?? []) note(b, 'dom-css-bg');
  for (const v of assets.videos ?? []) {
    note(v.src, 'dom-video');
    note(v.poster, 'dom-video-poster');
  }

  // --- index the year/month upload folders by filename ---------------------
  // Used to walk an Elementor thumb back to the full-size original it was cut
  // from. Only the dated folders hold originals; `elementor/` holds crops.
  const originalsByName = new Map();
  const indexDir = async (dir) => {
    let ents;
    try {
      ents = await readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of ents) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (e.name === 'elementor') continue;
        await indexDir(full);
      } else if (/\.(png|jpe?g|gif|webp|svg)$/i.test(e.name)) {
        // Keep the original, not a `-300x212` derivative.
        if (/-\d+x\d+\.[a-z0-9]+$/i.test(e.name)) continue;
        const key = e.name.toLowerCase();
        if (!originalsByName.has(key)) originalsByName.set(key, full);
      }
    }
  };
  await indexDir(UPLOADS);

  // --- resolve each reference against the local uploads tree ---------------
  const entries = [];
  for (const { url, where } of refs.values()) {
    const rel = uploadPath(url);
    const row = {
      url,
      uploadPath: rel,
      referencedBy: [...new Set(where)],
      localPath: null,
      resolvedVia: null,
      bytes: null,
      isElementorThumb: rel ? rel.startsWith('elementor/') : false,
    };

    if (rel) {
      // Prefer the original over any size/scaled derivative.
      const candidates = [
        stripScaled(stripSize(rel)),
        stripSize(rel),
        stripScaled(rel),
        rel,
      ];
      for (const c of [...new Set(candidates)]) {
        const p = path.join(UPLOADS, c);
        if (existsSync(p)) {
          row.localPath = p;
          row.resolvedVia =
            c === rel ? 'exact' : c === stripSize(rel) ? 'size-stripped' : 'original';
          break;
        }
      }

      // Elementor crops live under `elementor/thumbs/<basename>-<hash>.<ext>`
      // and are tiny (the trust logos come through at 54–84px). The full-size
      // original is what Phase 2 should copy, so resolve back to it.
      if (row.isElementorThumb) {
        const base = path.basename(rel).replace(/-[a-z0-9]{30,}(?=\.[a-z0-9]+$)/i, '');
        const hit = originalsByName.get(base.toLowerCase());
        if (hit) {
          row.elementorThumbOf = hit;
          row.preferredSource = hit;
        }
      }
      row.preferredSource ??= row.localPath;

      if (row.preferredSource) {
        row.bytes = (await stat(row.preferredSource)).size;
        row.intrinsic = await imageSize(row.preferredSource);
      }
    }
    entries.push(row);
  }

  entries.sort((a, b) => (a.uploadPath ?? '').localeCompare(b.uploadPath ?? ''));

  const matched = entries.filter((e) => e.localPath);
  const missing = entries.filter((e) => !e.localPath);

  const manifest = {
    generatedAt: new Date().toISOString(),
    uploadsRoot: UPLOADS,
    totals: {
      references: entries.length,
      matchedLocally: matched.length,
      missingLocally: missing.length,
      elementorThumbs: entries.filter((e) => e.isElementorThumb).length,
    },
    entries,
  };

  await mkdir(RAW, { recursive: true });
  await writeFile(`${RAW}/image-manifest.json`, JSON.stringify(manifest, null, 2));

  console.log(`references:      ${entries.length}`);
  console.log(`matched locally: ${matched.length}`);
  console.log(`missing locally: ${missing.length}`);
  if (missing.length) {
    console.log('\n--- not found under old/wp-content/uploads ---');
    for (const m of missing) console.log(`  ${m.uploadPath ?? m.url}   [${m.referencedBy[0]}]`);
  }
};

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
