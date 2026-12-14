// Gera os ícones PNG do PWA: anel de progresso verde-oliva sobre preto.
// Uso: npm run icons
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const BG = [0x12, 0x12, 0x10]; // preto
const TRACK = [0x34, 0x3b, 0x1d]; // oliva bem escuro (parte do anel que falta)
const GREEN = [0x8f, 0xa1, 0x3a]; // verde-oliva
const WHITE = [0xd8, 0xdf, 0xb0]; // centro: oliva claro

function colorAt(x, y, s) {
  const dx = x - s / 2, dy = y - s / 2;
  const r = Math.hypot(dx, dy) / s;
  if (r < 0.125) return WHITE;
  if (r >= 0.205 && r <= 0.3) {
    const ang = (Math.atan2(dx, -dy) + 2 * Math.PI) % (2 * Math.PI); // 0 no topo, sentido horário
    return ang <= Math.PI * 1.5 ? GREEN : TRACK;
  }
  return BG;
}

function render(size) {
  const N = 4; // supersampling
  const rows = [];
  for (let y = 0; y < size; y++) {
    const row = Buffer.alloc(1 + size * 3);
    for (let x = 0; x < size; x++) {
      const acc = [0, 0, 0];
      for (let sy = 0; sy < N; sy++)
        for (let sx = 0; sx < N; sx++) {
          const c = colorAt(x + (sx + 0.5) / N, y + (sy + 0.5) / N, size);
          acc[0] += c[0]; acc[1] += c[1]; acc[2] += c[2];
        }
      for (let k = 0; k < 3; k++) row[1 + x * 3 + k] = Math.round(acc[k] / (N * N));
    }
    rows.push(row);
  }
  return png(size, Buffer.concat(rows));
}

const CRC = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, raw) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8 bits, RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

for (const [name, size] of [['pwa-192.png', 192], ['pwa-512.png', 512], ['apple-touch-icon.png', 180]]) {
  writeFileSync(new URL('../public/' + name, import.meta.url), render(size));
  console.log('public/' + name);
}
