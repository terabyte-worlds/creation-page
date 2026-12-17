/* Terabyte · Formação (hero da home)
   Milhares de pontos começam como uma ideia solta e se organizam em mundos:
   um planeta, uma ilha, uma arena, uma estação. O ponteiro inclina o conjunto e
   afasta os pontos por onde passa; um clique avança para a próxima forma.
   Monta em todo elemento com data-formacao; a legenda vem de [data-forma-nome]. */
(function () {
  'use strict';
  /* Decisão do estúdio: as animações rodam sempre, mesmo com "reduzir movimento" ligado no sistema. */
  const reduzido = false;
  /* A legenda conta uma história, uma frase por forma: ideia, planeta, ilha, arena, estação. */
  const LINGUA = document.documentElement.lang.slice(0, 2);
  const HISTORIA = {
    pt: ['Uma nova ideia…', '…pode virar um mundo.', 'Nesse mundo podemos ter cidades…', '…ou diferentes arenas…', '…até mesmo uma base espacial.'],
    en: ['A new idea…', '…can become a world.', 'In that world we can have cities…', '…or different arenas…', '…even a space base.'],
    it: ['Una nuova idea…', '…può diventare un mondo.', 'In questo mondo possiamo avere città…', '…o arene diverse…', '…perfino una base spaziale.']
  };
  const NOMES = HISTORIA[LINGUA] || HISTORIA.en;
  const GOLDEN = Math.PI * (3 - Math.sqrt(5));
  const FROST = [238, 241, 246], CIANO = [0, 245, 255];

  function semente(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const rnd = semente(424242);
  const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  /* ---------- formas (x, y para cima, z) ---------- */
  function esfera(n, r, cx = 0, cy = 0, cz = 0, meia = false) {
    const p = [];
    for (let i = 0; i < n; i++) {
      let y = 1 - (i / (n - 1)) * 2; const rr = Math.sqrt(1 - y * y), a = GOLDEN * i;
      if (meia) y = Math.abs(y);
      p.push([cx + Math.cos(a) * rr * r, cy + y * r, cz + Math.sin(a) * rr * r]);
    }
    return p;
  }
  function caixaArestas(x, z, w, d, y0, h, passo = 0.05) {
    const p = [], cantos = [[x, z], [x + w, z], [x + w, z + d], [x, z + d]];
    for (const [cx, cz] of cantos) for (let y = y0; y <= y0 + h; y += passo) p.push([cx, y, cz]);
    for (let k = 0; k < 4; k++) { const [ax, az] = cantos[k], [bx, bz] = cantos[(k + 1) % 4]; for (let f = 0; f <= 1; f += 0.12) p.push([ax + (bx - ax) * f, y0 + h, az + (bz - az) * f]); }
    return p;
  }
  const FORMAS = [
    n => Array.from({ length: n }, () => {
      const c = rnd() < 0.3 ? 0.35 : 0.75; let x = gauss() * c, y = gauss() * c * 0.8, z = gauss() * c;
      /* pontos soltos demais iam para fora da figura: ficam dentro de um raio de 1,25 */
      const d = Math.hypot(x, y, z); if (d > 1.25) { const k = (1.1 + rnd() * 0.15) / d; x *= k; y *= k; z *= k; }
      return [x, y, z];
    }),
    n => {
      const nucleo = esfera(Math.round(n * 0.68), 0.82), anel = [];
      for (let i = nucleo.length; i < n; i++) { const a = rnd() * Math.PI * 2, r = 1.15 + rnd() * 0.32; anel.push([Math.cos(a) * r, (rnd() - 0.5) * 0.03, Math.sin(a) * r]); }
      return nucleo.concat(anel).map(([x, y, z]) => { const t = 0.42; return [x, y * Math.cos(t) - z * Math.sin(t), y * Math.sin(t) + z * Math.cos(t)]; });
    },
    n => {
      const p = [], ch = -0.35;
      for (let i = -1.1; i <= 1.1001; i += 0.1) for (let j = -1.1; j <= 1.1001; j += 0.1) { if (Math.abs(i) + Math.abs(j) > 1.85) continue; p.push([i, ch, j]); }
      for (let i = -1.1; i <= 1.1001; i += 0.1) for (const j of [-1.1, 1.1]) { p.push([i, ch - 0.12, j]); p.push([j, ch - 0.12, i]); }
      p.push(...caixaArestas(0.3, -0.8, 0.3, 0.3, ch, 1.1), ...caixaArestas(0.7, -0.6, 0.25, 0.25, ch, 0.75), ...caixaArestas(0.35, -0.35, 0.25, 0.25, ch, 0.45));
      p.push(...esfera(160, 0.32, -0.55, ch, 0.45, true));
      for (let y = ch; y <= ch + 1.3; y += 0.04) p.push([-0.1, y, -0.15]);
      [[0.6, 0.55], [0.85, 0.35], [0.75, 0.8]].forEach(([x, z]) => { for (let k = 0; k < 40; k++) { const f = k / 40, a = k * 2.4, r = 0.16 * (1 - f); p.push([x + Math.cos(a) * r, ch + f * 0.5, z + Math.sin(a) * r]); } });
      return p;
    },
    n => {
      const p = [], ch = -0.3;
      for (let k = 0; k < 7; k++) for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2, r = 1.05 + k * 0.02; p.push([Math.cos(a) * r, ch + k * 0.07, Math.sin(a) * r]); }
      for (let r = 0.2; r < 1.0; r += 0.16) for (let i = 0; i < Math.round(r * 60); i++) { const a = i / Math.round(r * 60) * Math.PI * 2; p.push([Math.cos(a) * r, ch, Math.sin(a) * r]); }
      for (const [x, z] of [[-0.35, -0.2], [0.35, 0.2]]) for (let y = ch; y < ch + 0.9; y += 0.03) for (let k = 0; k < 4; k++) p.push([x + (k % 2) * 0.08, y, z + (k >> 1) * 0.08]);
      return p;
    },
    n => {
      const p = [], ch = -0.25;
      p.push(...esfera(420, 0.48, 0, ch, 0, true));
      for (let i = 0; i < 80; i++) { const a = i / 80 * Math.PI * 2; p.push([Math.cos(a) * 0.62, ch, Math.sin(a) * 0.62]); }
      for (const [x, z] of [[-0.95, -0.95], [0.95, -0.95], [-0.95, 0.95], [0.95, 0.95]]) {
        p.push(...esfera(110, 0.22, x, ch, z, true));
        for (let f = 0.15; f < 0.85; f += 0.025) p.push([x * f, ch + 0.02, z * f]);
      }
      for (let y = ch + 0.48; y < ch + 1.05; y += 0.03) p.push([0, y, 0]);
      return p;
    }
  ];
  /* vistas de cima, as formas largas avançam para quem olha: encolhe e sobe um pouco para caberem */
  const ajustar = (forma, e, dy) => n => forma(n).map(([x, y, z]) => [x * e, y * e + dy, z * e]);
  FORMAS[1] = ajustar(FORMAS[1], 0.8, 0.02);
  FORMAS[2] = ajustar(FORMAS[2], 0.74, 0.12);
  FORMAS[3] = ajustar(FORMAS[3], 0.86, 0.08);
  FORMAS[4] = ajustar(FORMAS[4], 0.82, 0.08);

  function amostrar(pts, n) {
    const out = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const q = pts[Math.floor(i * pts.length / n) % pts.length], j = i >= pts.length ? 0.025 : 0;
      out[i * 3] = q[0] + (rnd() - 0.5) * j; out[i * 3 + 1] = q[1] + (rnd() - 0.5) * j; out[i * 3 + 2] = q[2] + (rnd() - 0.5) * j;
    }
    // embaralha para que cada ponto viaje para um lugar diferente na troca de forma
    for (let i = n - 1; i > 0; i--) { const k = Math.floor(rnd() * (i + 1)); for (let c = 0; c < 3; c++) { const t = out[i * 3 + c]; out[i * 3 + c] = out[k * 3 + c]; out[k * 3 + c] = t; } }
    return out;
  }

  function montar(el) {
    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    el.appendChild(cv);
    const ctx = cv.getContext('2d');
    const legenda = document.querySelector('[data-forma-nome]');
    const N = innerWidth < 700 ? 1100 : 1900;
    const alvos = FORMAS.map(f => amostrar(f(N), N));
    const pos = new Float32Array(alvos[0]), de = new Float32Array(alvos[0]);
    const atraso = Float32Array.from({ length: N }, () => rnd() * 0.4);
    const fase = Float32Array.from({ length: N }, () => rnd() * 6.283);
    const brilho = new Float32Array(N);

    let forma = reduzido ? 1 : 0, prox = forma, morf = 1, espera = 0, t = 0, ult = 0, vis = false, rodando = false;
    let W = 0, H = 0, dpr = 1, esc = 1, folga = 0;
    const alvo = { x: 0, y: 0 }, inc = { x: 0, y: 0 }, ptr = { x: -1e4, y: -1e4 };
    if (reduzido) pos.set(alvos[1]);

    /* a frase sai e a próxima entra junto com a nova forma */
    let trocaLegenda = 0;
    function nomear(direto) {
      if (!legenda) return;
      clearTimeout(trocaLegenda);
      if (direto) { legenda.textContent = NOMES[prox]; return; }
      legenda.classList.add('saindo');
      trocaLegenda = setTimeout(() => { legenda.textContent = NOMES[prox]; legenda.classList.remove('saindo'); }, 260);
    }
    function avancar() { de.set(pos); forma = prox; prox = (prox + 1) % FORMAS.length; morf = 0; espera = 0; nomear(); }
    nomear(true);

    function medir() {
      const r = el.getBoundingClientRect();
      W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
      esc = Math.min(W, H) * 0.34;
      /* O canvas passa da caixa com uma folga em volta: o brilho (raio esc*1,6) e as formas
         largas (arena, ilha) somem antes da borda, sem linha reta nem desenho cortado. */
      folga = Math.round(Math.min(W, H) * 0.2);
      const cw = W + folga * 2, ch = H + folga * 2;
      cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
      cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
      cv.style.left = cv.style.top = -folga + 'px';
    }

    function quadro(dt) {
      t += dt;
      /* Com "reduzir movimento" ligado nada se mexe sozinho (sem giro, troca automática ou
         balanço), mas a figura segue respondendo ao mouse e ao clique de quem a usa. */
      if (morf < 1) morf = Math.min(1, morf + dt / (reduzido ? 1.2 : 2.0));
      else if (!reduzido) { espera += dt; if (espera > 3.4) avancar(); }
      inc.x += (alvo.x - inc.x) * 0.06; inc.y += (alvo.y - inc.y) * 0.06;
      /* rx positivo = câmera acima do plano: o topo das formas vira para quem olha.
         O mouse só varia a inclinação entre ~0,3 e ~0,7 rad, então nunca se vê por baixo. */
      const ry = (reduzido ? 0.6 : t * 0.16) + inc.x * 0.8, rx = 0.5 + inc.y * 0.35;
      const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
      const destino = alvos[prox];

      ctx.setTransform(dpr, 0, 0, dpr, folga * dpr, folga * dpr);
      ctx.clearRect(-folga, -folga, W + folga * 2, H + folga * 2);
      const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, esc * 1.6);
      g.addColorStop(0, 'rgba(0,153,204,0.14)'); g.addColorStop(1, 'rgba(0,153,204,0)');
      ctx.fillStyle = g; ctx.fillRect(-folga, -folga, W + folga * 2, H + folga * 2);

      const R = Math.min(W, H) * 0.13;
      for (let i = 0; i < N; i++) {
        const i3 = i * 3;
        let k = (morf - atraso[i]) / 0.6; k = k < 0 ? 0 : k > 1 ? 1 : k; k = k * k * (3 - 2 * k);
        const balanco = reduzido ? 0 : 0.012 * Math.sin(t * 1.3 + fase[i]);
        const x = de[i3] + (destino[i3] - de[i3]) * k + balanco;
        const y = de[i3 + 1] + (destino[i3 + 1] - de[i3 + 1]) * k + balanco * 0.6;
        const z = de[i3 + 2] + (destino[i3 + 2] - de[i3 + 2]) * k;
        pos[i3] = x; pos[i3 + 1] = y; pos[i3 + 2] = z;
        const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
        const y2 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
        const f = 4 / (4 - z2);
        let px = W / 2 + x1 * esc * f, py = H / 2 - y2 * esc * f;
        const dx = px - ptr.x, dy = py - ptr.y, d = Math.sqrt(dx * dx + dy * dy);
        let alvoBrilho = 0;
        if (d < R) { const e = 1 - d / R, emp = e * e * 26; px += dx / (d || 1) * emp; py += dy / (d || 1) * emp; alvoBrilho = e; }
        brilho[i] += (alvoBrilho - brilho[i]) * 0.15;
        const prof = (z2 + 1.6) / 3.2, b = brilho[i];
        const r = Math.round(FROST[0] + (CIANO[0] - FROST[0]) * b), gg = Math.round(FROST[1] + (CIANO[1] - FROST[1]) * b), bb = Math.round(FROST[2] + (CIANO[2] - FROST[2]) * b);
        ctx.fillStyle = `rgba(${r},${gg},${bb},${(0.18 + 0.78 * prof * prof + b * 0.3).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(px, py, (0.55 + prof * 1.25) * f * (1 + b * 0.8), 0, 6.283); ctx.fill();
      }
    }

    let acordadoAte = 0;
    function laco(agora) {
      /* no modo reduzido o laço só roda enquanto há interação ou troca de forma em curso */
      if (!vis || (reduzido && morf >= 1 && agora > acordadoAte)) { rodando = false; return; }
      const dt = Math.max(0, Math.min((agora - ult) / 1000, 0.05)); ult = agora;
      quadro(dt);
      requestAnimationFrame(laco);
    }
    function iniciar() { if (rodando || !vis) return; if (reduzido && morf >= 1 && performance.now() > acordadoAte) return; rodando = true; ult = performance.now(); requestAnimationFrame(laco); }
    function acordar() { acordadoAte = performance.now() + 1200; iniciar(); }

    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
      alvo.x = ptr.x / r.width - 0.5; alvo.y = ptr.y / r.height - 0.5;
      acordar();
    });
    el.addEventListener('pointerleave', () => { ptr.x = ptr.y = -1e4; alvo.x = alvo.y = 0; acordar(); });
    el.addEventListener('click', () => { avancar(); acordar(); });
    new ResizeObserver(() => { medir(); quadro(0); }).observe(el);
    new IntersectionObserver(en => { vis = en[0].isIntersecting; if (vis) iniciar(); }).observe(el);
    medir(); quadro(0);
  }
  document.querySelectorAll('[data-formacao]').forEach(montar);
})();
