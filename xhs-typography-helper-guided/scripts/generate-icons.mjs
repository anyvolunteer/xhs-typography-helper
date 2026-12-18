/**
 * Pure Node.js PNG generator for extension icons (16x16, 48x48, 128x128).
 * Draws a rounded Xiaohongshu-red (#ff2442) badge with crisp white "A" / typographic lines.
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([lenBuf, body, crcBuf]);
}

function encodePng(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    raw[y * stride] = 0; // filter None
    rgba.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4);
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    sig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  let t = lenSq === 0 ? 0 : ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  return Math.hypot(px - cx, py - cy);
}

function renderIcon(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const radius = size * 0.24;
  const stroke = Math.max(1.1, size * 0.085);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = x + 0.5;
      const py = y + 0.5;

      // Signed distance to rounded rect
      const cx = Math.max(radius, Math.min(size - radius, px));
      const cy = Math.max(radius, Math.min(size - radius, py));
      const dist = Math.hypot(px - cx, py - cy) - radius;

      const idx = (y * size + x) * 4;
      if (dist > 0.7) {
        rgba[idx + 3] = 0;
        continue;
      }

      const alpha = Math.max(0, Math.min(1, 0.7 - dist));
      // Subtle top-left to bottom-right gradient
      const t = (px + py) / (2 * size);
      let r = Math.round(255 - t * 14);
      let g = Math.round(46 - t * 16);
      let b = Math.round(76 - t * 14);

      // Draw crisp "A" + typography bar on the right
      const dLeft = distToSegment(px, py, size * 0.34, size * 0.26, size * 0.2, size * 0.74);
      const dRight = distToSegment(px, py, size * 0.34, size * 0.26, size * 0.48, size * 0.74);
      const dBar = distToSegment(px, py, size * 0.25, size * 0.58, size * 0.43, size * 0.58);
      // 3 horizontal typography lines representing spacious reading
      const dL1 = distToSegment(px, py, size * 0.57, size * 0.33, size * 0.80, size * 0.33);
      const dL2 = distToSegment(px, py, size * 0.57, size * 0.51, size * 0.80, size * 0.51);
      const dL3 = distToSegment(px, py, size * 0.57, size * 0.69, size * 0.73, size * 0.69);

      const minGlyph = Math.min(dLeft, dRight, dBar);
      const minLines = Math.min(dL1, dL2, dL3);

      const glyphCoverage = Math.max(0, Math.min(1, stroke - minGlyph + 0.5));
      const lineCoverage = Math.max(0, Math.min(1, stroke * 0.78 - minLines + 0.5)) * 0.92;
      const whiteMix = Math.max(glyphCoverage, lineCoverage);

      r = Math.round(r * (1 - whiteMix) + 255 * whiteMix);
      g = Math.round(g * (1 - whiteMix) + 255 * whiteMix);
      b = Math.round(b * (1 - whiteMix) + 255 * whiteMix);

      rgba[idx] = r;
      rgba[idx + 1] = g;
      rgba[idx + 2] = b;
      rgba[idx + 3] = Math.round(alpha * 255);
    }
  }

  return encodePng(size, size, rgba);
}

export function generateExtensionIcons(iconsDir) {
  fs.mkdirSync(iconsDir, { recursive: true });
  for (const size of [16, 48, 128]) {
    const png = renderIcon(size);
    fs.writeFileSync(path.join(iconsDir, `icon${size}.png`), png);
  }
}

if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const out = path.resolve('dist/xhs-typography-extension/icons');
  generateExtensionIcons(out);
  console.log('Generated icons in', out);
}
