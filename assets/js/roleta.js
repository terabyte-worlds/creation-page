/* Terabyte · roleta de mundos (fim das páginas de projeto)
   Só os nomes. O nome em destaque fica no centro, em ciano; os outros ficam atrás,
   acima e abaixo, em branco e desfocados. Roda do mouse com o cursor em cima, setas
   do teclado, arrastar no toque ou clique num nome de trás giram a roleta; clicar no
   nome em destaque abre o mundo. Nas pontas, a página volta a rolar normalmente.
   Uso: <div data-roleta data-link-base="../" data-atual="gungame"></div> */
(function () {
  'use strict';
  const ROTULO = {
    pt: 'Mundos. Role ou use as setas para girar.',
    en: 'Worlds. Scroll or use the arrow keys to turn.',
    it: 'Mondi. Scorri o usa le frecce per girare.'
  }[document.documentElement.lang.slice(0, 2)] || 'Worlds. Scroll or use the arrow keys to turn.';
  /* Decisão do estúdio: as animações rodam sempre, mesmo com "reduzir movimento" ligado no sistema. */
  const reduzido = false;

  const MUNDOS = [
    { id: 'spacebase', nome: 'Build a Spacebase', link: 'build-a-spacebase/' },
    { id: 'spacegarden', nome: 'Space Garden', link: 'space-garden/' },
    { id: 'gungame', nome: 'Multiverse Gun Game', link: 'multiverse-gun-game/' },
    { id: 'omni', nome: 'Codename Omni', link: 'codename-omni/' }
  ];

  function montar(raiz) {
    const base = raiz.dataset.linkBase || '';
    const atual = raiz.dataset.atual;
    /* só os outros mundos: o da página não entra na roleta */
    const LISTA = MUNDOS.filter(m => m.id !== atual);
    const n = LISTA.length;
    /* encostada no canto direito, os nomes se alinham pela direita */
    const dx = raiz.closest('.outro-mundo') ? '-100%' : '-50%';
    raiz.classList.add('roleta');
    raiz.tabIndex = 0;
    raiz.setAttribute('aria-label', ROTULO);
    raiz.innerHTML = '<div class="roleta-cena"></div>';
    const cena = raiz.firstChild;

    const itens = LISTA.map((m, i) => {
      const el = document.createElement('a');
      el.className = 'roleta-nome';
      el.textContent = m.nome;
      el.href = base + m.link;
      cena.appendChild(el);
      return { el, i };
    });

    let alvo = 0, pos = 0, rodando = false, ultimoPasso = 0, acumulado = 0;
    function irPara(i) {
      alvo = Math.max(0, Math.min(n - 1, i));
      itens.forEach(it => { it.el.tabIndex = it.i === alvo ? 0 : -1; });
      if (!rodando) { rodando = true; requestAnimationFrame(quadro); }
    }
    function aplicar() {
      for (const it of itens) {
        const d = it.i - pos, a = Math.abs(d);
        it.el.style.transform = `translate(${dx}, -50%) translateY(${d * 1.15}em) rotateX(${-d * 24}deg) scale(${1 - Math.min(a, 3) * 0.16})`;
        it.el.style.opacity = Math.max(0, 1 - a * 0.38).toFixed(3);
        it.el.style.filter = a < 0.05 ? 'none' : `blur(${(a * 3).toFixed(2)}px)`;
        it.el.classList.toggle('ativo', a < 0.5);
      }
    }
    function quadro() {
      pos += (alvo - pos) * (reduzido ? 1 : 0.14);
      if (Math.abs(alvo - pos) < 0.001) { pos = alvo; rodando = false; }
      aplicar();
      if (rodando) requestAnimationFrame(quadro);
    }

    raiz.addEventListener('wheel', e => {
      const dir = Math.sign(e.deltaY);
      if ((dir > 0 && alvo >= n - 1) || (dir < 0 && alvo <= 0)) return;
      e.preventDefault();
      acumulado += e.deltaY;
      const agora = performance.now();
      if (Math.abs(acumulado) > 40 && agora - ultimoPasso > 320) { irPara(alvo + dir); ultimoPasso = agora; acumulado = 0; }
    }, { passive: false });
    let inicioY = null, inicioAlvo = 0;
    raiz.addEventListener('pointerdown', e => { inicioY = e.clientY; inicioAlvo = alvo; });
    addEventListener('pointerup', () => { inicioY = null; });
    raiz.addEventListener('pointermove', e => {
      if (inicioY === null || e.pointerType === 'mouse') return;
      const passos = Math.round((inicioY - e.clientY) / 60);
      if (inicioAlvo + passos !== alvo) irPara(inicioAlvo + passos);
    });
    raiz.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); irPara(alvo + 1); }
      if (e.key === 'ArrowUp') { e.preventDefault(); irPara(alvo - 1); }
    });
    itens.forEach(it => it.el.addEventListener('click', e => { if (it.i !== alvo) { e.preventDefault(); irPara(it.i); } }));

    /* começa no meio da lista: dá para girar para os dois lados */
    const inicial = Math.floor((n - 1) / 2);
    pos = inicial; irPara(inicial); aplicar();
  }
  document.querySelectorAll('[data-roleta]').forEach(montar);
})();
