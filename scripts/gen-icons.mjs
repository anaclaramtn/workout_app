// Gera os ícones PNG do PWA: um anel com as 8 cores do app, em duas versões.
// Clara: as cores do tema claro sobre o creme. Escura: as cores do tema escuro sobre quase preto.
// A página usa a versão que combina com o tema do celular na hora de instalar
// (src/app/installIcons.js). O mesmo desenho está em public/favicon.svg.
// Uso: npm run icons
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
// As cores de src/styles.css (--accent de cada cor), em ordem de matiz, a partir do topo:
// vinho, terracota, mostarda, oliva, petróleo, marinho, grafite, café
const VERSOES = {
  claro: {
    bg: '#f4f1ea',
    cores: ['#8e2433', '#a0482a', '#86620f', '#5a6b1f', '#156b75', '#1d3557', '#2f3a4a', '#5e4130'],
  },
  escuro: {
    bg: '#161614',
    cores: ['#f0a3ae', '#eba58a', '#e3c46e', '#c8d98a', '#7fd3dc', '#9fb7da', '#b7c3d4', '#d7b8a2'],
  },
};
const GAP = 0.06; // folga entre as fatias (radianos, de cada lado)

function colorAt(x, y, s, v) {
  const dx = x - s / 2, dy = y - s / 2;
  const r = Math.hypot(dx, dy) / s;
  if (r >= 0.19 && r <= 0.31) {
    const ang = (Math.atan2(dx, -dy) + 2 * Math.PI) % (2 * Math.PI); // 0 no topo, sentido horário
    const fatia = (2 * Math.PI) / v.cores.length;
    const i = Math.floor(ang / fatia);
    const dentro = ang - i * fatia;
    if (dentro > GAP && dentro < fatia - GAP) return v.cores[i];
  }
  return v.bg;
}

function render(size, v) {
  const N = 4; // supersampling
  const rows = [];
  for (let y = 0; y < size; y++) {
    const row = Buffer.alloc(1 + size * 3);
    for (let x = 0; x < size; x++) {
      const acc = [0, 0, 0];
      for (let sy = 0; sy < N; sy++)
        for (let sx = 0; sx < N; sx++) {
          const c = colorAt(x + (sx + 0.5) / N, y + (sy + 0.5) / N, size, v);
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

for (const [nome, hex] of Object.entries(VERSOES)) {
  const v = { bg: rgb(hex.bg), cores: hex.cores.map(rgb) };
  const suf = nome === 'escuro' ? '-dark' : '';
  for (const [name, size] of [[`pwa-192${suf}.png`, 192], [`pwa-512${suf}.png`, 512], [`apple-touch-icon${suf}.png`, 180]]) {
    writeFileSync(new URL('../public/' + name, import.meta.url), render(size, v));
    console.log('public/' + name);
  }
}
