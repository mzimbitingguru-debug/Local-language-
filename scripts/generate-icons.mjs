import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const outDir = path.resolve('public');
fs.mkdirSync(outDir, { recursive: true });

// CRC32 table for valid PNG chunks
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // no filter
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const compressed = zlib.deflateSync(raw, { level: 9 });

  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function distToEllipticalArc(px, py, cx, cy, rx, ry, startAngle, endAngle, steps = 48) {
  let minD = Infinity;
  let prevX = cx + rx * Math.cos(startAngle);
  let prevY = cy + ry * Math.sin(startAngle);
  for (let i = 1; i <= steps; i++) {
    const a = startAngle + ((endAngle - startAngle) * i) / steps;
    const x = cx + rx * Math.cos(a);
    const y = cy + ry * Math.sin(a);
    const d = distToSegment(px, py, prevX, prevY, x, y);
    if (d < minD) minD = d;
    prevX = x;
    prevY = y;
  }
  return minD;
}

function blend(buf, idx, r, g, b, alpha) {
  const a = Math.max(0, Math.min(1, alpha));
  if (a <= 0) return;
  const inv = 1 - a;
  buf[idx] = Math.round(r * a + buf[idx] * inv);
  buf[idx + 1] = Math.round(g * a + buf[idx + 1] * inv);
  buf[idx + 2] = Math.round(b * a + buf[idx + 2] * inv);
  buf[idx + 3] = 255;
}

function roundedRectSDF(x, y, cx, cy, hw, hh, r) {
  const dx = Math.abs(x - cx) - hw + r;
  const dy = Math.abs(y - cy) - hh + r;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
}

function renderIcon(size, { maskable = false, rounded = true } = {}) {
  const buf = Buffer.alloc(size * size * 4);
  // Savannah emerald (#146B4F) background, subtle depth toward corner
  const bgR = 20, bgG = 107, bgB = 79;
  const fgR = 250, fgG = 250, fgB = 248; // #FAFAF8
  const acR = 230, acG = 184, acB = 92;  // #E6B85C

  // Scale emblem into safe zone: maskable uses ~64% inner scale so 18% padding all sides
  const emblemScale = maskable ? 0.64 : 0.86;
  const half = size / 2;
  const unit = (size * emblemScale) / 512;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const px = x + 0.5;
      const py = y + 0.5;

      // Subtle radial highlight on emerald background
      const gradT = Math.min(1, Math.hypot(px - size * 0.28, py - size * 0.22) / (size * 0.95));
      const r0 = Math.round(bgR + (1 - gradT) * 8);
      const g0 = Math.round(bgG + (1 - gradT) * 18);
      const b0 = Math.round(bgB + (1 - gradT) * 12);

      if (rounded && !maskable) {
        const sdf = roundedRectSDF(px, py, half, half, half, half, size * 0.215);
        const maskA = Math.max(0, Math.min(1, 0.5 - sdf));
        if (maskA <= 0) {
          buf[idx + 3] = 0;
          continue;
        }
        buf[idx] = r0;
        buf[idx + 1] = g0;
        buf[idx + 2] = b0;
        buf[idx + 3] = Math.round(maskA * 255);
      } else {
        buf[idx] = r0;
        buf[idx + 1] = g0;
        buf[idx + 2] = b0;
        buf[idx + 3] = 255;
      }

      // Map pixel into emblem's 512x512 coordinate space
      const ex = (px - half) / unit + 256;
      const ey = (py - half) / unit + 256;

      const aa = 1.0 / unit;

      // Upper connecting arc (communities bridged from left/top)
      const dTop = distToEllipticalArc(ex, ey, 248, 214, 100, 92, Math.PI, Math.PI * 1.93);
      blend(buf, idx, fgR, fgG, fgB, (17 - dTop) / aa + 0.5);

      // Lower connecting arc
      const dBot = distToEllipticalArc(ex, ey, 264, 298, 100, 92, 0, Math.PI * 0.93);
      blend(buf, idx, fgR, fgG, fgB, (17 - dBot) / aa + 0.5);

      // Center warm ochre bridge line
      const dMid = distToSegment(ex, ey, 188, 256, 324, 256);
      blend(buf, idx, acR, acG, acB, (15 - dMid) / aa + 0.5);

      // Left & right nodes
      const dLeft = Math.hypot(ex - 152, ey - 256) - 24;
      const dRight = Math.hypot(ex - 360, ey - 256) - 24;
      blend(buf, idx, fgR, fgG, fgB, -dLeft / aa + 0.5);
      blend(buf, idx, fgR, fgG, fgB, -dRight / aa + 0.5);
    }
  }

  return encodePNG(size, size, buf);
}

const assets = [
  { name: 'pwa-192x192.png', size: 192, options: { maskable: false, rounded: true } },
  { name: 'pwa-512x512.png', size: 512, options: { maskable: false, rounded: true } },
  { name: 'pwa-maskable-512x512.png', size: 512, options: { maskable: true, rounded: false } },
  { name: 'apple-touch-icon.png', size: 180, options: { maskable: false, rounded: false } },
];

for (const asset of assets) {
  const png = renderIcon(asset.size, asset.options);
  fs.writeFileSync(path.join(outDir, asset.name), png);
  console.log(`Generated public/${asset.name} (${png.length} bytes)`);
}
