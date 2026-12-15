// Exporta o calendário do mês como imagem PNG, desenhada num <canvas> com as cores
// e as fontes do tema atual (sem biblioteca: só a API do navegador).
import { MESES } from '../../core/dates.js';

const HEAD = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

/** Valor de uma variável CSS do tema como cor que o canvas entende (resolve color-mix). */
function themeColor(name) {
  const el = document.createElement('i');
  el.style.color = `var(${name})`;
  el.style.display = 'none';
  document.body.appendChild(el);
  const c = getComputedStyle(el).color;
  el.remove();
  // "color(srgb r g b / a)" (de color-mix) → rgba(), que todo canvas aceita
  const m = c.match(/^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)$/);
  if (m) return `rgba(${m[1] * 255}, ${m[2] * 255}, ${m[3] * 255}, ${m[4] ?? 1})`;
  return c;
}

const fontVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || 'sans-serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/**
 * Desenha o mês. cells: datas 'AAAA-MM-DD' ou null (semanas de segunda a domingo);
 * pOf: % de cada dia passado; stats: { completos, parciais, media }.
 */
export async function calendarPNG({ y, m, cells, pOf, hoje, stats }) {
  await document.fonts?.ready;
  const c = {
    bg: themeColor('--bg'), surface: themeColor('--surface'), text: themeColor('--text'), muted: themeColor('--muted'),
    faint: themeColor('--faint'), line: themeColor('--line'), primary: themeColor('--primary'), on: themeColor('--on-primary'),
  };
  const display = fontVar('--display');
  const body = fontVar('--body');

  const W = 540, pad = 32, gap = 8;
  const cell = (W - pad * 2 - gap * 6) / 7;
  const rows = cells.length / 7;
  const gridTop = 150;
  const gridBottom = gridTop + rows * cell + (rows - 1) * gap;
  const H = gridBottom + 190;
  const S = 2; // 1080 px de largura

  const canvas = document.createElement('canvas');
  canvas.width = W * S;
  canvas.height = H * S;
  const ctx = canvas.getContext('2d');
  ctx.scale(S, S);
  ctx.fillStyle = c.bg;
  ctx.fillRect(0, 0, W, H);

  // Cabeçalho
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = c.muted;
  ctx.font = `italic 500 16px ${display}`;
  ctx.fillText('Everyday', pad, 50);
  ctx.fillStyle = c.text;
  ctx.font = `600 34px ${display}`;
  const mes = MESES[m][0].toUpperCase() + MESES[m].slice(1);
  ctx.fillText(mes, pad, 96);
  const wMes = ctx.measureText(mes + ' ').width;
  ctx.fillStyle = c.muted;
  ctx.font = `400 34px ${display}`;
  ctx.fillText(String(y), pad + wMes, 96);

  // Dias da semana
  ctx.textAlign = 'center';
  ctx.fillStyle = c.muted;
  ctx.font = `700 12px ${body}`;
  HEAD.forEach((h, i) => ctx.fillText(h, pad + i * (cell + gap) + cell / 2, gridTop - 14));

  // Dias
  cells.forEach((d, i) => {
    if (!d) return;
    const x = pad + (i % 7) * (cell + gap);
    const yy = gridTop + Math.floor(i / 7) * (cell + gap);
    const futuro = d > hoje;
    const p = futuro ? 0 : pOf[d] ?? 0;

    roundRect(ctx, x, yy, cell, cell, 10);
    ctx.fillStyle = c.surface;
    ctx.fill();
    if (p > 0) {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = c.primary;
      ctx.globalAlpha = p === 100 ? 1 : 0.4;
      const h = (cell * p) / 100;
      ctx.fillRect(x, yy + cell - h, cell, h);
      ctx.restore();
    }
    roundRect(ctx, x + 0.5, yy + 0.5, cell - 1, cell - 1, 10);
    ctx.strokeStyle = p === 100 ? c.primary : c.line;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = p === 100 ? c.on : futuro ? c.faint : c.text;
    ctx.font = `600 20px ${display}`;
    ctx.textBaseline = 'middle';
    ctx.fillText(String(Number(d.slice(8))), x + cell / 2, yy + cell / 2 + 1);
    ctx.textBaseline = 'alphabetic';
    if (d === hoje) {
      ctx.fillStyle = p === 100 ? c.on : c.text;
      ctx.fillRect(x + cell / 2 - 9, yy + cell - 12, 18, 2);
    }
  });

  // Legenda
  ctx.textAlign = 'left';
  ctx.font = `500 13px ${body}`;
  let lx = pad;
  const ly = gridBottom + 32;
  for (const [nome, tipo] of [['Completo', 1], ['Em parte', 0.5], ['Nada marcado', 0]]) {
    roundRect(ctx, lx, ly - 11, 14, 14, 3);
    ctx.fillStyle = c.surface;
    ctx.fill();
    if (tipo) {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = c.primary;
      ctx.globalAlpha = tipo === 1 ? 1 : 0.4;
      ctx.fillRect(lx, ly - 11 + (tipo === 1 ? 0 : 7), 14, tipo === 1 ? 14 : 7);
      ctx.restore();
    }
    roundRect(ctx, lx + 0.5, ly - 10.5, 13, 13, 3);
    ctx.strokeStyle = c.line;
    ctx.stroke();
    ctx.fillStyle = c.muted;
    ctx.fillText(nome, lx + 20, ly);
    lx += 20 + ctx.measureText(nome).width + 22;
  }

  // Resumo do mês
  const sy = ly + 34;
  ctx.strokeStyle = c.line;
  ctx.beginPath();
  ctx.moveTo(pad, sy - 4);
  ctx.lineTo(W - pad, sy - 4);
  ctx.stroke();
  const col = (W - pad * 2) / 3;
  [
    [String(stats.completos), stats.completos === 1 ? 'dia completo' : 'dias completos'],
    [String(stats.parciais), stats.parciais === 1 ? 'dia em parte' : 'dias em parte'],
    [`${stats.media}%`, 'média dos dias'],
  ].forEach(([n, l], i) => {
    const x = pad + i * col;
    ctx.fillStyle = c.text;
    ctx.font = `600 34px ${display}`;
    ctx.fillText(n, x, sy + 42);
    ctx.fillStyle = c.muted;
    ctx.font = `500 13px ${body}`;
    ctx.fillText(l, x, sy + 64);
  });

  ctx.fillStyle = c.faint;
  ctx.font = `400 11px ${body}`;
  ctx.textAlign = 'right';
  const [hy, hm, hd] = hoje.split('-');
  ctx.fillText(`Gerado em ${hd}/${hm}/${hy}`, W - pad, H - 18);

  return new Promise((ok) => canvas.toBlob(ok, 'image/png'));
}

/** No celular abre o compartilhar (salvar na galeria, mandar...); no computador, baixa o arquivo. */
export async function shareOrDownload(blob, nome) {
  const file = new File([blob], nome, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ files: [file], title: 'Meu calendário' });
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
