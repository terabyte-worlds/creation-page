/* Terabyte · mapa de possibilidades
   Formatos (o que construir) à esquerda, oportunidades (para quê) à direita, ligados por
   curvas. Os nós flutuam devagar, o ponteiro atrai os mais próximos, e escolher um nó
   acende as ligações dele e conta a história no cartão. Os dados vêm da lista [data-mapa]
   no HTML, que também é a versão acessível. */
(function () {
  'use strict';
  /* Decisão do estúdio: as animações rodam sempre, mesmo com "reduzir movimento" ligado no sistema. */
  const reduzido = false;
  const FROST = '238,241,246', CIANO = '0,245,255';

  function montar(raiz) {
    const palco = raiz.querySelector('[data-mapa-palco]');
    const lista = [...raiz.querySelectorAll('[data-no]')];
    const cartao = raiz.querySelector('[data-mapa-cartao]');
    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    palco.appendChild(cv);
    const ctx = cv.getContext('2d');

    const nos = lista.map((li, i) => ({
      id: li.dataset.no, tipo: li.dataset.tipo, el: li,
      titulo: li.querySelector('b').textContent, liga: (li.dataset.liga || '').split(/\s+/).filter(Boolean),
      fase: i * 1.7, x: 0, y: 0, bx: 0, by: 0, foco: 0
    }));
    const porId = Object.fromEntries(nos.map(n => [n.id, n]));
    nos.forEach(n => n.liga.forEach(id => { const o = porId[id]; if (o && !o.liga.includes(n.id)) o.liga.push(n.id); }));
    const forms = nos.filter(n => n.tipo === 'formato'), ops = nos.filter(n => n.tipo !== 'formato');
    const arestas = [];
    forms.forEach(n => n.liga.forEach(id => { if (porId[id]) arestas.push([n, porId[id]]); }));

    let W = 0, H = 0, dpr = 1, t = 0, ult = 0, vis = false, rodando = false, sel = null, interagiu = false, autoT = 0, fonte = 13, estreito = false;
    const ptr = { x: -1e4, y: -1e4, dentro: false, foco: null };

    function medir() {
      const r = palco.getBoundingClientRect();
      W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      estreito = W < 640;
      fonte = estreito ? 10.5 : 13;
      ctx.font = `500 ${fonte}px Inter, system-ui, sans-serif`;
      const larg = l => Math.max(...l.map(n => ctx.measureText(n.titulo).width));
      /* em tela estreita os nós vão para as bordas e os rótulos apontam para dentro */
      const xF = estreito ? 14 : Math.min(larg(forms) + 26, W * 0.42);
      const xO = estreito ? W - 14 : Math.max(W - larg(ops) - 26, W * 0.58);
      const curva = (estreito ? 0 : 0.07) * W;
      forms.forEach((n, i) => { const f = i / (forms.length - 1); n.bx = xF + Math.sin(f * Math.PI) * curva; n.by = H * (0.07 + 0.86 * f); });
      ops.forEach((n, i) => { const f = i / (ops.length - 1); n.bx = xO - Math.sin(f * Math.PI) * curva; n.by = H * (0.12 + 0.76 * f); });
    }

    function escolher(n, porUsuario) {
      if (porUsuario) interagiu = true;
      if (!n || sel === n) return;
      sel = n;
      lista.forEach(li => li.setAttribute('aria-pressed', li === n.el ? 'true' : 'false'));
      const ligados = n.liga.map(id => porId[id].titulo);
      cartao.innerHTML = `<span class="mapa-tipo">${n.el.dataset.rotuloTipo}</span><h3>${n.titulo}</h3><p>${n.el.querySelector('span').textContent}</p>` +
        `<p class="mapa-liga"><span>${raiz.dataset.rotuloLiga}</span> ${ligados.join(', ')}</p>`;
      if (!rodando) desenhar();
    }
    lista.forEach(li => {
      const n = nos.find(x => x.el === li);
      li.addEventListener('click', () => escolher(n, true));
      li.addEventListener('focus', () => escolher(n, true));
    });

    const bez = (a, b, c, d, f) => { const u = 1 - f; return u * u * u * a + 3 * u * u * f * b + 3 * u * f * f * c + f * f * f * d; };

    function desenhar() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      for (const n of nos) {
        const dx = reduzido ? 0 : Math.sin(t * 0.35 + n.fase) * 4, dy = reduzido ? 0 : Math.cos(t * 0.29 + n.fase) * 5;
        let x = n.bx + dx, y = n.by + dy;
        if (ptr.dentro) { const ex = ptr.x - x, ey = ptr.y - y, d = Math.hypot(ex, ey); if (d < 140) { const f = (1 - d / 140) * 0.18; x += ex * f; y += ey * f; } }
        n.x += (x - n.x) * 0.12; n.y += (y - n.y) * 0.12;
        n.foco += (((sel && (sel === n || sel.liga.includes(n.id))) ? 1 : 0) - n.foco) * 0.12;
      }

      /* ligações em S */
      for (const [a, b] of arestas) {
        const acesa = sel && (sel === a || sel === b);
        const mx = (a.x + b.x) / 2;
        ctx.strokeStyle = acesa ? `rgba(${CIANO},0.55)` : `rgba(${FROST},${sel ? 0.05 : 0.1})`;
        ctx.lineWidth = acesa ? 1.3 : 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.bezierCurveTo(mx, a.y, mx, b.y, b.x, b.y); ctx.stroke();
        if (acesa && !reduzido) {
          const de = sel === a ? a : b, para = sel === a ? b : a, m2 = (de.x + para.x) / 2;
          for (let k = 0; k < 2; k++) {
            const f = ((t * 0.45) + k * 0.5) % 1;
            ctx.fillStyle = `rgba(${CIANO},0.95)`;
            ctx.beginPath(); ctx.arc(bez(de.x, m2, m2, para.x, f), bez(de.y, de.y, para.y, para.y, f), 2.2, 0, 6.283); ctx.fill();
          }
        }
      }

      /* nós e rótulos */
      ctx.font = `500 ${fonte}px Inter, system-ui, sans-serif`;
      ctx.textBaseline = 'middle';
      for (const n of nos) {
        const ativo = sel === n, f = n.foco, apagado = sel && f < 0.5;
        const alfa = apagado ? 0.3 : 0.55 + 0.45 * f;
        if (n.tipo === 'formato') {
          ctx.fillStyle = ativo ? `rgba(${CIANO},1)` : `rgba(${FROST},${alfa})`;
          ctx.beginPath(); ctx.arc(n.x, n.y, 4.5 + f * 1.5, 0, 6.283); ctx.fill();
          ctx.strokeStyle = `rgba(${ativo ? CIANO : FROST},${ativo ? 0.6 : 0.16})`;
          ctx.beginPath(); ctx.arc(n.x, n.y, 11 + (ativo && !reduzido ? Math.sin(t * 3) * 2 : 0), 0, 6.283); ctx.stroke();
        } else {
          ctx.save(); ctx.translate(n.x, n.y); ctx.rotate(Math.PI / 4);
          ctx.strokeStyle = ativo ? `rgba(${CIANO},1)` : `rgba(${FROST},${alfa})`; ctx.lineWidth = 1.2;
          ctx.strokeRect(-4.5, -4.5, 9, 9);
          if (f > 0.5) { ctx.fillStyle = `rgba(${CIANO},${0.25 * f})`; ctx.fillRect(-4.5, -4.5, 9, 9); }
          ctx.restore();
        }
        const esquerda = (n.tipo === 'formato') !== estreito;
        ctx.textAlign = esquerda ? 'right' : 'left';
        ctx.fillStyle = `rgba(${FROST},${apagado ? 0.35 : 0.62 + 0.38 * f})`;
        ctx.fillText(n.titulo, n.x + (esquerda ? -14 : 14), n.y);
        if (ptr.foco === n && !ativo) { ctx.strokeStyle = `rgba(${FROST},0.5)`; ctx.beginPath(); ctx.arc(n.x, n.y, 16, 0, 6.283); ctx.stroke(); }
      }
    }

    function laco(agora) {
      if (!vis) { rodando = false; return; }
      const dt = Math.max(0, Math.min((agora - ult) / 1000, 0.05)); ult = agora; t += dt;
      if (!interagiu) {
        autoT += dt;
        if (autoT > 4) { autoT = 0; escolher(forms[(forms.indexOf(sel) + 1) % forms.length], false); }
      }
      desenhar();
      requestAnimationFrame(laco);
    }
    function iniciar() { if (rodando || !vis) return; rodando = true; ult = performance.now(); requestAnimationFrame(laco); }

    /* o ponteiro escolhe pelo nó ou pelo rótulo: a área de cada um vai do ponto até o fim do texto */
    function achar(x, y) {
      let melhor = null, menor = 1e9;
      for (const n of nos) {
        const w = ctx.measureText(n.titulo).width + 26, esq = (n.tipo === 'formato') !== estreito;
        const x0 = esq ? n.x - w : n.x - 14, x1 = esq ? n.x + 14 : n.x + w;
        if (x >= x0 && x <= x1 && Math.abs(y - n.y) < 15) { const d = Math.abs(y - n.y); if (d < menor) { menor = d; melhor = n; } }
      }
      return melhor;
    }
    palco.addEventListener('pointermove', e => {
      const r = palco.getBoundingClientRect();
      ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.dentro = true;
      ptr.foco = achar(ptr.x, ptr.y);
      palco.style.cursor = ptr.foco ? 'pointer' : '';
      if (ptr.foco && e.pointerType === 'mouse') escolher(ptr.foco, true);
      if (!rodando) desenhar();
    });
    palco.addEventListener('pointerdown', e => {
      const r = palco.getBoundingClientRect();
      const n = achar(e.clientX - r.left, e.clientY - r.top);
      if (n) escolher(n, true);
    });
    palco.addEventListener('pointerleave', () => { ptr.dentro = false; ptr.foco = null; });

    new ResizeObserver(() => { medir(); nos.forEach(n => { n.x = n.bx; n.y = n.by; }); desenhar(); }).observe(palco);
    new IntersectionObserver(en => { vis = en[0].isIntersecting; if (vis && !reduzido) iniciar(); }).observe(palco);
    medir(); nos.forEach(n => { n.x = n.bx; n.y = n.by; });
    escolher(forms[0], false);
    desenhar();
  }
  document.querySelectorAll('[data-mapa]').forEach(montar);
})();
