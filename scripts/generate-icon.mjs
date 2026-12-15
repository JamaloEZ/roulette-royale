/**
 * Generates app-icon.png (1024x1024) — a retro casino roulette wheel:
 * dark green felt, gold rim, red/black pockets, white ball.
 * Pure Node.js (zlib + manual PNG encoding), no dependencies.
 */
import zlib from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const S = 1024;
const CX = S / 2;
const CY = S / 2;

const WHEEL_ORDER = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16,
  33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
];
const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);

const STEP = (Math.PI * 2) / WHEEL_ORDER.length;

const img = new Uint8Array(S * S * 4);

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const C = {
  feltDark: hex('#04140d'),
  feltMid: hex('#0b3325'),
  feltLight: hex('#10402f'),
  gold: hex('#d4af37'),
  goldLight: hex('#f0d789'),
  goldDark: hex('#8f6f1f'),
  red: hex('#b32329'),
  redDark: hex('#6e1013'),
  black: hex('#1d212b'),
  blackDark: hex('#0a0c11'),
  green: hex('#0f6b3f'),
  greenDark: hex('#063d22'),
  hub: hex('#3a2a12'),
  ball: hex('#f2f4f8'),
  ballEdge: hex('#8d93a3'),
};

const lerp = (a, b, t) => a + (b - a) * t;
const mix = (c1, c2, t) => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];

function pocketColor(num) {
  if (num === 0) return C.green;
  return RED.has(num) ? C.red : C.black;
}
function pocketEdge(num) {
  if (num === 0) return C.greenDark;
  return RED.has(num) ? C.redDark : C.blackDark;
}

// Ball position: upper-right area of the wheel.
const BALL_ANG = (-55 * Math.PI) / 180;
const BALL_R = 330;
const BX = CX + BALL_R * Math.cos(BALL_ANG);
const BY = CY + BALL_R * Math.sin(BALL_ANG);
const BALL_RAD = 30;

for (let y = 0; y < S; y++) {
  for (let x = 0; x < S; x++) {
    const dx = x - CX;
    const dy = y - CY;
    const d = Math.sqrt(dx * dx + dy * dy);
    const i = (y * S + x) * 4;

    let r, g, b;

    // --- Outer wooden casing ring ---
    if (d > 492 && d <= 512) {
      const t = (d - 492) / 20;
      [r, g, b] = mix(C.goldDark, C.gold, t);
    }
    // --- Thin gold rim ---
    else if (d > 486 && d <= 492) {
      [r, g, b] = C.gold;
    }
    // --- Felt background (whole square) ---
    else if (d > 470) {
      const t = Math.min(1, (d - 470) / 40);
      [r, g, b] = mix(C.feltMid, C.feltDark, t);
    }
    // --- Gold outer ring of the wheel ---
    else if (d > 446 && d <= 470) {
      const shade = 0.85 + 0.15 * Math.sin((x / S) * Math.PI);
      [r, g, b] = [C.gold[0] * shade, C.gold[1] * shade, C.gold[2] * shade];
    }
    // --- Inner gold divider ---
    else if (d > 440 && d <= 446) {
      [r, g, b] = C.goldDark;
    }
    // --- Wheel pockets ---
    else if (d > 96) {
      let ang = Math.atan2(dy, dx);
      if (ang < 0) ang += Math.PI * 2;
      // rotate so sector 0 starts at top (-90deg)
      let rel = ang + Math.PI / 2;
      if (rel < 0) rel += Math.PI * 2;
      if (rel >= Math.PI * 2) rel -= Math.PI * 2;
      const idx = Math.floor(rel / STEP) % WHEEL_ORDER.length;
      const frac = (rel / STEP) % 1;
      const edgeDist = Math.min(frac, 1 - frac) * STEP * d; // px distance to sector border
      const num = WHEEL_ORDER[idx];
      const base = pocketColor(num);
      const edge = pocketEdge(num);
      // subtle radial shading inside pocket
      const shade = 0.9 + 0.1 * (1 - d / 446);
      if (edgeDist < 2.2) {
        [r, g, b] = edge;
      } else {
        [r, g, b] = [base[0] * shade, base[1] * shade, base[2] * shade];
      }
    }
    // --- Hub ---
    else if (d > 62) {
      [r, g, b] = C.gold;
    }
    else if (d > 34) {
      [r, g, b] = C.hub;
    }
    else {
      [r, g, b] = C.goldDark;
    }

    // --- Ball (drawn on top of everything inside the wheel) ---
    if (d <= 470) {
      const bdx = x - BX;
      const bdy = y - BY;
      const bd = Math.sqrt(bdx * bdx + bdy * bdy);
      if (bd <= BALL_RAD) {
        const t = bd / BALL_RAD;
        if (t > 0.78) [r, g, b] = C.ballEdge;
        else {
          const hi = Math.max(0, 1 - t * 1.6);
          [r, g, b] = mix(C.ball, [255, 255, 255], hi * 0.7);
        }
      }
    }

    img[i] = r;
    img[i + 1] = g;
    img[i + 2] = b;
    img[i + 3] = 255;
  }
}

// --- Minimal PNG encoder ---
const crcTable = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

const raw = Buffer.alloc(S * (S * 4 + 1));
for (let y = 0; y < S; y++) {
  raw[y * (S * 4 + 1)] = 0; // filter: none
  Buffer.from(img.buffer, y * S * 4, S * 4).copy(raw, y * (S * 4 + 1) + 1);
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(S, 0);
ihdr.writeUInt32BE(S, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 6; // color type RGBA
ihdr[10] = 0;
ihdr[11] = 0;
ihdr[12] = 0;

const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'app-icon.png');
fs.writeFileSync(out, png);
console.log(`Icon written: ${out} (${(png.length / 1024).toFixed(0)} KiB)`);
