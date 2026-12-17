/* Terabyte · galáxia de mundos (canvas fixo atrás do hero e da seção Mundos).
   Extraída do site original e adaptada: o mundo principal agora é o Build a Spacebase,
   o núcleo é o Multiverse Gun Game e as regiões com data-galaxia ligam e desligam o laço. */
(() => {
'use strict';

/* ============================================================
   COMPOSIÇÃO — fonte única de coordenadas.
   fx, fy: frações do #campo (fy negativo = corpo acima do campo,
   visível atrás da hero). r: fração da base de escala. Os itens com
   `chave` têm um elemento HTML [data-mundo] posicionado a partir
   destes mesmos valores. `futuro` = mundo apagado que acende no hover.
   ============================================================ */
const COMP_DESKTOP = [
  { chave:'spacebase', fx:0.64, fy:0.50, r:0.190, d:1.00, per:66, tipo:'principal', n:2200, anelEsc:1.36, anelN:600, lado:'esq', pos:'cima', halo:true },
  { chave:'gungame',  fx:0.26, fy:0.62, r:0.115, d:0.86, per:82, tipo:'nucleo',    n:1100, lado:'dir', pos:'cima', halo:true },
  { chave:'omni',     fx:0.86, fy:0.16, r:0.075, d:0.66, per:40, tipo:'espiral',   n:900,  lado:'esq', pos:'baixo', halo:true },
  { chave:'spacegarden', fx:0.12, fy:0.20, r:0.070, d:0.62, per:52, tipo:'cinturao',  n:700,  lado:'dir', pos:'baixo', halo:true },
  { chave:'futuro-3', fx:0.48, fy:0.08, r:0.030, d:0.30, per:75, tipo:'latitudes', n:320, lado:'dir', pos:'baixo', futuro:true },
  { chave:'futuro-4', fx:0.94, fy:0.84, r:0.035, d:0.22, per:88, tipo:'esfera',    n:240, lado:'esq', pos:'cima',  futuro:true },
  { chave:'futuro-5', fx:0.44, fy:0.96, r:0.042, d:0.34, per:70, tipo:'espiral',   n:420, lado:'dir', pos:'cima',  futuro:true },
  { fx:0.56, fy:-0.62, r:0.045, d:0.34, per:78, tipo:'latitudes', n:380 },
  { fx:0.62, fy:-0.96, r:0.030, d:0.26, per:61, tipo:'esfera',    n:220 },
  { fx:0.97, fy:-0.20, r:0.035, d:0.30, per:50, tipo:'cinturao',  n:240 },
  /* mundos pontilhados espalhados pela hero — ponte visual com a seção Mundos */
  { fx:0.08, fy:-1.05, r:0.032, d:0.28, per:64, tipo:'esfera',    n:220 },
  { fx:0.20, fy:-0.42, r:0.040, d:0.30, per:72, tipo:'oblata',    n:300 },
  { fx:0.36, fy:-1.14, r:0.028, d:0.24, per:56, tipo:'latitudes', n:260 },
  { fx:0.90, fy:-0.52, r:0.038, d:0.30, per:68, tipo:'fragmento', n:300 },
  { fx:0.74, fy:-0.28, r:0.026, d:0.22, per:80, tipo:'esfera',    n:180 }
];

const COMP_MOBILE = [
  { chave:'spacebase', fx:0.56, fy:0.70, r:0.300, d:1.00, per:66, tipo:'principal', n:2200, anelEsc:1.36, anelN:600, lado:'esq', pos:'cima', halo:true },
  { chave:'gungame',  fx:0.34, fy:0.30, r:0.150, d:0.72, per:82, tipo:'nucleo',    n:900,  lado:'dir', pos:'baixo' },
  { chave:'omni',     fx:0.80, fy:0.94, r:0.090, d:0.66, per:40, tipo:'espiral',   n:700,  lado:'esq', pos:'cima', halo:true },
  { chave:'spacegarden', fx:0.84, fy:0.14, r:0.080, d:0.62, per:52, tipo:'cinturao',  n:600,  lado:'esq', pos:'baixo', halo:true },
  { chave:'futuro-3', fx:0.10, fy:0.50, r:0.030, d:0.24, per:88, tipo:'esfera', n:200, lado:'dir', pos:'baixo', futuro:true },
  { fx:0.80, fy:-0.55, r:0.070, d:0.36, per:78, tipo:'latitudes', n:420 },
  { fx:0.28, fy:-0.22, r:0.040, d:0.24, per:61, tipo:'esfera',    n:200 },
  { fx:0.15, fy:-0.85, r:0.035, d:0.26, per:64, tipo:'oblata',    n:220 },
  { fx:0.62, fy:-1.00, r:0.030, d:0.22, per:70, tipo:'esfera',    n:180 }
];

/* ligações de sinal entre mundos (pacotes de luz percorrem as linhas) */
const LIGACOES = [['spacebase','gungame'],['spacebase','omni'],['gungame','omni'],['gungame','spacegarden'],['spacebase','spacegarden']];

const FROST = [232,244,248];
const CYAN  = [0,245,255];
const STEEL = [74,85,104];
const ELECTRIC = '#00F5FF';
const FOCAL = 4.0;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const SEMENTE = 20260830;
const DENSIDADE_STARFIELD = 2600;

const canvas = document.getElementById('campo-mundos');
const campo  = document.getElementById('campo');
const regioes = document.querySelectorAll('[data-galaxia]');
/* Decisão do estúdio: as animações rodam sempre, mesmo com "reduzir movimento" ligado no sistema. */
const movReduzido = false;
const reduzido = false;   // os loops rodam sempre (giro lento é ambiente); movReduzido só desliga o parallax
if(!canvas || !campo || !canvas.getContext) return;
const ctx = canvas.getContext('2d');

/* ---------- PRNG semeado: mesmo desenho a cada carregamento ---------- */
function prng(seed){
  return function(){
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
let rand = prng(SEMENTE);

/* ---------- geometrias ---------- */
function esferaFib(n, raio = 1, achatarY = 1){
  const p = new Array(n);
  for(let i = 0; i < n; i++){
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const th = GOLDEN * i;
    p[i] = { x: Math.cos(th) * r * raio, y: y * raio * achatarY, z: Math.sin(th) * r * raio };
  }
  return p;
}
function esferaLatitudes(n, bandas = 11){
  const p = [];
  for(let b = 0; b < bandas; b++){
    const lat = -Math.PI / 2 + Math.PI * (b + 0.5) / bandas;
    const y = Math.sin(lat), r = Math.cos(lat);
    const qtd = Math.max(6, Math.round((n / bandas) * r * 1.5));
    const off = rand() * Math.PI * 2;
    for(let i = 0; i < qtd; i++){
      const th = off + (i / qtd) * Math.PI * 2;
      p.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r });
    }
  }
  return p;
}
function esferaNucleo(n){
  return esferaFib(Math.round(n * 0.62), 1).concat(esferaFib(Math.round(n * 0.38), 0.42));
}
function esferaFragmentada(n){
  const p = [];
  const base = esferaFib(n, 1);
  const gap0 = rand() * Math.PI * 2, gap = 0.9;
  for(const q of base){
    const th = Math.atan2(q.z, q.x);
    const d = Math.abs(((th - gap0 + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    if(d > Math.PI - gap) continue;
    const k = 0.88 + rand() * 0.26;
    p.push({ x: q.x * k, y: q.y * k, z: q.z * k });
  }
  return p;
}
function espiral(n, voltas = 7){
  const p = new Array(n);
  for(let i = 0; i < n; i++){
    const f = i / (n - 1);
    const y = 1 - f * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const th = f * Math.PI * 2 * voltas;
    p[i] = { x: Math.cos(th) * r, y, z: Math.sin(th) * r };
  }
  return p;
}
function cinturao(n, r0 = 1, esp = 0.06){
  const p = new Array(n);
  for(let i = 0; i < n; i++){
    const th = rand() * Math.PI * 2;
    const r = r0 * (0.9 + rand() * 0.22);
    p[i] = { x: Math.cos(th) * r, y: (rand() - 0.5) * esp * 2, z: Math.sin(th) * r };
  }
  return p;
}
function anel(n){
  const p = new Array(n);
  for(let i = 0; i < n; i++){
    const th = rand() * Math.PI * 2;
    const r = rand() < 0.55 ? 0.84 + rand() * 0.13 : 1.03 + rand() * 0.15;
    p[i] = { x: Math.cos(th) * r, y: (rand() - 0.5) * 0.05, z: Math.sin(th) * r };
  }
  return p;
}

function montarPartes(c, n, anelN){
  const P = [];
  const add = (base, o = {}) => P.push(Object.assign({
    base, escala:1, tiltX:-0.42, tiltZ:0.30, velMul:1, alphaMul:1, dotMul:1, acentos:null
  }, o));
  switch(c.tipo){
    case 'principal':
      add(esferaFib(n), { acentos: new Set([0.11,0.34,0.58,0.87].map(f => Math.floor(n * f))) });
      add(anel(anelN), { escala:c.anelEsc, tiltX:0.62, tiltZ:-0.18, velMul:0.55, alphaMul:0.68, dotMul:0.78 });
      break;
    case 'latitudes': add(esferaLatitudes(n), { tiltX:-0.28, tiltZ:0.44 }); break;
    case 'oblata':    add(esferaFib(n, 1, 0.62), { tiltX:-0.55, dotMul:0.9 }); break;
    case 'nucleo': {
      const ext = Math.round(n * 0.62);
      const ac = new Set([0.06,0.19,0.31,0.44,0.57,0.70,0.83,0.95].map(f => Math.floor(ext * f)));
      add(esferaNucleo(n), { tiltX:-0.36, acentos: ac });
      break;
    }
    case 'espiral':   add(espiral(n), { tiltX:-0.2, tiltZ:0.5, dotMul:1.25 }); break;
    case 'fragmento': add(esferaFragmentada(n), { tiltX:-0.5, tiltZ:0.6 }); break;
    case 'cinturao':
      add(cinturao(n), { escala:1.25, tiltX:0.5, tiltZ:0.2, dotMul:0.9 });
      add(esferaFib(Math.round(n * 0.35), 0.45), { alphaMul:0.9 });
      break;
    default: add(esferaFib(n));
  }
  return P;
}

/* ---------- cena ---------- */
let W = 0, H = 0, dpr = 1, flut = 6;
let mundos = [], estrelas = [], NEBULOSAS = [];

/* três planos de estrelas; `par` = quanto cada plano acompanha o mouse (parallax) */
const CAMADAS = [
  { frac:0.50, r:[0.30,0.60], a:[0.10,0.26], drift:0.25, steel:0.75, par:0.010 },
  { frac:0.32, r:[0.50,0.90], a:[0.20,0.45], drift:0.9,  steel:0.35, par:0.026 },
  { frac:0.18, r:[0.70,1.25], a:[0.35,0.75], drift:2.2,  steel:0.10, par:0.050 }
];

function construir(){
  W = window.innerWidth; H = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width  = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);

  const q = W < 700 ? 0.4 : (W <= 1100 ? 0.7 : 1);
  const comp = W >= 1024 ? COMP_DESKTOP : COMP_MOBILE;
  const base = Math.min(W, H, W >= 1024 ? 1000 : 520);
  flut = W < 1024 ? 4 : 6;
  rand = prng(SEMENTE);

  mundos = comp.slice().sort((a, b) => a.d - b.d).map(c => {
    const n = Math.max(60, Math.round(c.n * q));
    const anelN = c.anelN ? Math.max(60, Math.round(c.anelN * q)) : 0;
    const partes = montarPartes(c, n, anelN);
    const total = partes.reduce((s, p) => s + p.base.length, 0);
    const mix = (1 - c.d) * 0.85;
    const rgb = FROST.map((v, i) => Math.round(v + (STEEL[i] - v) * mix));
    return {
      ...c, partes, rgb,
      rPx: c.r * base,
      grow:1, dim:1, lit:0,
      prefixo: `rgba(${rgb[0]},${rgb[1]},${rgb[2]},`,
      buf: Array.from({ length: total }, () => ({ sx:0, sy:0, tam:0, a:0, z:0, aceso:false, mix:0 })),
      spin: rand() * Math.PI * 2,
      vel : (Math.PI * 2) / c.per,
      fase: rand() * Math.PI * 2,
      flutW: (Math.PI * 2) / (22 + rand() * 20),
      alpha: c.futuro ? 0.16 : 0.16 + c.d * 0.84,
      dot  : (0.8 + c.d * 0.9) * (W < 700 ? 1.05 : 1),
      sx:0, sy:0
    };
  });

  const total = Math.round((W * H) / DENSIDADE_STARFIELD);
  estrelas = [];
  for(const cam of CAMADAS){
    const nc = Math.round(total * cam.frac);
    for(let i = 0; i < nc; i++){
      const c = rand() < cam.steel ? STEEL : FROST;
      estrelas.push({
        x: rand() * W, y: rand() * H,
        r: cam.r[0] + rand() * (cam.r[1] - cam.r[0]),
        a: cam.a[0] + rand() * (cam.a[1] - cam.a[0]),
        drift: cam.drift * (0.7 + rand() * 0.6),
        par: cam.par,
        prefixo: `rgba(${c[0]},${c[1]},${c[2]},`,
        fase: rand() * Math.PI * 2,
        freq: 0.2 + rand() * 0.6
      });
    }
  }

  NEBULOSAS = [
    { x:0.70, y:0.46, r:0.48, cor:'18,48,84',  a:0.22, par:0.02 },
    { x:0.36, y:0.20, r:0.34, cor:'0,153,204', a:0.06, par:0.04 },
    { x:0.90, y:0.82, r:0.30, cor:'26,32,56',  a:0.16, par:0.06 },
    { x:0.14, y:0.32, r:0.26, cor:'30,40,64',  a:0.12, par:0.05 }
  ];

  /* páginas internas: só o céu, sem os mundos */
  if(campo.hasAttribute('data-so-estrelas')) mundos = [];
  posicionarMundos();
}

/* ---------- interação: lente, crescimento e parallax ---------- */
const ptr = { x:-1e4, y:-1e4, ativo:false };
const par = { x:0, y:0 };
let focado = null;
window.addEventListener('mousemove', e => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.ativo = true; }, { passive:true });
document.addEventListener('mouseleave', () => { ptr.ativo = false; });

function posicionarMundos(){
  for(const m of mundos){
    if(!m.chave) continue;
    let el = campo.querySelector('[data-mundo="' + m.chave + '"]');
    if(!el && m.futuro){
      el = document.createElement('span');
      el.className = 'mundo futuro'; el.dataset.mundo = m.chave; el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<span class="linha"></span><span class="rotulo etiqueta"><span class="nome">' + (campo.dataset.futuro || 'Em exploração') + '</span></span>';
      campo.appendChild(el);
    }
    if(!el) continue;
    if(!el.dataset.ligado){
      el.dataset.ligado = '1';
      const liga = () => { focado = el.dataset.mundo; };
      const solta = () => { if(focado === el.dataset.mundo) focado = null; };
      el.addEventListener('mouseenter', liga);
      el.addEventListener('mouseleave', solta);
      el.addEventListener('focus', liga);
      el.addEventListener('blur', solta);
    }
    el.style.left = (m.fx * 100) + '%';
    el.style.top  = (m.fy * 100) + '%';
    el.style.setProperty('--r', Math.round(m.rPx) + 'px');
    el.classList.toggle('lado-esq', m.lado === 'esq');
    el.classList.toggle('pos-baixo', m.pos === 'baixo');
  }
}

/* ---------- fundo ---------- */
function fundoBase(c){
  c.save();
  c.translate(0.68 * W, 0.45 * H);
  c.scale(1.20 * W, 0.90 * H);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0.00, '#101a30');
  g.addColorStop(0.55, '#0A0E1A');
  g.addColorStop(1.00, '#06090F');
  c.fillStyle = g;
  c.fillRect(-2, -2, 4, 4);
  c.restore();
}
function nebulosa(c, t){
  for(let i = 0; i < NEBULOSAS.length; i++){
    const n = NEBULOSAS[i];
    const deriva = Math.sin(t * 0.05 + i) * (W * 0.01);
    c.save();
    c.translate(n.x * W + deriva + par.x * W * n.par, n.y * H + par.y * H * n.par);
    c.scale(W * n.r, H * n.r * 2.1);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, `rgba(${n.cor},${n.a})`);
    g.addColorStop(1, `rgba(${n.cor},0)`);
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
}
/* estrelas também em lotes por cor e opacidade (1/64): mesmo céu, poucas chamadas de fill */
const LOTES_ESTRELAS = new Map();
function starfield(c, t){
  const NB = 64;
  for(const l of LOTES_ESTRELAS.values()) for(const b of l) b.length = 0;
  for(const e of estrelas){
    const x = (((e.x + t * e.drift + par.x * W * e.par) % (W + 10)) + W + 10) % (W + 10) - 5;
    const y = e.y + par.y * H * e.par;
    const tw = 0.6 + 0.4 * Math.sin(t * e.freq + e.fase);
    let l = LOTES_ESTRELAS.get(e.prefixo);
    if(!l){ l = Array.from({ length: NB + 1 }, () => []); LOTES_ESTRELAS.set(e.prefixo, l); }
    const b = Math.min(NB, Math.round(e.a * tw * NB));
    if(b) l[b].push(x, y, e.r);
  }
  for(const [prefixo, l] of LOTES_ESTRELAS){
    for(let b = 1; b <= NB; b++){
      const p = l[b];
      if(!p.length) continue;
      c.fillStyle = prefixo + (b / NB).toFixed(4) + ')';
      c.beginPath();
      for(let j = 0; j < p.length; j += 3){ c.moveTo(p[j] + p[j + 2], p[j + 1]); c.arc(p[j], p[j + 1], p[j + 2], 0, Math.PI * 2); }
      c.fill();
    }
  }
}
function vinheta(c){
  const g = c.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0.00, 'rgba(6,9,15,0.72)');
  g.addColorStop(0.17, 'rgba(6,9,15,0)');
  g.addColorStop(0.83, 'rgba(6,9,15,0)');
  g.addColorStop(1.00, 'rgba(6,9,15,0.72)');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
}
function halo(c, m){
  const R = m.rPx * m.grow;
  const g = c.createRadialGradient(m.sx, m.sy, R * 0.6, m.sx, m.sy, R * 1.9);
  g.addColorStop(0, 'rgba(0,153,204,' + (0.16 * m.dim).toFixed(3) + ')');
  g.addColorStop(1, 'rgba(0,153,204,0)');
  c.fillStyle = g;
  c.fillRect(m.sx - R * 2, m.sy - R * 2, R * 4, R * 4);
}
function ligacoes(c, t){
  const idx = {};
  for(const m of mundos) if(m.chave) idx[m.chave] = m;
  c.lineWidth = 1;
  c.strokeStyle = 'rgba(0,153,204,0.30)';
  c.setLineDash([2, 6]);
  for(const [a, b] of LIGACOES){
    const A = idx[a], B = idx[b]; if(!A || !B) continue;
    c.beginPath(); c.moveTo(A.sx, A.sy); c.lineTo(B.sx, B.sy); c.stroke();
  }
  c.setLineDash([]);
  LIGACOES.forEach(([a, b], k) => {
    const A = idx[a], B = idx[b]; if(!A || !B) return;
    const f = ((t * 0.06) + (k * 0.31)) % 1;
    c.fillStyle = 'rgba(0,245,255,0.9)';
    c.beginPath();
    c.arc(A.sx + (B.sx - A.sx) * f, A.sy + (B.sy - A.sy) * f, 1.6, 0, Math.PI * 2);
    c.fill();
  });
}

/* ---------- mundos ---------- */
function desenharMundo(c, m, t){
  const spinBase = m.spin + t * m.vel;
  const mx = m.sx, cy = m.sy;
  const buf = m.buf;
  let k = 0;

  const ativo = focado && m.chave === focado;
  m.grow += ((ativo ? 1.08 : 1) - m.grow) * 0.08;
  m.dim  += (((focado && !ativo) ? 0.55 : 1) - m.dim) * 0.08;
  m.lit  += ((ativo ? 1 : 0) - m.lit) * 0.1;
  const alphaBase = m.futuro ? (0.16 + 0.5 * m.lit) : m.alpha;
  const lente = ativo && ptr.ativo;
  const lensR = m.rPx * m.grow * 0.55, lensF = 0.55;

  for(const parte of m.partes){
    const spin = spinBase * parte.velMul;
    const cs = Math.cos(spin), sn = Math.sin(spin);
    const cx1 = Math.cos(parte.tiltX), sx1 = Math.sin(parte.tiltX);
    const cz1 = Math.cos(parte.tiltZ), sz1 = Math.sin(parte.tiltZ);
    const R = m.rPx * m.grow * parte.escala;
    const base = parte.base;
    for(let i = 0; i < base.length; i++){
      const p = base[i];
      const x1 =  p.x * cs + p.z * sn;
      const z1 = -p.x * sn + p.z * cs;
      const y2 =  p.y * cx1 - z1 * sx1;
      const z2 =  p.y * sx1 + z1 * cx1;
      const x3 =  x1 * cz1 - y2 * sz1;
      const y3 =  x1 * sz1 + y2 * cz1;
      const persp = FOCAL / (FOCAL - z2);
      const depth = (z2 + 1) / 2;
      const o = buf[k++];
      o.sx = mx + x3 * R * persp;
      o.sy = cy - y3 * R * persp;
      o.tam = m.dot * (0.55 + 0.9 * depth) * persp * parte.dotMul;
      o.a  = (0.10 + 0.9 * Math.pow(depth, 1.4)) * alphaBase * parte.alphaMul * m.dim;
      o.z  = z2 * parte.escala;
      o.aceso = !!(parte.acentos && parte.acentos.has(i) && depth > 0.5);
      o.mix = 0;
      if(lente){
        const ddx = o.sx - ptr.x, ddy = o.sy - ptr.y;
        const dist = Math.sqrt(ddx * ddx + ddy * ddy);
        if(dist < lensR){
          const f = 1 - dist / lensR;
          const push = f * f * lensF;
          o.sx += ddx * push; o.sy += ddy * push;
          o.tam *= 1 + f * 1.7;
          o.a = Math.min(1, o.a + f * 0.35);
          o.mix = f;
        }
      }
    }
  }

  /* Desenho em lotes: pontos com a mesma opacidade (arredondada em 1/64) vão num só caminho
     e num só fill. A diferença de opacidade fica abaixo de 1%, invisível, e a sombra dos mundos
     distantes passa a ser calculada uma vez por lote em vez de uma vez por ponto. Os lotes saem
     do mais apagado para o mais aceso, que é a mesma ordem de fundo para frente de antes. */
  const NB = 64;
  const lotes = m.lotes || (m.lotes = Array.from({ length: NB + 1 }, () => []));
  for(const l of lotes) l.length = 0;
  const especiais = m.especiais || (m.especiais = []);
  especiais.length = 0;
  for(let i = 0; i < k; i++){
    const o = buf[i];
    if(o.aceso || o.mix > 0.02) { especiais.push(o); continue; }
    /* pontos atrás dos anéis podem ter profundidade < 0 e opacidade NaN; antes eles herdavam
       a cor do ponto anterior (o mais apagado do mundo). Aqui vão para o lote mais apagado. */
    const a = o.a === o.a ? o.a : 0.10 * alphaBase * m.dim;
    lotes[Math.max(0, Math.min(NB, Math.round(a * NB)))].push(o);
  }

  const suave = m.d < 0.5;
  if(suave){ c.shadowColor = m.prefixo + '0.9)'; c.shadowBlur = 4; }
  for(let b = 1; b <= NB; b++){
    const l = lotes[b];
    if(!l.length) continue;
    c.fillStyle = m.prefixo + (b / NB).toFixed(4) + ')';
    c.beginPath();
    for(let j = 0; j < l.length; j++){
      const o = l[j], r = Math.max(0.35, o.tam);
      c.moveTo(o.sx + r, o.sy);
      c.arc(o.sx, o.sy, r, 0, Math.PI * 2);
    }
    c.fill();
  }

  especiais.sort((a, b) => a.z - b.z);
  for(let i = 0; i < especiais.length; i++){
    const o = especiais[i];
    if(o.aceso){
      c.fillStyle = ELECTRIC;
      c.shadowColor = ELECTRIC;
      c.shadowBlur = 10;
      c.globalAlpha = Math.min(1, o.a * 1.2);
      c.beginPath();
      c.arc(o.sx, o.sy, Math.max(0.4, o.tam * 1.3), 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = suave ? 4 : 0;
      if(suave) c.shadowColor = m.prefixo + '0.9)';
      c.globalAlpha = 1;
    } else if(o.mix > 0.02){
      const r = Math.round(m.rgb[0] + (CYAN[0] - m.rgb[0]) * o.mix);
      const g = Math.round(m.rgb[1] + (CYAN[1] - m.rgb[1]) * o.mix);
      const b = Math.round(m.rgb[2] + (CYAN[2] - m.rgb[2]) * o.mix);
      c.fillStyle = `rgba(${r},${g},${b},${o.a.toFixed(3)})`;
      c.beginPath();
      c.arc(o.sx, o.sy, Math.max(0.35, o.tam), 0, Math.PI * 2);
      c.fill();
    } else {
      c.fillStyle = m.prefixo + o.a.toFixed(3) + ')';
      c.beginPath();
      c.arc(o.sx, o.sy, Math.max(0.35, o.tam), 0, Math.PI * 2);
      c.fill();
    }
  }
  c.shadowBlur = 0;
}

function desenhar(t){
  // parallax suavizado a partir do mouse (fração -0.5..0.5 da viewport)
  const alvoX = (ptr.ativo && !movReduzido) ? (ptr.x / W - 0.5) : 0;
  const alvoY = (ptr.ativo && !movReduzido) ? (ptr.y / H - 0.5) : 0;
  par.x += (alvoX - par.x) * 0.06;
  par.y += (alvoY - par.y) * 0.06;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  fundoBase(ctx);
  nebulosa(ctx, t);
  starfield(ctx, t);

  // o campo rola com a página; o canvas é fixo. Lendo o retângulo a cada quadro,
  // mundo e etiqueta HTML compartilham a mesma origem e nunca desalinham.
  const rc = campo.getBoundingClientRect();
  for(const m of mundos){
    m.sx = rc.left + m.fx * rc.width + par.x * W * 0.01 * m.d;
    m.sy = rc.top  + m.fy * rc.height + par.y * H * 0.01 * m.d + Math.sin(t * m.flutW + m.fase) * flut * m.d;
  }
  ligacoes(ctx, t);
  for(const m of mundos){
    const lim = m.rPx * 2;
    if(m.sy + lim < 0 || m.sy - lim > H) continue;
    if(m.halo) halo(ctx, m);
    desenharMundo(ctx, m, t);
  }
  vinheta(ctx);
}

/* ---------- loop e orçamento ---------- */
let tempo = reduzido ? 8 : 0;
let ultimo = 0, raf = 0, rodando = false, naTela = true;

function loop(agora){
  if(!rodando) return;
  const dt = Math.min((agora - ultimo) / 1000, 0.05);
  ultimo = agora;
  tempo += dt;
  desenhar(tempo);
  raf = requestAnimationFrame(loop);
}
function iniciarLoop(){
  if(rodando || reduzido || document.hidden || !naTela) return;
  rodando = true;
  ultimo = performance.now();
  raf = requestAnimationFrame(loop);
}
function pararLoop(){
  rodando = false;
  cancelAnimationFrame(raf);
}

if('IntersectionObserver' in window && regioes.length){
  const vistas = new Set();
  const io = new IntersectionObserver(entradas => {
    for(const e of entradas){ if(e.isIntersecting) vistas.add(e.target); else vistas.delete(e.target); }
    naTela = vistas.size > 0;
    if(naTela) iniciarLoop(); else pararLoop();
  }, { threshold: 0 });
  regioes.forEach(r => io.observe(r));
}
document.addEventListener('visibilitychange', () => {
  if(document.hidden) pararLoop(); else iniciarLoop();
});

let agendado = false;
function aoRedimensionar(){
  if(agendado) return;
  agendado = true;
  requestAnimationFrame(() => {
    agendado = false;
    const w = window.innerWidth, h = window.innerHeight;
    if(w !== W || Math.abs(h - H) > 120){
      construir();
      if(reduzido) desenhar(tempo);
    }
  });
}
window.addEventListener('resize', aoRedimensionar);
window.addEventListener('orientationchange', () => setTimeout(aoRedimensionar, 250));

construir();
if(reduzido){
  desenhar(tempo);
  let pend = false;
  window.addEventListener('scroll', () => {
    if(pend) return;
    pend = true;
    requestAnimationFrame(() => { pend = false; desenhar(tempo); });
  }, { passive:true });
} else {
  iniciarLoop();
}

/* ---------- toque: etiqueta aparece quando o mundo passa pela faixa central da tela ---------- */
if(window.matchMedia('(hover:none)').matches){
  /* no toque, so UMA etiqueta acesa por vez: a do mundo mais proximo do centro da
     tela. Mundos "em exploracao" ficam de fora. Passivo e limitado a um quadro. */
  const alvosEtiqueta = Array.from(campo.querySelectorAll('.mundo')).filter(el => !el.classList.contains('futuro'));
  let etiquetaAcesa = null, etiquetaPend = false;
  const escolherEtiqueta = () => {
    etiquetaPend = false;
    const meio = window.innerHeight / 2, limite = window.innerHeight * 0.32;
    let melhor = null, menor = Infinity;
    for(const el of alvosEtiqueta){
      const r = el.getBoundingClientRect();
      if(r.bottom < 0 || r.top > window.innerHeight) continue;
      const d = Math.abs((r.top + r.bottom) / 2 - meio);
      if(d < menor){ menor = d; melhor = el; }
    }
    if(menor > limite) melhor = null;
    if(melhor !== etiquetaAcesa){
      if(etiquetaAcesa) etiquetaAcesa.classList.remove('visivel');
      if(melhor) melhor.classList.add('visivel');
      etiquetaAcesa = melhor;
    }
  };
  const agendarEtiqueta = () => { if(!etiquetaPend){ etiquetaPend = true; requestAnimationFrame(escolherEtiqueta); } };
  window.addEventListener('scroll', agendarEtiqueta, { passive:true });
  window.addEventListener('resize', agendarEtiqueta, { passive:true });
  escolherEtiqueta();
}

})();
