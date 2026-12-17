/* Terabyte · Codename Omni
   Um núcleo de pontos cercado por órbitas inclinadas, cada uma carregando mundos.
   De vez em quando um mundo se liga ao núcleo. O ponteiro inclina o sistema inteiro.
   Todo elemento com data-omni recebe um canvas. */
(function () {
  'use strict';
  /* Decisão do estúdio: as animações rodam sempre, mesmo com "reduzir movimento" ligado no sistema. */
  const reduzido = false;
  const FROST = '238,241,246', CIANO = '0,245,255';
  const GOLDEN = Math.PI * (3 - Math.sqrt(5));

  function semente(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function montar(el) {
    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    el.appendChild(cv);
    const ctx = cv.getContext('2d');
    const rnd = semente(20270101);
    const denso = el.dataset.omni !== 'leve';

    /* núcleo: esfera de Fibonacci */
    const NUCLEO = [];
    const nN = denso ? 700 : 380;
    for (let i = 0; i < nN; i++) {
      const y = 1 - (i / (nN - 1)) * 2, r = Math.sqrt(1 - y * y), a = GOLDEN * i;
      NUCLEO.push([Math.cos(a) * r * 0.62, y * 0.62, Math.sin(a) * r * 0.62]);
    }
    /* órbitas inclinadas com mundos */
    const ORBITAS = [];
    const nO = denso ? 9 : 6;
    for (let k = 0; k < nO; k++) {
      const raio = 1.05 + k * 0.27 + rnd() * 0.08;
      const tx = (rnd() - 0.5) * 1.6, tz = (rnd() - 0.5) * 1.6;
      const vel = (0.06 + rnd() * 0.08) * (rnd() < 0.5 ? -1 : 1) / Math.sqrt(raio);
      const mundos = [];
      const qtd = Math.round((denso ? 26 : 14) * raio);
      for (let i = 0; i < qtd; i++) mundos.push({ a: rnd() * Math.PI * 2, t: 0.5 + rnd() * 1.6, ciano: rnd() < 0.07, grande: rnd() < 0.05 });
      ORBITAS.push({ raio, tx, tz, vel, mundos, cx: Math.cos(tx), sx: Math.sin(tx), cz: Math.cos(tz), sz: Math.sin(tz) });
    }
    const LIGACOES = Array.from({ length: denso ? 6 : 3 }, () => ({ o: 0, m: 0, ini: -99 }));

    let W = 0, H = 0, dpr = 1, escala = 1, t = 0, ult = 0, vis = false, rodando = false;
    const alvo = { x: 0, y: 0 }, inc = { x: 0, y: 0 };

    function medir() {
      const r = el.getBoundingClientRect();
      W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      escala = Math.min(W, H) * 0.24;
    }

    function girar(p, ry, rx) {
      let x = p[0] * Math.cos(ry) + p[2] * Math.sin(ry), z = -p[0] * Math.sin(ry) + p[2] * Math.cos(ry), y = p[1];
      const y2 = y * Math.cos(rx) - z * Math.sin(rx), z2 = y * Math.sin(rx) + z * Math.cos(rx);
      return [x, y2, z2];
    }
    function proj(p) {
      const f = 4 / (4 - p[2]);
      return [W / 2 + p[0] * escala * f, H / 2 + p[1] * escala * f, f, (p[2] + 2) / 4];
    }
    function noOrbita(o, a) {
      let x = Math.cos(a) * o.raio, y = 0, z = Math.sin(a) * o.raio;
      const y1 = y * o.cx - z * o.sx, z1 = y * o.sx + z * o.cx;
      const x2 = x * o.cz - y1 * o.sz, y2 = x * o.sz + y1 * o.cz;
      return [x2, y2, z1];
    }

    function desenhar() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      inc.x += (alvo.x - inc.x) * 0.05; inc.y += (alvo.y - inc.y) * 0.05;
      const ry = t * 0.08 + inc.x * 0.9, rx = -0.35 + inc.y * 0.6;

      /* brilho do núcleo */
      const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, escala * 1.4);
      g.addColorStop(0, 'rgba(0,153,204,0.16)'); g.addColorStop(1, 'rgba(0,153,204,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

      /* órbitas (linhas finas) */
      ctx.lineWidth = 1;
      for (const o of ORBITAS) {
        ctx.beginPath();
        for (let i = 0; i <= 96; i++) {
          const q = proj(girar(noOrbita(o, i / 96 * Math.PI * 2), ry, rx));
          i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
        }
        ctx.strokeStyle = `rgba(${FROST},0.06)`; ctx.stroke();
      }

      /* núcleo */
      for (const p of NUCLEO) {
        const q = proj(girar(p, ry * 1.6, rx));
        ctx.fillStyle = `rgba(${FROST},${(0.12 + 0.75 * Math.pow(q[3], 1.5)).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(q[0], q[1], 0.5 + q[3] * 1.1, 0, 6.283); ctx.fill();
      }

      /* ligações núcleo ↔ mundo */
      const centro = proj(girar([0, 0, 0], ry, rx));
      for (const L of LIGACOES) {
        const idade = t - L.ini;
        if (idade > 3.2) { L.o = Math.floor(Math.random() * ORBITAS.length); L.m = Math.floor(Math.random() * ORBITAS[L.o].mundos.length); L.ini = t + Math.random() * 2; continue; }
        if (idade < 0) continue;
        const o = ORBITAS[L.o], m = o.mundos[L.m];
        const q = proj(girar(noOrbita(o, m.a + t * o.vel), ry, rx));
        const a = Math.sin(Math.min(1, idade / 3.2) * Math.PI) * 0.5;
        ctx.strokeStyle = `rgba(${CIANO},${a.toFixed(3)})`;
        ctx.beginPath(); ctx.moveTo(centro[0], centro[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
      }

      /* mundos nas órbitas */
      for (const o of ORBITAS) for (const m of o.mundos) {
        const q = proj(girar(noOrbita(o, m.a + t * o.vel), ry, rx));
        const alfa = 0.15 + 0.8 * q[3];
        const r = (m.grande ? 2.6 : 0.9 + m.t * 0.6) * q[2];
        ctx.fillStyle = `rgba(${m.ciano ? CIANO : FROST},${alfa.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 6.283); ctx.fill();
        if (m.grande) { ctx.strokeStyle = `rgba(${FROST},${(alfa * 0.5).toFixed(3)})`; ctx.beginPath(); ctx.arc(q[0], q[1], r * 2.4, 0, 6.283); ctx.stroke(); }
      }
    }

    /* dentro de um card de mundo fechado, a figura não aparece: não precisa desenhar */
    const mundo = el.closest('.mundo');
    const escondido = () => mundo && !mundo.classList.contains('aberto') && !mundo.matches(':hover');
    function laco(agora) {
      if (!vis) { rodando = false; return; }
      t += Math.max(0, Math.min((agora - ult) / 1000, 0.05)); ult = agora;
      if (!escondido()) desenhar();
      requestAnimationFrame(laco);
    }
    function iniciar() { if (rodando || reduzido || !vis) return; rodando = true; ult = performance.now(); requestAnimationFrame(laco); }

    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      alvo.x = (e.clientX - r.left) / r.width - 0.5; alvo.y = (e.clientY - r.top) / r.height - 0.5;
    });
    el.addEventListener('pointerleave', () => { alvo.x = 0; alvo.y = 0; });
    new ResizeObserver(() => { medir(); desenhar(); }).observe(el);
    new IntersectionObserver(en => { vis = en[0].isIntersecting; if (vis) iniciar(); }).observe(el);
    medir(); t = 6; desenhar();
  }

  document.querySelectorAll('[data-omni]').forEach(montar);
})();
