// Sam Studio v8 — conteúdo do telão (canvas 1024×768). Tipos: ecg, relogio, numero, texto, icone, grafico, midia.
// Tudo é função pura de t (o mesmo quadro sai igual no navegador e no render).
const TAU = Math.PI * 2;
const FD = '"Archivo Black", "Arial Black", Impact, sans-serif', FS = '"DejaVu Sans", Verdana, Arial, sans-serif';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), inv = (a, b, x) => clamp((x - a) / (b - a), 0, 1);
const easeOut = k => 1 - Math.pow(1 - k, 3), back = k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
export const TW = 1024, TH = 768;

function bg(g, t, hue = '#06202b', grid = 'rgba(90,220,255,0.10)') {
  g.fillStyle = hue; g.fillRect(0, 0, TW, TH);
  const gr = g.createRadialGradient(TW / 2, TH * 0.45, 40, TW / 2, TH / 2, TW * 0.75); gr.addColorStop(0, 'rgba(60,200,255,0.16)'); gr.addColorStop(1, 'rgba(0,0,0,0.35)');
  g.fillStyle = gr; g.fillRect(0, 0, TW, TH);
  g.strokeStyle = grid; g.lineWidth = 2;
  for (let x = 0; x <= TW; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, TH); g.stroke(); }
  for (let y = 0; y <= TH; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(TW, y); g.stroke(); }
}
function scan(g, t) {   // linhas de varredura + brilho de vidro
  g.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = (t * 60) % 6; y < TH; y += 6) g.fillRect(0, y, TW, 2);
  const s = g.createLinearGradient(0, 0, TW, TH); s.addColorStop(0, 'rgba(255,255,255,0.10)'); s.addColorStop(0.4, 'rgba(255,255,255,0)'); g.fillStyle = s; g.fillRect(0, 0, TW, TH);
}
function fitText(g, txt, font, size, maxW) { let fs = size; g.font = `${fs}px ${font}`; while (g.measureText(txt).width > maxW && fs > 20) { fs -= 4; g.font = `${fs}px ${font}`; } return fs; }

export function ecg(g, t, bpm = 72) {
  bg(g, t, '#04141c', 'rgba(80,220,255,0.10)');
  g.strokeStyle = 'rgba(93,255,176,0.95)'; g.lineWidth = 9; g.lineJoin = 'round'; g.shadowColor = '#5dffb0'; g.shadowBlur = 18; g.beginPath();
  const beat = 60 / bpm, span = 3.2, head = (t % span) / span * TW;
  for (let x = 0; x <= TW; x += 4) {
    const tt = (x / TW) * span + Math.floor(t / span) * span - (x > head ? span : 0), ph = ((tt % beat) + beat) % beat / beat;
    let y = 0; if (ph > 0.10 && ph < 0.14) y = -40 * Math.sin((ph - 0.10) / 0.04 * Math.PI); else if (ph > 0.18 && ph < 0.2) y = 30 * (ph - 0.18) / 0.02;
    else if (ph > 0.2 && ph < 0.235) y = 30 - 330 * (ph - 0.2) / 0.035; else if (ph > 0.235 && ph < 0.27) y = -300 + 340 * (ph - 0.235) / 0.035; else if (ph > 0.35 && ph < 0.45) y = -60 * Math.sin((ph - 0.35) / 0.1 * Math.PI);
    const yy = 470 + y; if (Math.abs(x - head) < 6) { g.stroke(); g.beginPath(); x += 48; g.moveTo(x, 470); continue; } x === 0 ? g.moveTo(x, yy) : g.lineTo(x, yy);
  }
  g.stroke(); g.shadowBlur = 0;
  g.fillStyle = 'rgba(93,255,176,0.95)'; g.font = `84px ${FD}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText('♥ ' + bpm, 54, 140);
  g.font = `bold 34px ${FS}`; g.fillStyle = 'rgba(93,255,176,0.6)'; g.fillText('BPM', 60, 190);
}

/* ---------- ícones (planos, traço grosso) ---------- */
const INK = '#0b1418';
function stroke(g, w = 16) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
export const ICONES = {
  cafe(g) { g.beginPath(); g.moveTo(-150, -90); g.lineTo(150, -90); g.lineTo(120, 150); g.quadraticCurveTo(0, 175, -120, 150); g.closePath(); g.fillStyle = '#f4f1ea'; g.fill(); stroke(g);
    g.beginPath(); g.ellipse(0, -90, 150, 34, 0, 0, TAU); g.fillStyle = '#6b3d22'; g.fill(); stroke(g, 12);
    g.beginPath(); g.arc(170, 20, 58, -1.2, 1.3); stroke(g, 22); g.fillStyle = '#d9513b'; g.fillRect(-138, 10, 266, 40);
    for (const x of [-60, 0, 60]) { g.beginPath(); g.moveTo(x, -150); g.bezierCurveTo(x + 30, -190, x - 30, -220, x, -260); g.lineWidth = 12; g.strokeStyle = 'rgba(255,255,255,0.85)'; g.stroke(); } },
  cerebro(g) { g.fillStyle = '#ff9fb8'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 82, 0, 120, 150, 0, 0, TAU); g.fill(); stroke(g); }
    g.lineWidth = 10; g.strokeStyle = '#c95a7a'; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(s * 30, -100 + i * 60); g.bezierCurveTo(s * 90, -130 + i * 60, s * 150, -60 + i * 60, s * 170, -90 + i * 60); g.stroke(); } },
  coracao(g) { g.beginPath(); g.moveTo(0, 170); g.bezierCurveTo(-60, 110, -200, 30, -200, -60); g.bezierCurveTo(-200, -170, -60, -200, 0, -100); g.bezierCurveTo(60, -200, 200, -170, 200, -60); g.bezierCurveTo(200, 30, 60, 110, 0, 170); g.fillStyle = '#e0303f'; g.fill(); stroke(g);
    g.beginPath(); g.ellipse(-110, -90, 30, 18, -0.6, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fill(); },
  lua(g) { g.beginPath(); g.arc(0, 0, 170, 0, TAU); g.fillStyle = '#fff2b8'; g.fill(); stroke(g); g.save(); g.beginPath(); g.arc(80, -40, 150, 0, TAU); g.fillStyle = '#06202b'; g.fill(); g.restore();
    g.fillStyle = '#fff2b8'; g.font = `90px ${FD}`; g.textAlign = 'center'; g.fillText('z', 150, -60); g.font = `60px ${FD}`; g.fillText('z', 210, -140); },
  sol(g) { g.beginPath(); g.arc(0, 0, 110, 0, TAU); g.fillStyle = '#ffd23f'; g.fill(); stroke(g); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * 140, Math.sin(a) * 140); g.lineTo(Math.cos(a) * 200, Math.sin(a) * 200); g.lineWidth = 22; g.strokeStyle = '#ffa62b'; g.lineCap = 'round'; g.stroke(); } },
  relogio(g, t) { g.beginPath(); g.arc(0, 0, 180, 0, TAU); g.fillStyle = '#fffbef'; g.fill(); stroke(g, 20); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(Math.sin(a) * 150, -Math.cos(a) * 150); g.lineTo(Math.sin(a) * 128, -Math.cos(a) * 128); stroke(g, 10); }
    const am = (t || 0) * 0.8; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(am) * 120, -Math.cos(am) * 120); stroke(g, 14); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(am / 12 + 2) * 80, -Math.cos(am / 12 + 2) * 80); stroke(g, 18); },
  gota(g) { g.beginPath(); g.moveTo(0, -200); g.bezierCurveTo(60, -100, 150, -10, 150, 60); g.arc(0, 60, 150, 0, Math.PI); g.bezierCurveTo(-150, -10, -60, -100, 0, -200); g.fillStyle = '#3aa8ff'; g.fill(); stroke(g); },
  celular(g) { g.beginPath(); g.roundRect(-110, -200, 220, 400, 34); g.fillStyle = '#1d2129'; g.fill(); stroke(g); g.fillStyle = '#5b7cff'; g.fillRect(-90, -165, 180, 320); g.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(-76, -150 + i * 76, 152, 56, 10); g.fill(); } },
  alerta(g) { g.beginPath(); g.moveTo(0, -190); g.lineTo(200, 160); g.lineTo(-200, 160); g.closePath(); g.fillStyle = '#ffd21f'; g.fill(); stroke(g, 20); g.fillStyle = INK; g.font = `250px ${FD}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 0, 40); },
  check(g) { g.beginPath(); g.arc(0, 0, 180, 0, TAU); g.fillStyle = '#22b36b'; g.fill(); stroke(g); g.beginPath(); g.moveTo(-80, 0); g.lineTo(-20, 70); g.lineTo(95, -70); g.lineWidth = 40; g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); },
  zzz(g) { g.fillStyle = '#9fd3ff'; g.textAlign = 'center'; g.textBaseline = 'middle'; [[0, 60, 220], [130, -60, 150], [220, -160, 100]].forEach(([x, y, s]) => { g.font = `${s}px ${FD}`; g.lineWidth = 14; g.strokeStyle = INK; g.strokeText('Z', x - 60, y); g.fillText('Z', x - 60, y); }); },
  pulmao(g) { g.fillStyle = '#f08a9a'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 100, 30, 90, 150, s * 0.15, 0, TAU); g.fill(); stroke(g); } g.beginPath(); g.moveTo(0, -200); g.lineTo(0, -60); g.moveTo(0, -60); g.lineTo(-60, -10); g.moveTo(0, -60); g.lineTo(60, -10); stroke(g, 24); },
  molecula(g) { const P = [[0, 0], [110, 60], [110, 180], [0, 240], [-110, 180], [-110, 60]].map(([x, y]) => [x, y - 120]); g.lineWidth = 14; g.strokeStyle = '#d8e6f0'; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.stroke();
    P.forEach((p, i) => { g.beginPath(); g.arc(p[0], p[1], i % 2 ? 34 : 42, 0, TAU); g.fillStyle = i % 2 ? '#ffffff' : '#46d1ff'; g.fill(); stroke(g, 8); }); },
  maca(g) { g.beginPath(); g.arc(-60, 20, 130, 0, TAU); g.arc(60, 20, 130, 0, TAU); g.fillStyle = '#e23a3a'; g.fill(); g.beginPath(); g.moveTo(0, -100); g.lineTo(20, -180); stroke(g, 16); g.beginPath(); g.ellipse(70, -160, 60, 26, -0.4, 0, TAU); g.fillStyle = '#3fb24f'; g.fill(); stroke(g, 10); },
  halter(g) { g.fillStyle = '#b8c0c8'; g.fillRect(-150, -18, 300, 36); g.fillStyle = '#2b2f36'; for (const s of [-1, 1]) { g.beginPath(); g.roundRect(s * 150 - 50, -100, 100, 200, 18); g.fill(); stroke(g, 10); } },
};
export function drawIcon(g, name, x, y, s, t) { const f = ICONES[name]; if (!f) return false; g.save(); g.translate(x, y); g.scale(s, s); f(g, t); g.restore(); return true; }

/* ---------- tipos ---------- */
function relogio(g, spec, t, k) {
  const txt = String(spec.txt || '').toUpperCase().trim();
  bg(g, t);
  let m;
  if ((m = txt.match(/MIN(?:UTE)?S?\s*(\d+)|(\d+)\s*MIN/))) {   // timer: anel de progresso
    const n = +(m[1] || m[2]), frac = clamp(n / 60, 0, 1) * easeOut(k);
    g.save(); g.translate(TW / 2, TH / 2 + 10);
    g.lineWidth = 46; g.strokeStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.arc(0, 0, 250, 0, TAU); g.stroke();
    g.strokeStyle = '#ffd21f'; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 250, -Math.PI / 2, -Math.PI / 2 + frac * TAU); g.stroke();
    g.fillStyle = '#ffffff'; g.font = `230px ${FD}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(Math.round(n * easeOut(k))), 0, -10);
    g.font = `56px ${FD}`; g.fillStyle = '#ffd21f'; g.fillText('MIN', 0, 130); g.restore();
  } else if ((m = txt.match(/(\d{1,2})(?::(\d\d))?\s*(AM|PM)/))) {   // relógio de ponteiros
    const h = (+m[1] % 12) + (m[3] === 'PM' ? 12 : 0), mi = +(m[2] || 0), sweep = (1 - easeOut(k)) * TAU;
    g.save(); g.translate(330, TH / 2); g.beginPath(); g.arc(0, 0, 230, 0, TAU); g.fillStyle = '#fffbef'; g.fill(); g.lineWidth = 22; g.strokeStyle = INK; g.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(Math.sin(a) * 196, -Math.cos(a) * 196); g.lineTo(Math.sin(a) * (i % 3 ? 176 : 160), -Math.cos(a) * (i % 3 ? 176 : 160)); g.lineWidth = i % 3 ? 8 : 14; g.stroke(); }
    const aH = ((h % 12) + mi / 60) / 12 * TAU - sweep / 6, aM = mi / 60 * TAU - sweep;
    g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(aH) * 110, -Math.cos(aH) * 110); g.lineWidth = 24; g.stroke();
    g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(aM) * 165, -Math.cos(aM) * 165); g.lineWidth = 14; g.stroke(); g.beginPath(); g.arc(0, 0, 18, 0, TAU); g.fillStyle = '#e5393f'; g.fill(); g.restore();
    g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.textBaseline = 'middle'; const fs = fitText(g, txt, FD, 150, 400); g.font = `${fs}px ${FD}`; g.fillText(txt, 600, TH / 2);
  } else if (/NIGHT|BED|SLEEP|MIDNIGHT/.test(txt)) {
    g.fillStyle = '#071a3a'; g.fillRect(0, 0, TW, TH); for (let i = 0; i < 70; i++) { const x = (i * 137.5) % TW, y = (i * 91.3) % (TH * 0.8), a = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i)); g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(x, y, 4, 4); }
    drawIcon(g, 'lua', TW / 2, 300, 0.9 * back(k), t); g.fillStyle = '#fff'; g.font = `${fitText(g, txt, FD, 110, 900)}px ${FD}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, TW / 2, 640);
  } else if (/MORNING|SUNRISE|AM\b/.test(txt)) {
    const sk = g.createLinearGradient(0, 0, 0, TH); sk.addColorStop(0, '#ffb35c'); sk.addColorStop(1, '#ffe7a8'); g.fillStyle = sk; g.fillRect(0, 0, TW, TH);
    drawIcon(g, 'sol', TW / 2, 300, 0.9 * back(k), t); g.fillStyle = INK; g.font = `${fitText(g, txt, FD, 110, 900)}px ${FD}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, TW / 2, 640);
  } else texto(g, { txt }, t, k);
}
function numero(g, spec, t, k) {
  bg(g, t); const v = (spec.de || 0) + ((spec.valor ?? spec.ate ?? 0) - (spec.de || 0)) * easeOut(inv(0, 0.8, k * 1.6));
  const s = (spec.prefixo || '') + (Number.isInteger(spec.valor ?? spec.ate) ? Math.round(v).toLocaleString('en-US') : v.toFixed(spec.casas ?? 1)) + (spec.sufixo || '');
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = spec.cor || '#ffd21f'; g.font = `${fitText(g, s, FD, 300, 900)}px ${FD}`; g.fillText(s, TW / 2, TH / 2 - 40);
  if (spec.rotulo || spec.txt) { g.fillStyle = '#fff'; g.font = `${fitText(g, String(spec.rotulo || spec.txt).toUpperCase(), FD, 64, 920)}px ${FD}`; g.fillText(String(spec.rotulo || spec.txt).toUpperCase(), TW / 2, TH - 150); }
  if (spec.fonte) { g.fillStyle = 'rgba(255,255,255,0.7)'; g.font = `bold 30px ${FS}`; g.fillText('Source: ' + spec.fonte, TW / 2, TH - 62); }
}
function texto(g, spec, t, k) {
  bg(g, t); const lines = String(spec.txt || '').toUpperCase().split('\n');
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const fs = Math.min(...lines.map(l => fitText(g, l, FD, lines.length > 1 ? 170 : 220, 920)));
  g.font = `${fs}px ${FD}`; const s = 0.85 + 0.15 * back(clamp(k * 1.4, 0, 1));
  g.save(); g.translate(TW / 2, TH / 2); g.scale(s, s);
  lines.forEach((l, i) => { const y = (i - (lines.length - 1) / 2) * fs * 1.05; g.lineWidth = fs * 0.12; g.strokeStyle = INK; g.strokeText(l, 0, y); g.fillStyle = i === (spec.destaque ?? -1) ? '#ffd21f' : '#ffffff'; g.fillText(l, 0, y); });
  g.restore();
}
function icone(g, spec, t, k) {
  bg(g, t); const has = drawIcon(g, spec.icone, TW / 2, spec.txt ? 330 : TH / 2, (spec.txt ? 1.05 : 1.35) * back(clamp(k * 1.3, 0, 1)), t);
  if (!has) { texto(g, { txt: spec.txt || spec.icone }, t, k); return; }
  if (spec.txt) { g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; const s = String(spec.txt).toUpperCase(); g.font = `${fitText(g, s, FD, 100, 920)}px ${FD}`; g.lineWidth = 12; g.strokeStyle = INK; g.strokeText(s, TW / 2, 660); g.fillText(s, TW / 2, 660); }
}
function grafico(g, spec, t, k) {
  bg(g, t); const vals = spec.valores || [3, 5, 8], labs = spec.rotulos || [], mx = Math.max(...vals) || 1, n = vals.length, bw = 700 / n;
  for (let i = 0; i < n; i++) { const kk = easeOut(inv(i * 0.12, i * 0.12 + 0.5, k)), h = (vals[i] / mx) * 440 * kk, x = 162 + i * bw + bw * 0.15;
    g.fillStyle = i === n - 1 ? '#ff5a5f' : '#46d1ff'; g.fillRect(x, 640 - h, bw * 0.7, h); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(x, 640 - h, bw * 0.7, h);
    if (labs[i]) { g.fillStyle = '#fff'; g.font = `40px ${FD}`; g.textAlign = 'center'; g.fillText(String(labs[i]).toUpperCase(), x + bw * 0.35, 700); } }
  if (spec.txt) { g.fillStyle = '#ffd21f'; g.font = `${fitText(g, String(spec.txt).toUpperCase(), FD, 70, 900)}px ${FD}`; g.textAlign = 'center'; g.fillText(String(spec.txt).toUpperCase(), TW / 2, 100); }
}
function midia(g, spec, t, k, assets) {
  const src = spec.src || (assets && ((assets.videos || {})[spec.midia] || (assets.images || {})[spec.midia]));
  if (!src) { ecg(g, t); return; }
  const w = src.videoWidth || src.naturalWidth || src.width, h = src.videoHeight || src.naturalHeight || src.height; if (!w || !h) { ecg(g, t); return; }
  const s = Math.max(TW / w, TH / h); g.drawImage(src, (TW - w * s) / 2, (TH - h * s) / 2, w * s, h * s);
}
const TIPOS = { ecg: (g, s, t) => ecg(g, t, s.bpm || 72), relogio, numero, texto, icone, grafico, midia };
export const TELAO_TIPOS = Object.keys(TIPOS);

// desenha o telão; spec = { tipo, ..., t0 } · prev = conteúdo anterior (para a transição "glitch")
export function drawTelao(g, spec, t, assets) {
  const s = spec || { tipo: 'ecg' }, k = clamp((t - (s.t0 ?? -10)) / 0.6, 0, 1);
  (TIPOS[s.tipo] || TIPOS.ecg)(g, s, t, k, assets);
  // troca de conteúdo: faixa de interferência nos primeiros 0,25 s
  const d = t - (s.t0 ?? -10);
  if (d >= 0 && d < 0.25) { const a = 1 - d / 0.25; for (let i = 0; i < 9; i++) { const y = ((i * 97 + d * 3000) % TH); g.fillStyle = `rgba(${i % 2 ? '120,240,255' : '255,255,255'},${0.35 * a})`; g.fillRect(0, y, TW, 10 + (i % 3) * 14); }
    g.fillStyle = `rgba(255,255,255,${0.5 * a * a})`; g.fillRect(0, 0, TW, TH); }
  scan(g, t);
}
