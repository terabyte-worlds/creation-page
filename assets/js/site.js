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
