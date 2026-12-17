/* Terabyte · comportamento comum: revelação, voltar ao topo, comparador antes/depois */
(function () {
  'use strict';

  /* revelação: uma entrada curta por bloco, só quando entra na tela */
  const blocos = document.querySelectorAll('.revela');
  document.querySelectorAll('.processo li').forEach((li, i) => li.style.setProperty('--i', i));
  const mostrar = el => el.classList.add('visto');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((en, obs) => {
      en.forEach(e => { if (e.isIntersecting) { mostrar(e.target); obs.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    blocos.forEach(b => io.observe(b));
    window.addEventListener('beforeprint', () => blocos.forEach(mostrar));
  } else blocos.forEach(mostrar);

  /* números que contam até o valor quando aparecem na tela */
  const contaveis = document.querySelectorAll('[data-contar]');
  /* Decisão do estúdio: as animações rodam sempre, mesmo com "reduzir movimento" ligado no sistema. */
  const parado = false;
  const virgula = document.documentElement.lang.startsWith('pt');
  const formatar = (el, v) => {
    const casas = +(el.dataset.casas || 0);
    let s = v.toFixed(casas);
    if (virgula) s = s.replace('.', ',');
    el.textContent = (el.dataset.prefixo || '') + s + (el.dataset.sufixo || '');
  };
  if (contaveis.length && !parado && 'IntersectionObserver' in window) {
    const io2 = new IntersectionObserver((en, obs) => {
      en.forEach(e => {
        if (!e.isIntersecting) return;
        obs.unobserve(e.target);
        const el = e.target, fim = parseFloat(el.dataset.contar), t0 = performance.now(), dur = 1400;
        const passo = agora => {
          const f = Math.min(1, (agora - t0) / dur), k = 1 - Math.pow(1 - f, 3);
          formatar(el, fim * k);
          if (f < 1) requestAnimationFrame(passo); else formatar(el, fim);
        };
        formatar(el, 0);
        requestAnimationFrame(passo);
      });
    }, { threshold: 0.6 });
    contaveis.forEach(el => io2.observe(el));
  }

  /* galáxia: o card de um mundo fica aberto enquanto o mouse está no planeta OU no card.
     Ao sair, espera um pouco antes de fechar: dá tempo de atravessar o espaço até o card.
     O mundo aberto sobe para cima dos outros, para nenhum planeta no caminho roubar o hover. */
  document.querySelectorAll('.campo .mundo:not(.futuro)').forEach(m => {
    const campo = m.closest('.campo');
    let timer = null;
    const abrir = () => {
      clearTimeout(timer);
      campo.querySelectorAll('.mundo.aberto').forEach(o => { if (o !== m) o.classList.remove('aberto'); });
      m.classList.add('aberto');
      campo.classList.add('com-aberto');
    };
    const fechar = (espera = 700) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        m.classList.remove('aberto');
        if (!campo.querySelector('.mundo.aberto')) campo.classList.remove('com-aberto');
      }, espera);
    };
    m.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') abrir(); });
    m.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') fechar(); });
    m.addEventListener('focusin', abrir);
    m.addEventListener('focusout', () => fechar(0));
    m.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(0); });
  });

  /* galáxia no celular e no toque: os cards saem de cima dos planetas e viram um trilho
     que se desliza com o dedo, embaixo da galáxia. O card em destaque acende o seu planeta;
     tocar num planeta traz o card dele para o centro. No computador nada disso aparece. */
  const MODO_TOQUE = matchMedia('(max-width: 1023px), (hover: none)');
  const campoMundos = document.querySelector('.campo');
  const planetas = campoMundos ? [...campoMundos.querySelectorAll('a.mundo')] : [];
  if (planetas.length) {
    const trilho = document.createElement('div');
    trilho.className = 'trilho-mundos';
    const pontos = document.createElement('div');
    pontos.className = 'pontos-mundos';
    const cards = planetas.map((m, i) => {
      const card = document.createElement('a');
      card.className = 'card-mundo';
      card.href = m.getAttribute('href');
      card.dataset.mundo = m.dataset.mundo;
      card.setAttribute('aria-label', m.getAttribute('aria-label'));
      /* o conteúdo é o mesmo do card do computador; as figuras (estação, Omni) são montadas
         depois por figuras.js e omni.js, que rodam depois deste arquivo */
      card.innerHTML = m.querySelector('.rotulo').innerHTML;
      trilho.appendChild(card);
      const p = document.createElement('button');
      p.type = 'button';
      p.setAttribute('aria-label', m.querySelector('.nome').textContent);
      p.addEventListener('click', () => irPara(i));
      pontos.appendChild(p);
      return card;
    });
    campoMundos.after(trilho);
    trilho.after(pontos);

    let atual = -1;
    const ativar = (i) => {
      if (i === atual) return;
      atual = i;
      cards.forEach((c, k) => c.classList.toggle('ativo', k === i));
      [...pontos.children].forEach((p, k) => p.setAttribute('aria-current', k === i ? 'true' : 'false'));
      if (MODO_TOQUE.matches) {
        campoMundos.dataset.foco = cards[i].dataset.mundo;
        campoMundos.dispatchEvent(new CustomEvent('mundo-foco', { detail: cards[i].dataset.mundo }));
      }
    };
    const irPara = (i) => {
      const c = cards[i];
      trilho.scrollTo({ left: c.offsetLeft - (trilho.clientWidth - c.clientWidth) / 2, behavior: 'smooth' });
      ativar(i);
    };
    /* o card mais perto do centro do trilho é o ativo */
    let pend = false;
    const medir = () => {
      pend = false;
      const meio = trilho.scrollLeft + trilho.clientWidth / 2;
      let melhor = 0, menor = Infinity;
      cards.forEach((c, k) => { const d = Math.abs(c.offsetLeft + c.clientWidth / 2 - meio); if (d < menor) { menor = d; melhor = k; } });
      ativar(melhor);
    };
    trilho.addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(medir); } }, { passive: true });
    /* tocar num planeta mostra o card dele, em vez de abrir a página direto */
    planetas.forEach((m, i) => m.addEventListener('click', e => {
      if (!MODO_TOQUE.matches) return;
      e.preventDefault();
      irPara(i);
      const r = trilho.getBoundingClientRect();
      if (r.bottom > innerHeight || r.top < 0) trilho.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }));
    const aoMudarModo = () => {
      if (MODO_TOQUE.matches) { atual = -1; medir(); }
      else { delete campoMundos.dataset.foco; campoMundos.dispatchEvent(new CustomEvent('mundo-foco', { detail: null })); }
    };
    MODO_TOQUE.addEventListener ? MODO_TOQUE.addEventListener('change', aoMudarModo) : MODO_TOQUE.addListener(aoMudarModo);
    ativar(0);
  }

  /* menu de idiomas: <details> abre e fecha sozinho (toque, clique, teclado);
     aqui ele também fecha com clique fora, com Esc e ao rolar a página */
  const idiomas = document.querySelectorAll('details.idioma');
  const fecharIdiomas = (exceto) => idiomas.forEach(d => { if (d !== exceto) d.open = false; });
  idiomas.forEach(d => {
    d.addEventListener('keydown', e => {
      if (e.key === 'Escape' && d.open) { d.open = false; d.querySelector('summary').focus(); }
    });
    d.addEventListener('toggle', () => { if (d.open) fecharIdiomas(d); });
  });
  document.addEventListener('pointerdown', e => {
    if (!e.target.closest || !e.target.closest('details.idioma')) fecharIdiomas();
  });
  document.addEventListener('focusin', e => { if (!e.target.closest('details.idioma')) fecharIdiomas(); });
  addEventListener('scroll', () => fecharIdiomas(), { passive: true });

  /* voltar ao topo */
  const topo = document.getElementById('voltar-topo');
  if (topo) {
    let pend = false;
    const ver = () => { pend = false; topo.classList.toggle('ativo', scrollY > innerHeight * 0.8); };
    addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(ver); } }, { passive: true });
    ver();
  }

  /* comparador: o range controla o corte da imagem de cima */
  document.querySelectorAll('.comparar').forEach(c => {
    const r = c.querySelector('input');
    const pos = () => c.style.setProperty('--pos', r.value + '%');
    r.addEventListener('input', pos);
    pos();
  });
})();
