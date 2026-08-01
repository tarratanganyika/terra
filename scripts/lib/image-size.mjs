import { open } from 'node:fs/promises';

/**
 * Intrinsic dimensions straight from the file header. There is no image library
 * in this project and `next/image` needs width/height for every local asset, so
 * the four formats present in the uploads tree are parsed directly.
 *
 * Extracted from scripts/image-manifest.mjs (Phase 1) when Phase 2's asset copy
 * needed the same parser — one implementation, two callers, rather than a
 * duplicate that can drift.
 *
 * @param {string} file
 * @returns {Promise<{w: number, h: number} | null>} null when the format is
 *   unrecognised or the header is truncated.
 */
export async function imageSize(file) {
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
      if (fmt === 'VP8X') {
        return { w: (buf.readUIntLE(24, 3) & 0xffffff) + 1, h: (buf.readUIntLE(27, 3) & 0xffffff) + 1 };
      }
      if (fmt === 'VP8 ') return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
    }
    // JPEG: walk segments to the SOFn frame header.
    if (buf[0] === 0xff && buf[1] === 0xd8) {
      let off = 2;
      while (off < buf.length - 9) {
        if (buf[off] !== 0xff) {
          off++;
          continue;
        }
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
