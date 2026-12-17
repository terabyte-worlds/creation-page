/* ==========================================================================
   Terabyte · motor isométrico em linha
   A ideia de "figura em linha fina que responde ao ponteiro" vem do hairline
   (Lucas Marques, MIT). Este motor é outro: projeção, sólidos, ordem de
   pintura, molas e o laço de animação foram escritos do zero para o site.

   Como funciona
   1. Cada figura descreve um estado (alturas, aberturas, seleção) e uma
      função que desenha esse estado numa "cena".
   2. A cena projeta pontos 3D em 2D (isométrica: eixo x desce para a
      direita, y desce para a esquerda, z sobe) e guarda cada sólido com
      uma profundidade.
   3. Na hora de gerar o SVG, os sólidos são pintados do fundo para a
      frente. As faces são preenchidas com a cor do fundo, então o que está
      na frente esconde as linhas de trás (sem cálculo de linhas ocultas).
   4. Um único requestAnimationFrame serve todas as figuras; figura fora da
      tela ou parada não gasta nada.
   ========================================================================== */

const COS30 = Math.cos(Math.PI / 6);
const RAIO_ESFERA = Math.sqrt(1.5); // raio na tela de uma esfera de raio 1 nesta projeção
const r1 = n => Math.round(n * 10) / 10;

export function cena(s, ox, oy) {
  const itens = [];
  const P = (x, y, z = 0) => [ox + (x - y) * COS30 * s, oy + (x + y) * 0.5 * s - z * s];
  const fechado = pts => 'M' + pts.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L') + 'Z';
  const aberto = pts => 'M' + pts.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L');
  const add = (d, svg) => itens.push({ d, svg, i: itens.length });
  const prof = (x, y, z) => x + y + z * 0.02;

  const api = {
    P, s,
    /* do ponto na tela (unidades do viewBox) para o chão z = 0 */
    chao(sx, sy) {
      const a = (sx - ox) / (COS30 * s), b = (sy - oy) / (0.5 * s);
      return [(a + b) / 2, (b - a) / 2];
    },
    add,
    poli(pts3, cls, d = 0) { add(d, `<path class="${cls}" d="${fechado(pts3.map(q => P(...q)))}"/>`); },
    linha(pts3, cls, d = 0) { add(d, `<path class="${cls}" d="${aberto(pts3.map(q => P(...q)))}"/>`); },
    ponto(x, y, z, raio, cls, d) {
      const [a, b] = P(x, y, z);
      add(d ?? prof(x, y, z), `<circle class="${cls}" cx="${r1(a)}" cy="${r1(b)}" r="${raio}"/>`);
    },
    texto(x, y, z, txt, cls, d = 1e6, dx = 0, dy = 0) {
      const [a, b] = P(x, y, z);
      add(d, `<text class="${cls}" x="${r1(a + dx)}" y="${r1(b + dy)}">${txt}</text>`);
    },
    /* rótulo com linha de chamada: sobe a partir de um ponto 3D */
    rotulo(x, y, z, txt, alt = 34, lado = 1) {
      const [a, b] = P(x, y, z);
      const topo = b - alt;
      add(1e6, `<g class="rot"><path class="rot-linha" d="M${r1(a)} ${r1(b)}V${r1(topo)}h${lado * 10}"/>` +
        `<circle class="rot-pino" cx="${r1(a)}" cy="${r1(b)}" r="2"/>` +
        `<text x="${r1(a + lado * 14)}" y="${r1(topo + 4)}" text-anchor="${lado > 0 ? 'start' : 'end'}">${txt}</text></g>`);
    },
    caixa(x, y, z, w, p, h, cls = '', d) {
      h = Math.max(h, 0.001);
      const t = z + h;
      add(d ?? prof(x + w / 2, y + p / 2, z),
        `<path class="fd ${cls}" d="${fechado([P(x + w, y, z), P(x + w, y + p, z), P(x + w, y + p, t), P(x + w, y, t)])}"/>` +
        `<path class="ff ${cls}" d="${fechado([P(x, y + p, z), P(x + w, y + p, z), P(x + w, y + p, t), P(x, y + p, t)])}"/>` +
        `<path class="ft ${cls}" d="${fechado([P(x, y, t), P(x + w, y, t), P(x + w, y + p, t), P(x, y + p, t)])}"/>`);
    },
    /* polígono no plano xy extrudado de z até z + h */
    prisma(poly, z, h, cls = '', d = -1e5) {
      const t = z + h;
      let area = 0;
      poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; area += a[0] * b[1] - b[0] * a[1]; });
      const sentido = area > 0 ? 1 : -1;
      let lados = '';
      poly.forEach((a, i) => {
        const b = poly[(i + 1) % poly.length];
        const nx = (b[1] - a[1]) * sentido, ny = -(b[0] - a[0]) * sentido; // normal para fora
        if (nx + ny > 0.0001) {
          lados += `<path class="${nx > ny ? 'fd' : 'ff'} ${cls}" d="${fechado([P(a[0], a[1], z), P(b[0], b[1], z), P(b[0], b[1], t), P(a[0], a[1], t)])}"/>`;
        }
      });
      add(d, lados + `<path class="ft ${cls}" d="${fechado(poly.map(q => P(q[0], q[1], t)))}"/>`);
    },
    cilindro(cx, cy, z, r, h, cls = '', d, seg = 28) {
      h = Math.max(h, 0.001);
      const arco = (a0, a1, zz) => {
        const out = [];
        for (let i = 0; i <= seg; i++) { const a = a0 + (a1 - a0) * i / seg; out.push(P(cx + r * Math.cos(a), cy + r * Math.sin(a), zz)); }
        return out;
      };
      const frente = arco(3 * Math.PI / 4, -Math.PI / 4, z);
      const volta = arco(-Math.PI / 4, 3 * Math.PI / 4, z + h);
      add(d ?? prof(cx, cy, z),
        `<path class="fd ${cls}" d="${fechado(frente.concat(volta))}"/>` +
        `<path class="ft ${cls}" d="${fechado(arco(0, 2 * Math.PI, z + h))}"/>`);
    },
    /* meia esfera apoiada em z; o contorno é o arco da base + o círculo da esfera na tela */
    cupula(cx, cy, z, r, cls = '', d, seg = 28) {
      if (r < 0.02) return;
      const [mx, my] = P(cx, cy, z);
      const R = r * s * RAIO_ESFERA;
      const pts = [];
      for (let i = 0; i <= seg; i++) { const a = 3 * Math.PI / 4 - Math.PI * i / seg; pts.push(P(cx + r * Math.cos(a), cy + r * Math.sin(a), z)); }
      for (let i = 1; i < seg; i++) { const a = Math.PI * i / seg; pts.push([mx + R * Math.cos(a), my - R * Math.sin(a)]); }
      const lat = [];
      const rl = r * Math.cos(Math.PI / 4), zl = z + r * Math.sin(Math.PI / 4);
      for (let i = 0; i <= seg; i++) { const a = 3 * Math.PI / 4 - Math.PI * i / seg; lat.push(P(cx + rl * Math.cos(a), cy + rl * Math.sin(a), zl)); }
      add(d ?? prof(cx, cy, z), `<path class="ft ${cls}" d="${fechado(pts)}"/><path class="ln baixo" d="${aberto(lat)}"/>`);
    },
    cone(cx, cy, z, r, h, cls = '', d, seg = 20) {
      const pts = [];
      for (let i = 0; i <= seg; i++) { const a = 3 * Math.PI / 4 - Math.PI * i / seg; pts.push(P(cx + r * Math.cos(a), cy + r * Math.sin(a), z)); }
      pts.push(P(cx, cy, z + h));
      add(d ?? prof(cx, cy, z), `<path class="fd ${cls}" d="${fechado(pts)}"/>`);
    },
    svg() { return itens.sort((a, b) => (a.d - b.d) || (a.i - b.i)).map(i => i.svg).join(''); }
  };
  return api;
}

/* aproxima v do alvo sem oscilar; taxa em 1/s */
export const seguir = (v, alvo, dt, taxa = 6) => v + (alvo - v) * (1 - Math.exp(-dt * taxa));
export const suave = t => t * t * (3 - 2 * t);
export const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---------------- montagem e laço único ---------------- */
/* Decisão do estúdio: as animações rodam sempre, mesmo com "reduzir movimento" ligado no sistema. */
const reduzido = false;
const ativas = new Set();
let rodando = false, ultimo = 0;

function laco(agora) {
  const dt = Math.max(0, Math.min((agora - ultimo) / 1000, 0.05)); /* o carimbo do quadro pode vir antes de performance.now() */
  ultimo = agora;
  let alguma = false;
  for (const f of ativas) {
    if (!f.visivel) continue;
    /* figura dentro de um card de mundo fechado: invisível, então não calcula nem desenha */
    if (f.escondido()) { alguma = true; continue; }
    f.t += dt;
    const mexeu = f.fig.passo(f.estado, dt, f.ponteiro(), f.t, f);
    if (mexeu || f.sujo) { f.desenhar(); f.sujo = false; }
    if (mexeu || f.auto()) alguma = true;
  }
  if (alguma) requestAnimationFrame(laco); else rodando = false;
}
function acordar() {
  if (rodando || document.hidden) return;
  rodando = true; ultimo = performance.now();
  requestAnimationFrame(laco);
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', acordar);

/**
 * fig = { vb:[w,h], rotulo, estado(), passo(estado, dt, ponteiro, t, ctl) -> bool, desenhar(estado) -> svg,
 *         auto(t)?: ponteiro virtual quando ninguém está interagindo }
 */
export function montar(el, fig, { alvo = el } = {}) {
  const [w, h] = fig.vb;
  el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${fig.rotulo}"><g></g></svg>`;
  const svg = el.firstElementChild, g = svg.firstElementChild;
  const ctl = {
    fig, estado: fig.estado(), t: 0, visivel: false, sujo: true,
    real: null, interagiu: false,
    ponteiro() {
      if (this.real) return this.real;
      if (!reduzido && fig.auto && !this.interagiu) return fig.auto(this.t, this.estado);
      return null;
    },
    auto() { return !reduzido && !!fig.auto && !this.real && !this.interagiu; },
    desenhar() { g.innerHTML = fig.desenhar(this.estado, this); },
    cutucar() { this.sujo = true; acordar(); },
    escondido() { const m = el.closest('.mundo'); return !!m && !m.classList.contains('aberto') && !m.matches(':hover'); },
    el, svg
  };
  const local = e => {
    const r = svg.getBoundingClientRect();
    return { x: (e.clientX - r.left) * w / r.width, y: (e.clientY - r.top) * h / r.height, real: true };
  };
  alvo.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; ctl.real = local(e); ctl.cutucar(); });
  alvo.addEventListener('pointerdown', e => { ctl.real = local(e); ctl.interagiu = e.pointerType === 'touch' ? ctl.interagiu : true; ctl.cutucar(); });
  alvo.addEventListener('pointerleave', () => { ctl.real = null; ctl.cutucar(); });
  alvo.addEventListener('pointerup', e => { if (e.pointerType === 'touch') setTimeout(() => { ctl.real = null; ctl.cutucar(); }, 900); });
  ctl.desenhar();
  ativas.add(ctl);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(en => { ctl.visivel = en[0].isIntersecting; if (ctl.visivel) ctl.cutucar(); }, { rootMargin: '80px' }).observe(el);
  } else { ctl.visivel = true; acordar(); }
  return ctl;
}
export { reduzido };
