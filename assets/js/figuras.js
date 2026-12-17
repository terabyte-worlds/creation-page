/* Terabyte · figuras do site, desenhadas com o motor isométrico próprio (iso.js).
   Cada elemento com data-figura="nome" recebe a figura correspondente. */
import { cena, seguir, suave, limitar, montar, reduzido } from './iso.js';

const LINGUA = document.documentElement.lang.slice(0, 2);
const IT = {
  ilha: "Un'isola in costruzione: un'arena, delle torri, una base del giocatore, un palco sociale, alberi e un'antenna. Le strutture vicine al cursore finiscono di costruirsi.",
  rot: { arena: 'Arena competitiva', torres: 'Economia e progressione', antena: 'Gestione dal vivo', arvores: 'Arte originale', base: 'Base del giocatore', palco: 'Hub sociale ed eventi' },
  camadas: "Sei strati sovrapposti di un mondo, dallo spazio in basso fino alla gestione dal vivo in alto. Lo strato scelto si apre.",
  estacao: "Una stazione spaziale sulla superficie di un pianeta: un hub al centro, quattro basi dei giocatori distinte dal colore e una nave che viaggia verso un pianeta e tra le basi.",
  hub: 'Hub', planeta: 'Pianeta', base: n => 'Base ' + n,
  grade: 'Griglia di costruzione isometrica: pavimenti da 512 cm, pareti alte 384 cm e una sottogriglia da 64 cm in cui si incastrano i mobili.',
  glifo: 'Piccolo disegno isometrico',
  ciclo: 'Il ciclo principale di Build a Spacebase come un cerchio di sei passaggi.'
};
const T = LINGUA === 'it' ? IT : LINGUA === 'en' ? {
  ilha: 'An island under construction: an arena, towers, a player base, a social stage, trees and a broadcast mast. The structures near the pointer finish building.',
  rot: { arena: 'Competitive arena', torres: 'Economy and progression', antena: 'Live operations', arvores: 'Custom art', base: 'Player base', palco: 'Social hub and events' },
  camadas: 'Six stacked layers of a world, from space at the bottom to live operations at the top. The selected layer opens.',
  estacao: 'A space station on a planet surface: a central hub, four player bases told apart by color, and a ship travelling to a planet and between bases.',
  hub: 'Hub', planeta: 'Planet', base: n => 'Base ' + n,
  grade: 'Isometric build grid: floor tiles of 512 cm, walls 384 cm high and a 64 cm sub-grid where furniture snaps into place.',
  glifo: 'Small isometric drawing',
  ciclo: 'The core loop of Build a Spacebase as a circle of six steps.'
} : {
  ilha: 'Uma ilha em construção: arena, torres, base do jogador, palco social, árvores e uma antena. As estruturas perto do ponteiro terminam de ser construídas.',
  rot: { arena: 'Arena competitiva', torres: 'Economia e progresso', antena: 'Operação ao vivo', arvores: 'Arte própria', base: 'Base do jogador', palco: 'Hub social e eventos' },
  camadas: 'Seis camadas empilhadas de um mundo, do espaço embaixo até a operação ao vivo em cima. A camada escolhida se abre.',
  estacao: 'Uma estação espacial na superfície de um planeta: um hub no centro, quatro bases de jogadores diferenciadas por cor e uma nave viajando até um planeta e entre as bases.',
  hub: 'Hub', planeta: 'Planeta', base: n => 'Base ' + n,
  grade: 'Grade de construção isométrica: pisos de 512 cm, paredes de 384 cm de altura e uma subgrade de 64 cm onde os móveis se encaixam.',
  glifo: 'Pequeno desenho isométrico',
  ciclo: 'O ciclo principal do Build a Spacebase como um círculo de seis etapas.'
};

const perto = (a, b) => Math.abs(a - b) < 0.0005;

/* ======================================================================
   1 · ILHA EM CONSTRUÇÃO (hero)
   ====================================================================== */
function ilha() {
  const s = 28, ox = 320, oy = 104;
  const inv = cena(s, ox, oy);
  const EST = [
    { id: 'arena',   x: 3.4, y: 3.0, cx: 1.5, cy: 1.5, top: 1.9, repouso: 0.22 },
    { id: 'torres',  x: 8.0, y: 2.2, cx: 0.6, cy: 0.6, top: 3.3, repouso: 1 },
    { id: 'antena',  x: 6.4, y: 5.6, cx: 0,   cy: 0,   top: 3.8, repouso: 1 },
    { id: 'arvores', x: 9.8, y: 6.4, cx: 0.4, cy: 0.8, top: 1.6, repouso: 1 },
    { id: 'base',    x: 3.6, y: 8.6, cx: 0.6, cy: 0,   top: 1.4, repouso: 0.22 },
    { id: 'palco',   x: 7.2, y: 8.4, cx: 1.2, cy: 1.2, top: 2.0, repouso: 0.22 }
  ];
  const ILHA = [[2, 0], [10, 0], [12, 2], [12, 10], [10, 12], [2, 12], [0, 10], [0, 2]];

  function grade(c) {
    let d = '';
    const seg = (a, b) => { const p = c.P(...a), q = c.P(...b); d += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`; };
    for (let i = 1; i < 12; i++) {
      const y0 = Math.max(0, 2 - i, i - 10), y1 = Math.min(12, 10 + i, 22 - i);
      seg([i, y0, 0], [i, y1, 0]); seg([y0, i, 0], [y1, i, 0]);
    }
    c.add(-9e4, `<path class="ln grade" d="${d}"/>`);
  }

  const DESENHA = {
    arena(c, x, y, k, cl) {
      const h = 0.7 * k;
      c.caixa(x, y, 0, 3, 0.25, h, cl);
      c.caixa(x, y + 0.25, 0, 0.25, 2.5, h, cl);
      c.caixa(x + 2.75, y + 0.25, 0, 0.25, 2.5, h, cl);
      c.caixa(x, y + 2.75, 0, 3, 0.25, h, cl);
      c.caixa(x + 0.8, y + 0.8, 0, 0.4, 0.4, 1.9 * k, cl);
      c.caixa(x + 1.8, y + 1.8, 0, 0.4, 0.4, 1.9 * k, cl);
    },
    torres(c, x, y, k, cl) {
      c.caixa(x, y, 0, 1.1, 1.1, 3.3 * k, cl);
      c.caixa(x + 1.5, y + 0.2, 0, 1.0, 1.0, 2.2 * k, cl);
      c.caixa(x + 0.3, y + 1.6, 0, 1.0, 1.0, 1.3 * k, cl);
    },
    antena(c, x, y, k, cl, t) {
      c.caixa(x - 0.6, y - 0.6, 0, 1.2, 1.2, 0.3 * k, cl);
      c.caixa(x - 0.15, y - 0.15, 0.3 * k, 0.3, 0.3, 3.4 * k, cl);
      if (k > 0.96 && !reduzido) {
        const f = (t % 2) / 2, [a, b] = c.P(x, y, 3.8);
        c.add(1e5, `<circle class="pulso" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(4 + f * 26).toFixed(1)}" style="opacity:${(1 - f).toFixed(2)}"/>`);
      }
    },
    arvores(c, x, y, k, cl) {
      [[0, 0, 1], [0.9, 1.1, 0.8], [0.1, 2.0, 1.1], [1.4, -0.3, 0.7], [1.2, 2.4, 0.6]]
        .forEach(([dx, dy, e]) => c.cone(x + dx, y + dy, 0, 0.42 * e + 0.05, 1.6 * e * k, cl));
    },
    base(c, x, y, k, cl) {
      c.cilindro(x, y, 0, 1.0, 0.45 * k, cl);
      c.cupula(x, y, 0.45 * k, 0.85 * k, cl);
      c.caixa(x + 0.9, y - 0.15, 0.08, 1.0, 0.3, 0.3 * k, cl);
      c.cilindro(x + 2.3, y, 0, 0.5, 0.8 * k, cl);
      c.cupula(x + 2.3, y, 0.8 * k, 0.45 * k, cl);
    },
    palco(c, x, y, k, cl) {
      c.caixa(x, y, 0, 2.4, 1.4, 0.5 * k, cl);
      c.caixa(x, y, 0.5 * k, 2.4, 0.15, 1.3 * k, cl);
      c.caixa(x - 0.3, y + 1.6, 0, 0.12, 0.12, 2.0 * k, cl);
      c.caixa(x + 2.6, y + 1.6, 0, 0.12, 0.12, 2.0 * k, cl);
      if (k > 0.5) for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) c.ponto(x + 0.1 + i * 0.55, y + 2.1 + j * 0.6, 0, 1.6, 'gente');
    }
  };

  return {
    vb: [640, 480], rotulo: T.ilha,
    estado: () => ({ b: EST.map(e => e.repouso), foco: -1 }),
    auto: t => ({ x: 320 + Math.cos(t * 0.42) * 220, y: 272 + Math.sin(t * 0.42) * 100 }),
    passo(st, dt, p) {
      const chao = p ? inv.chao(p.x, p.y) : null;
      let foco = -1, menor = 2.8, mexeu = false;
      if (chao) EST.forEach((e, i) => { const d = Math.hypot(chao[0] - (e.x + e.cx), chao[1] - (e.y + e.cy)); if (d < menor) { menor = d; foco = i; } });
      EST.forEach((e, i) => {
        const nv = seguir(st.b[i], i === foco ? 1 : e.repouso, dt, 3.2);
        if (!perto(nv, st.b[i])) mexeu = true;
        st.b[i] = nv;
      });
      if (foco !== st.foco) { st.foco = foco; mexeu = true; }
      return mexeu || (!reduzido && st.b[2] > 0.96);
    },
    desenhar(st, ctl) {
      const c = cena(s, ox, oy);
      c.prisma(ILHA, -0.8, 0.8, 'chao', -1e5);
      grade(c);
      EST.forEach((e, i) => {
        const k = suave(limitar(st.b[i]));
        const pronto = st.b[i] > 0.96;
        if (!pronto) c.linha([[e.x - 0.3, e.y - 0.3, 0], [e.x + e.cx * 2 + 0.3, e.y - 0.3, 0], [e.x + e.cx * 2 + 0.3, e.y + e.cy * 2 + 0.3, 0], [e.x - 0.3, e.y + e.cy * 2 + 0.3, 0], [e.x - 0.3, e.y - 0.3, 0]], 'ln tr', -8e4);
        DESENHA[e.id](c, e.x, e.y, Math.max(k, 0.06), pronto ? (st.foco === i ? 'hi' : '') : 'rasc', ctl.t);
      });
      if (st.foco >= 0) {
        const e = EST[st.foco];
        c.rotulo(e.x + e.cx, e.y + e.cy, e.top * suave(limitar(st.b[st.foco])) + 0.2, T.rot[e.id], 40, e.x + e.cx > 6 ? 1 : -1);
      }
      return c.svg();
    }
  };
}

/* ======================================================================
   2 · ANATOMIA DE UM MUNDO (camadas empilhadas)
   ====================================================================== */
function camadas(el) {
  const s = 26, ox = 280, oy = 290, N = 6, PASSO = 1.05, ABRE = 3.2;
  const secao = el.closest('[data-camadas]') || document;
  const botoes = [...secao.querySelectorAll('[data-camada]')];
  const textos = [...secao.querySelectorAll('[data-camada-txt]')];
  let ctlRef = null;

  function escolher(i, porUsuario) {
    const st = ctlRef.estado;
    if (st.sel === i) return;
    st.sel = i;
    if (porUsuario) ctlRef.interagiu = true;
    botoes.forEach((b, j) => b.setAttribute('aria-pressed', j === i ? 'true' : 'false'));
    textos.forEach((t, j) => { t.hidden = j !== i; });
    ctlRef.cutucar();
  }
  /* modo rolagem: a seção fica fixa e as camadas avançam com o scroll (só em telas largas) */
  const trilho = secao.querySelector('.camadas-trilho');
  const largo = matchMedia('(min-width: 1024px)');
  const modoRolagem = () => !!trilho && largo.matches;
  function posicaoDe(i) {
    const r = trilho.getBoundingClientRect(), topo = r.top + scrollY, curso = r.height - innerHeight;
    return topo + curso * (i + 0.5) / N;
  }
  if (trilho) {
    let pend = false;
    const ler = () => {
      pend = false;
      if (!modoRolagem() || !ctlRef) return;
      const r = trilho.getBoundingClientRect(), curso = r.height - innerHeight;
      const p = limitar(-r.top / curso);
      secao.style.setProperty('--progresso', p.toFixed(3));
      ctlRef.interagiu = true;
      escolher(Math.min(N - 1, Math.floor(p * N)), false);
    };
    addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(ler); } }, { passive: true });
    addEventListener('resize', ler);
    setTimeout(ler, 50);
  }
  botoes.forEach((b, i) => {
    b.addEventListener('click', () => {
      if (modoRolagem()) scrollTo({ top: posicaoDe(i), behavior: reduzido ? 'auto' : 'smooth' });
      else escolher(i, true);
    });
    b.addEventListener('mouseenter', () => { if (!modoRolagem()) escolher(i, true); });
    b.addEventListener('focus', () => { if (!modoRolagem()) escolher(i, true); });
  });

  const zDe = (st, i) => i * PASSO + st.lift[i];
  /* ---------- pequenos objetos para as camadas ----------
     Nada em detalhe fino: só o suficiente para cada coisa ser reconhecível de longe. */
  const prf = (x, y, z) => x + y + z * 0.02;
  const fmt = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
  const aceso = (i, j, sm) => (i * 5 + j * 3 + sm) % 4 === 0 || (i + 2 * j + sm) % 5 === 0;

  /* janelas nas duas fachadas visíveis de uma caixa: algumas acesas, outras apagadas */
  function janelas(c, x, y, z, w, p, h, cols, rows, sel, sm, d) {
    const cl = sel ? 'janela' : 'janela baixo';
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const v0 = z + h * (j + 0.3) / rows, v1 = z + h * (j + 0.72) / rows;
      const u0 = x + w * (i + 0.25) / cols, u1 = x + w * (i + 0.75) / cols;
      c.poli([[u0, y + p, v0], [u1, y + p, v0], [u1, y + p, v1], [u0, y + p, v1]], sel && aceso(i, j, sm) ? 'luz' : cl, d);
    }
    const colsL = Math.max(1, Math.round(cols * p / w));
    for (let i = 0; i < colsL; i++) for (let j = 0; j < rows; j++) {
      const v0 = z + h * (j + 0.3) / rows, v1 = z + h * (j + 0.72) / rows;
      const u0 = y + p * (i + 0.25) / colsL, u1 = y + p * (i + 0.75) / colsL;
      c.poli([[x + w, u0, v0], [x + w, u1, v0], [x + w, u1, v1], [x + w, u0, v1]], sel && aceso(i + 3, j, sm + 1) ? 'luz' : cl, d);
    }
  }
  function predio(c, x, y, z, w, p, h, cols, rows, sel, cl, sm) {
    const d = prf(x + w / 2, y + p / 2, z);
    c.caixa(x, y, z, w, p, h, cl, d);
    janelas(c, x, y, z, w, p, h, cols, rows, sel, sm, d + 0.001);
    c.caixa(x + w * 0.2, y + p * 0.25, z + h, w * 0.3, p * 0.3, 0.16, cl, d + 0.002);
  }
  function arvore(c, x, y, z, e, cl) {
    const d = prf(x, y, z);
    c.caixa(x - 0.05, y - 0.05, z, 0.1, 0.1, 0.35 * e, cl, d);
    const [a, b] = c.P(x, y, z + 0.6 * e);
    c.add(d + 0.001, `<circle class="copa ${cl}" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(0.3 * e * c.s * 1.22).toFixed(1)}"/>`);
  }
  function poste(c, x, y, z, h, cl, sel) {
    const d = prf(x, y, z);
    c.caixa(x - 0.04, y - 0.04, z, 0.08, 0.08, h, cl, d);
    const [a, b] = c.P(x, y, z + h + 0.05);
    c.add(d + 0.001, `<circle class="${sel ? 'lampada' : 'cabeca baixo'}" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="3"/>`);
  }
  function pessoa(c, x, y, z, cl) {
    const d = prf(x, y, z);
    c.cilindro(x, y, z, 0.1, 0.3, cl, d, 12);
    const [a, b] = c.P(x, y, z + 0.42);
    c.add(d + 0.001, `<circle class="cabeca ${cl}" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(0.09 * c.s * 1.22).toFixed(1)}"/>`);
  }
  function barraca(c, x, y, z, cl, sel) {
    c.caixa(x, y, z, 1.6, 0.7, 0.5, cl);
    [[x, y], [x + 1.52, y], [x, y + 0.62], [x + 1.52, y + 0.62]].forEach(([px, py]) => c.caixa(px, py, z, 0.08, 0.08, 1.25, cl));
    c.caixa(x + 0.2, y + 0.15, z + 0.5, 0.3, 0.3, 0.2, cl);
    c.cilindro(x + 0.9, y + 0.35, z + 0.5, 0.15, 0.22, cl, undefined, 12);
    c.caixa(x + 1.2, y + 0.2, z + 0.5, 0.25, 0.3, 0.14, cl);
    c.poli([[x - 0.15, y - 0.1, z + 1.4], [x + 1.75, y - 0.1, z + 1.4], [x + 1.75, y + 0.95, z + 1.05], [x - 0.15, y + 0.95, z + 1.05]], sel ? 'toldo' : 'toldo baixo', prf(x + 0.8, y + 0.5, z) + 0.5);
  }

  const NOS = [[1.5, 1.5], [5.6, 1.4], [3.6, 3.8], [1.4, 6.2], [6.2, 5.8]];
  const ARESTAS = [[0, 2], [1, 2], [2, 3], [2, 4], [0, 1]];

  const CONTEUDO = [
    (c, z, cl, t, sel) => { // planta: grade, caminho, fluxo, volumes de blockout, escala humana
      let g = '';
      for (let k = 1; k < 8; k++) g += `M${fmt(c.P(k, 0.2, z))}L${fmt(c.P(k, 7.8, z))}M${fmt(c.P(0.2, k, z))}L${fmt(c.P(7.8, k, z))}`;
      c.add(-9e4, `<path class="ln grade" d="${g}"/>`);
      c.poli([[0.3, 3.5, z], [7.7, 3.5, z], [7.7, 4.4, z], [0.3, 4.4, z]], sel ? 'caminho' : 'caminho baixo', -8e4);
      [1.4, 3.1, 4.8, 6.5].forEach(x => c.linha([[x - 0.25, 3.68, z], [x + 0.12, 3.95, z], [x - 0.25, 4.22, z]], sel ? 'ln hi' : 'ln baixo', -7e4));
      const r = sel ? 'rasc' : 'rasc baixo';
      c.caixa(0.8, 0.8, z, 2.0, 1.9, 1.4, r);
      c.caixa(4.4, 0.8, z, 2.6, 1.7, 0.9, r);
      c.caixa(0.8, 5.2, z, 1.7, 2.0, 1.0, r);
      c.cilindro(5.6, 5.9, z, 1.1, 0.02, r);
      c.linha([[0.8, 0.45, z], [2.8, 0.45, z]], sel ? 'ln hi' : 'ln baixo', 1e4);
      c.linha([[0.8, 0.3, z], [0.8, 0.6, z]], sel ? 'ln hi' : 'ln baixo', 1e4);
      c.linha([[2.8, 0.3, z], [2.8, 0.6, z]], sel ? 'ln hi' : 'ln baixo', 1e4);
      pessoa(c, 5.6, 5.9, z, cl);
      pessoa(c, 3.0, 4.0, z, cl);
    },
    (c, z, cl, t, sel) => { // arte: prédios com janelas, árvores, fonte, postes
      predio(c, 0.8, 0.8, z, 1.5, 1.3, 2.4, 3, 5, sel, cl, 1);
      predio(c, 4.3, 0.7, z, 2.5, 1.2, 1.4, 5, 3, sel, cl, 2);
      predio(c, 0.9, 4.7, z, 1.3, 1.5, 1.0, 2, 2, sel, cl, 3);
      c.cilindro(5.3, 5.3, z, 0.85, 0.18, cl);
      c.cilindro(5.3, 5.3, z + 0.18, 0.6, 0.02, sel ? 'agua' : cl);
      c.cilindro(5.3, 5.3, z + 0.18, 0.1, 0.45, cl, undefined, 10);
      [[3.3, 1.2, 1], [3.0, 5.7, 0.9], [7.0, 3.4, 0.8], [2.6, 7.1, 0.9], [7.0, 7.0, 1]].forEach(([x, y, e]) => arvore(c, x, y, z, e, cl));
      poste(c, 3.6, 3.4, z, 0.9, cl, sel);
      poste(c, 6.4, 4.2, z, 0.9, cl, sel);
      c.caixa(4.3, 6.8, z, 0.7, 0.18, 0.14, cl);
    },
    (c, z, cl, t, sel) => { // sistemas: dispositivos ligados por fios
      ARESTAS.forEach(([a, b]) => c.linha([[...NOS[a], z], [...NOS[b], z]], sel ? 'ln hi' : 'ln baixo', -8e4));
      /* terminal com tela */
      c.caixa(1.15, 1.25, z, 0.7, 0.5, 0.75, cl, prf(1.5, 1.5, z));
      c.poli([[1.25, 1.75, z + 0.28], [1.75, 1.75, z + 0.28], [1.75, 1.75, z + 0.65], [1.25, 1.75, z + 0.65]], sel ? 'tela' : 'janela baixo', prf(1.5, 1.5, z) + 0.001);
      /* spawn pad */
      c.cilindro(5.6, 1.4, z, 0.55, 0.08, cl);
      c.cilindro(5.6, 1.4, z + 0.08, 0.35, 0.01, sel ? 'agua' : cl);
      /* rack de servidor: a lógica em Verse */
      c.caixa(3.15, 3.35, z, 0.9, 0.9, 1.4, cl, prf(3.6, 3.8, z));
      janelas(c, 3.15, 3.35, z, 0.9, 0.9, 1.4, 1, 5, sel, 0, prf(3.6, 3.8, z) + 0.001);
      /* botão */
      c.caixa(1.2, 6.0, z, 0.4, 0.4, 0.5, cl, prf(1.4, 6.2, z));
      c.cilindro(1.4, 6.2, z + 0.5, 0.13, 0.06, sel ? 'agua' : cl, prf(1.4, 6.2, z) + 0.001, 12);
      /* placa de pressão com item em cima */
      c.caixa(5.8, 5.4, z, 0.8, 0.8, 0.05, sel ? 'hi' : cl);
      c.caixa(6.05, 5.65, z + 0.05, 0.3, 0.3, 0.3, cl);
      if (sel && !reduzido) ARESTAS.forEach(([a, b], k) => {
        const f = ((t * 0.5) + k * 0.23) % 1;
        c.ponto(NOS[a][0] + (NOS[b][0] - NOS[a][0]) * f, NOS[a][1] + (NOS[b][1] - NOS[a][1]) * f, z + 0.02, 2.2, 'pacote', 1e5);
      });
    },
    (c, z, cl, t, sel) => { // progresso: escada de níveis, baú, troféu, barra
      for (let i = 0; i < 4; i++) c.caixa(0.8 + i * 0.85, 0.8, z, 0.85, 1.3, 0.3 + i * 0.38, i === 3 && sel ? 'hi' : cl);
      const [fx, fy] = c.P(3.8, 1.2, z + 1.44), [tx, ty] = c.P(3.8, 1.2, z + 2.3);
      c.add(1e4, `<path class="ln${sel ? '' : ' baixo'}" d="M${fx.toFixed(1)} ${fy.toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}"/><path class="${sel ? 'luz' : 'cabeca baixo'}" d="M${tx.toFixed(1)} ${ty.toFixed(1)}l16 6l-16 6z"/>`);
      c.caixa(5.0, 1.0, z, 1.3, 0.85, 0.5, cl, prf(5.6, 1.4, z));
      c.caixa(4.95, 0.95, z + 0.5, 1.4, 0.95, 0.2, cl, prf(5.6, 1.4, z) + 0.001);
      c.poli([[5.55, 1.85, z + 0.35], [5.75, 1.85, z + 0.35], [5.75, 1.85, z + 0.6], [5.55, 1.85, z + 0.6]], sel ? 'luz' : 'janela baixo', prf(5.6, 1.4, z) + 0.002);
      c.caixa(5.4, 3.7, z, 0.8, 0.8, 0.45, cl, prf(5.8, 4.1, z));
      c.cilindro(5.8, 4.1, z + 0.45, 0.07, 0.28, cl, prf(5.8, 4.1, z) + 0.001, 10);
      c.cilindro(5.8, 4.1, z + 0.73, 0.3, 0.32, sel ? 'ouro' : cl, prf(5.8, 4.1, z) + 0.002);
      c.caixa(0.9, 6.1, z, 5.6, 0.45, 0.16, cl, -5e4);
      c.poli([[0.98, 6.18, z + 0.161], [4.6, 6.18, z + 0.161], [4.6, 6.47, z + 0.161], [0.98, 6.47, z + 0.161]], sel ? 'luz' : 'janela baixo', -4e4);
    },
    (c, z, cl, t, sel) => { // economia e social: barracas, moedas, gente
      barraca(c, 0.8, 0.9, z, cl, sel);
      barraca(c, 4.5, 0.9, z, cl, sel);
      [[5.8, 5.0, 4], [6.6, 5.7, 2], [5.4, 6.0, 3]].forEach(([x, y, n]) => { for (let j = 0; j < n; j++) c.cilindro(x, y, z + j * 0.14, 0.32, 0.11, j === n - 1 && sel ? 'ouro' : cl, prf(x, y, z) + j * 0.001, 16); });
      [[2.0, 3.3], [2.7, 3.6], [5.2, 3.2], [1.5, 5.4], [3.1, 5.1], [3.6, 5.6]].forEach(([x, y]) => pessoa(c, x, y, z, cl));
      const A = [1.6, 2.4], B = [5.3, 2.4], C = [5.9, 5.4];
      [[A, B], [B, C], [C, A]].forEach(([p, q], k) => {
        c.linha([[p[0], p[1], z], [q[0], q[1], z]], sel ? 'ln tr' : 'ln tr baixo', -8e4);
        if (sel && !reduzido) { const f = (t * 0.35 + k / 3) % 1; c.ponto(p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, z + 0.05, 2.4, 'pacote', 1e5); }
      });
    },
    (c, z, cl, t, sel) => { // lançamento e operação: palco com telão, plateia, torre, agenda
      c.caixa(0.8, 4.4, z, 3.0, 1.5, 0.3, cl);
      c.caixa(0.9, 4.3, z + 0.3, 2.8, 0.12, 1.6, cl, prf(2.3, 4.4, z) + 0.01);
      c.poli([[1.05, 4.42, z + 0.5], [3.55, 4.42, z + 0.5], [3.55, 4.42, z + 1.75], [1.05, 4.42, z + 1.75]], sel ? 'tela' : 'janela baixo', prf(2.3, 4.4, z) + 0.011);
      c.caixa(0.65, 4.5, z, 0.3, 0.3, 0.9, cl); c.caixa(3.65, 4.5, z, 0.3, 0.3, 0.9, cl);
      for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) pessoa(c, 1.0 + i * 0.6, 6.4 + j * 0.6, z, cl);
      c.caixa(1.0, 1.0, z, 0.8, 0.8, 0.15, cl);
      c.caixa(1.28, 1.28, z + 0.15, 0.24, 0.24, 2.4, cl);
      [1.0, 1.7, 2.3].forEach(h => c.linha([[1.05, 1.4, z + h], [1.75, 1.4, z + h]], sel ? 'ln' : 'ln baixo', 1e4));
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        const destaque = i === 1 && j === 2;
        c.caixa(4.4 + i * 1.1, 1.0 + j * 1.1, z, 0.85, 0.85, destaque ? 0.45 : 0.1, destaque && sel ? 'hi' : cl);
      }
      if (sel && !reduzido) {
        const f = (t % 2) / 2, [a, b] = c.P(1.4, 1.4, z + 2.6);
        c.add(1e5, `<circle class="pulso" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(4 + f * 24).toFixed(1)}" style="opacity:${(1 - f).toFixed(2)}"/>`);
      }
    }
  ];

  return {
    vb: [560, 530], rotulo: T.camadas,
    estado: () => ({ sel: 0, lift: Array(N).fill(0) }),
    ligar(ctl) { ctlRef = ctl; },
    auto: t => ({ auto: true, sel: Math.floor(t / 3.4) % N }),
    passo(st, dt, p) {
      if (p && p.auto && p.sel !== st.sel && !modoRolagem()) escolher(p.sel, false);
      if (p && p.real && !modoRolagem()) {
        let melhor = 0, menor = 1e9;
        for (let i = 0; i < N; i++) { const y = oy + 4 * s - (zDe(st, i) + 0.35) * s; const d = Math.abs(p.y - y); if (d < menor) { menor = d; melhor = i; } }
        if (melhor !== st.sel) escolher(melhor, true);
      }
      let mexeu = false;
      for (let i = 0; i < N; i++) {
        const nv = seguir(st.lift[i], i > st.sel ? ABRE : 0, dt, 5);
        if (!perto(nv, st.lift[i])) mexeu = true;
        st.lift[i] = nv;
      }
      return mexeu || (!reduzido && [2, 4, 5].includes(st.sel));
    },
    desenhar(st, ctl) {
      let out = '';
      for (let i = 0; i < N; i++) {
        const c = cena(s, ox, oy), z = zDe(st, i), sel = i === st.sel;
        if (i > st.sel) {
          /* camadas acima da escolhida viram contorno: dá para ver a camada aberta através delas */
          c.caixa(0, 0, z, 8, 8, 0.35, 'fantasma', -1e5);
          out += `<g class="camada">${c.svg()}</g>`;
          continue;
        }
        c.caixa(0, 0, z, 8, 8, 0.35, sel ? 'hi placa' : 'placa', -1e5);
        CONTEUDO[i](c, z + 0.35, sel ? '' : 'baixo', ctl.t, sel);
        out += `<g class="camada${sel ? ' sel' : ''}">${c.svg()}</g>`;
      }
      return out;
    }
  };
}

/* ======================================================================
   3 · ESTAÇÃO (Build a Spacebase)
   ====================================================================== */
function estacao() {
  const s = 26, ox = 320, oy = 214;
  const inv = cena(s, ox, oy);
  const HUB = [7, 7];
  const BASES = [[3.2, 3.2], [10.8, 3.2], [3.2, 10.8], [10.8, 10.8]];
  const PLANETA = [-3.2, 1.2, 5.4];
  const disco = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2; return [7 + 7.2 * Math.cos(a), 7 + 7.2 * Math.sin(a)]; });
  const ROTA = [];
  BASES.forEach((b, i) => { ROTA.push([HUB[0], HUB[1], 1.6], [PLANETA[0] + 1.2, PLANETA[1] + 1.2, PLANETA[2] - 1.2], [HUB[0], HUB[1], 1.6], [b[0], b[1], 1.2]); });

  function base(c, [x, y], k, n, foco) {
    const cl = foco ? 'hi' : '';
    c.caixa(x - 1, y - 1, 0, 2, 2, 0.18, '');
    c.caixa(x - 0.6, y - 0.6, 0.18, 1.2, 1.2, 0.5 + 0.4 * k, cl);
    c.cupula(x, y, 0.68 + 0.4 * k, 0.5, cl);
    c.cilindro(x + 0.62, y - 0.62, 0.18, 0.3, 0.2 + 0.9 * k, cl);
    if (k > 0.45) c.caixa(x - 0.95, y + 0.45, 0.18 + 0.7 * k, 0.8, 0.45, 0.05, cl);
    const [a, b] = c.P(x - 0.85, y - 0.85, 0.18), topo = b - 34;
    c.add(1e4 + n, `<path class="ln" d="M${a.toFixed(1)} ${b.toFixed(1)}V${topo.toFixed(1)}"/><path class="bandeira cor${n}" d="M${a.toFixed(1)} ${topo.toFixed(1)}l14 5l-14 5z"/>`);
  }

  return {
    vb: [640, 560], rotulo: T.estacao,
    estado: () => ({ k: [0.3, 0.3, 0.3, 0.3], foco: -1, hub: false }),
    auto: t => ({ x: 320 + Math.cos(t * 0.38) * 200, y: 396 + Math.sin(t * 0.38) * 100 }),
    passo(st, dt, p) {
      const chao = p ? inv.chao(p.x, p.y) : null;
      let foco = -1, menor = 2.4;
      if (chao) BASES.forEach((b, i) => { const d = Math.hypot(chao[0] - b[0], chao[1] - b[1]); if (d < menor) { menor = d; foco = i; } });
      const hub = !!chao && Math.hypot(chao[0] - HUB[0], chao[1] - HUB[1]) < 1.8;
      let mexeu = foco !== st.foco || hub !== st.hub;
      st.foco = foco; st.hub = hub;
      st.k = st.k.map((v, i) => { const nv = seguir(v, i === foco ? 1 : 0.3, dt, 3.5); if (!perto(nv, v)) mexeu = true; return nv; });
      return mexeu || !reduzido;
    },
    desenhar(st, ctl) {
      const c = cena(s, ox, oy);
      /* planeta ao fundo */
      const [px, py] = c.P(...PLANETA), R = 1.9 * s * Math.sqrt(1.5);
      c.add(-2e5, `<circle class="planeta" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${R.toFixed(1)}"/>` +
        `<ellipse class="ln baixo" cx="${px.toFixed(1)}" cy="${(py + R * 0.25).toFixed(1)}" rx="${(R * 0.96).toFixed(1)}" ry="${(R * 0.22).toFixed(1)}"/>` +
        `<ellipse class="ln baixo" cx="${(px - R * 0.35).toFixed(1)}" cy="${(py - R * 0.35).toFixed(1)}" rx="${(R * 0.16).toFixed(1)}" ry="${(R * 0.09).toFixed(1)}"/>` +
        `<text class="txt-fig" x="${(px + R + 10).toFixed(1)}" y="${(py - R * 0.5).toFixed(1)}">${T.planeta}</text>`);
      c.prisma(disco, -0.6, 0.6, 'chao', -1e5);
      BASES.forEach(b => c.linha([[HUB[0], HUB[1], 0.01], [b[0], b[1], 0.01]], 'ln tr', -9e4));
      /* hub */
      c.cilindro(HUB[0], HUB[1], 0, 1.6, 0.7, st.hub ? 'hi' : '');
      c.cupula(HUB[0], HUB[1], 0.7, 1.15, st.hub ? 'hi' : '');
      c.caixa(HUB[0] - 0.08, HUB[1] - 0.08, 2.1, 0.16, 0.16, 1.2, '', 9e3);
      BASES.forEach((b, i) => base(c, b, suave(limitar(st.k[i])), i + 1, st.foco === i));
      /* nave */
      if (!reduzido) {
        const dur = 2.4, tt = Math.max(0, ctl.t) / dur, i = Math.floor(tt) % ROTA.length, f = suave(tt % 1);
        const A = ROTA[i], B = ROTA[(i + 1) % ROTA.length];
        const x = A[0] + (B[0] - A[0]) * f, y = A[1] + (B[1] - A[1]) * f, z = A[2] + (B[2] - A[2]) * f + Math.sin(f * Math.PI) * 1.2;
        c.caixa(x - 0.3, y - 0.18, z, 0.6, 0.36, 0.24, 'nave', 1e5);
      }
      if (st.foco >= 0) { const b = BASES[st.foco]; c.rotulo(b[0], b[1], 1.7, T.base(st.foco + 1), 44, b[0] > 7 ? 1 : -1); }
      else if (st.hub) c.rotulo(HUB[0], HUB[1], 2.0, T.hub, 50, 1);
      return c.svg();
    }
  };
}

/* ======================================================================
   4 · GRADE DO SPACE KIT (512 / 384 / 64)
   ====================================================================== */
function grade() {
  const s = 92, ox = 268, oy = 96, SUB = 8;
  const inv = cena(s, ox, oy);
  const cota = (c, a, b, txt, dx = 0, dy = 0) => {
    const p = c.P(...a), q = c.P(...b);
    c.add(2e5, `<g class="cota-fig"><path d="M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}"/>` +
      `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2"/><circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="2"/>` +
      `<text x="${((p[0] + q[0]) / 2 + dx).toFixed(1)}" y="${((p[1] + q[1]) / 2 + dy).toFixed(1)}" text-anchor="middle">${txt}</text></g>`);
  };
  return {
    vb: [640, 372], rotulo: T.grade,
    estado: () => ({ x: 1.25, y: 1.5, alvoX: 1.25, alvoY: 1.5 }),
    auto: t => { const a = t * 0.5; const [x, y] = [1.5 + Math.cos(a) * 0.9, 1.0 + Math.sin(a * 1.3) * 0.7]; const [sx, sy] = inv.P(x, y, 0); return { x: sx, y: sy }; },
    passo(st, dt, p) {
      if (p) {
        const [gx, gy] = inv.chao(p.x, p.y);
        st.alvoX = limitar(Math.round(gx * SUB) / SUB, 0, 3 - 2 / SUB);
        st.alvoY = limitar(Math.round(gy * SUB) / SUB, 0, 2 - 1 / SUB);
      }
      const nx = seguir(st.x, st.alvoX, dt, 14), ny = seguir(st.y, st.alvoY, dt, 14);
      const mexeu = !perto(nx, st.x) || !perto(ny, st.y);
      st.x = nx; st.y = ny;
      return mexeu;
    },
    desenhar(st) {
      const c = cena(s, ox, oy);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) c.caixa(i, j, -0.04, 1, 1, 0.04, 'piso', -1e5 + i + j);
      let d = '';
      for (let k = 1; k < 3 * SUB; k++) { if (k % SUB) { const p = c.P(k / SUB, 0, 0), q = c.P(k / SUB, 2, 0); d += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`; } }
      for (let k = 1; k < 2 * SUB; k++) { if (k % SUB) { const p = c.P(0, k / SUB, 0), q = c.P(3, k / SUB, 0); d += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`; } }
      c.add(-9e4, `<path class="ln sub" d="${d}"/>`);
      for (let i = 0; i < 3; i++) c.caixa(i, -0.06, 0, 1, 0.06, 0.75, 'parede', -5e4 + i);
      for (let j = 0; j < 2; j++) c.caixa(-0.06, j, 0, 0.06, 1, 0.75, 'parede', -5e4 + j);
      /* móveis fixos, todos na subgrade */
      c.caixa(0.25, 0.25, 0, 0.5, 0.25, 0.12);
      c.caixa(2.25, 0.125, 0, 0.375, 0.375, 0.28);
      c.cilindro(0.5, 1.5, 0, 0.12, 0.3);
      c.caixa(2.375, 1.375, 0, 0.25, 0.5, 0.1);
      /* peça que segue o ponteiro, encaixada em 64 cm */
      c.caixa(st.x, st.y, 0, 2 / SUB, 1 / SUB, 0.14, 'hi', 1e4);
      cota(c, [0, 2.18, 0], [1, 2.18, 0], '512 cm', -18, 18);
      cota(c, [3.12, -0.06, 0], [3.12, -0.06, 0.75], '384 cm', 34, 0);
      cota(c, [2, 2.18, 0], [2 + 1 / SUB, 2.18, 0], '64 cm', 4, 22);
      return c.svg();
    }
  };
}

/* ======================================================================
   5 · GLIFOS DAS POSSIBILIDADES (cards)
   ====================================================================== */
const GLIFOS = {
  arena(c, h) {
    c.caixa(0.7, 0.7, 0, 4.6, 0.25, 0.5); c.caixa(0.7, 0.95, 0, 0.25, 4.1, 0.5);
    c.caixa(5.05, 0.95, 0, 0.25, 4.1, 0.5); c.caixa(0.7, 5.05, 0, 4.6, 0.25, 0.5);
    c.caixa(2.0, 2.0, 0, 0.45, 0.45, 0.6 + 1.8 * h, h > 0.6 ? 'hi' : '');
    c.caixa(3.55, 3.55, 0, 0.45, 0.45, 0.6 + 1.8 * h, h > 0.6 ? 'hi' : '');
  },
  tycoon(c, h) {
    c.caixa(0.8, 0.8, 0, 1.2, 1.2, 1 + 2.2 * h, h > 0.6 ? 'hi' : '');
    c.caixa(3.3, 1.0, 0, 1.1, 1.1, 0.7 + 1.4 * h); c.caixa(1.1, 3.4, 0, 1.1, 1.1, 0.5 + 1.0 * h);
    c.caixa(3.6, 3.6, 0, 1.0, 1.0, 0.3 + 0.6 * h);
  },
  hub(c, h) {
    [[3, 0.7], [5.3, 3], [3, 5.3], [0.7, 3]].forEach(([x, y], i) => {
      const alt = 0.5 + 1.0 * h, horiz = i % 2 === 0, cl = h > 0.6 ? 'hi' : '';
      if (horiz) { c.caixa(x - 0.6, y - 0.1, 0, 0.15, 0.2, alt, cl); c.caixa(x + 0.45, y - 0.1, 0, 0.15, 0.2, alt, cl); c.caixa(x - 0.6, y - 0.1, alt, 1.2, 0.2, 0.15, cl); }
      else { c.caixa(x - 0.1, y - 0.6, 0, 0.2, 0.15, alt, cl); c.caixa(x - 0.1, y + 0.45, 0, 0.2, 0.15, alt, cl); c.caixa(x - 0.1, y - 0.6, alt, 0.2, 1.2, 0.15, cl); }
    });
    c.cilindro(3, 3, 0, 1.0, 0.4); c.cupula(3, 3, 0.4, 0.8);
  },
  marca(c, h) {
    c.caixa(1, 1, 0, 4, 4, 0.2);
    c.cupula(3, 3, 0.2, 0.9 + 0.2 * h, h > 0.5 ? 'hi' : '');
    c.caixa(1.1, 1.1, 0.2, 0.3, 0.3, 1.2); c.caixa(4.6, 1.1, 0.2, 0.3, 0.3, 1.2);
    c.caixa(1.1, 4.6, 0.2, 0.3, 0.3, 1.2); c.caixa(4.6, 4.6, 0.2, 0.3, 0.3, 1.2);
    c.caixa(1, 1, 1.4 + 1.4 * h, 4, 4, 0.22, '', 1e4);
  },
  construcao(c, h) {
    const n = 3 + Math.round(6 * h);
    const pos = [[1, 1, 0], [2.3, 1, 0], [1, 2.3, 0], [2.3, 2.3, 0], [3.6, 1, 0], [1, 3.6, 0], [2.3, 1, 1.1], [1, 1, 1.1], [3.6, 2.3, 0]];
    pos.slice(0, n).forEach(([x, y, z], i) => c.caixa(x, y, z, 1.1, 1.1, 1.1, i >= 3 && h > 0.2 ? 'hi' : ''));
  },
  exploracao(c, h) {
    for (let i = 0; i < 6; i++) {
      const v = limitar(h * 7 - i);
      c.caixa(0.6 + i * 0.7, 4.6 - i * 0.7, 0, 0.6, 0.6, 0.1 + 0.25 * i * v, v > 0.9 ? 'hi' : '');
    }
    c.caixa(4.5, 0.5, 0, 1.0, 1.0, 1.4 + 0.8 * h);
    c.cone(5.0, 1.0, 1.4 + 0.8 * h, 0.7, 0.8);
  }
};
function glifo(tipo) {
  const s = 18, ox = 120, oy = 66;
  return {
    vb: [240, 190], rotulo: T.glifo,
    estado: () => ({ h: 0 }),
    passo(st, dt, p) { const nv = seguir(st.h, p ? 1 : 0, dt, 5); const m = !perto(nv, st.h); st.h = nv; return m; },
    desenhar(st) {
      const c = cena(s, ox, oy);
      c.caixa(0, 0, -0.3, 6, 6, 0.3, 'placa', -1e5);
      GLIFOS[tipo](c, suave(limitar(st.h)));
      return c.svg();
    }
  };
}

/* ======================================================================
   5b · VITRINE: uma figura só que se reconstrói a cada possibilidade escolhida
   ====================================================================== */
function vitrine(el) {
  const s = 30, ox = 200, oy = 72;
  const TIPOS = ['arena', 'tycoon', 'hub', 'marca', 'construcao', 'exploracao'];
  const secao = el.closest('[data-vitrine]') || document;
  const botoes = [...secao.querySelectorAll('[data-tipo]')];
  let ctlRef = null;
  function escolher(i, porUsuario) {
    const st = ctlRef.estado;
    if (porUsuario) ctlRef.interagiu = true;
    if (st.sel === i) return;
    st.sel = i; st.h = 0;
    botoes.forEach((b, j) => b.setAttribute('aria-pressed', j === i ? 'true' : 'false'));
    ctlRef.cutucar();
  }
  botoes.forEach((b, i) => {
    b.addEventListener('click', () => escolher(i, true));
    b.addEventListener('mouseenter', () => escolher(i, true));
    b.addEventListener('focus', () => escolher(i, true));
  });
  return {
    vb: [400, 280], rotulo: T.glifo,
    estado: () => ({ sel: 0, h: 0 }),
    ligar(ctl) { ctlRef = ctl; },
    auto: t => ({ auto: true, sel: Math.floor(t / 3.6) % TIPOS.length }),
    passo(st, dt, p) {
      if (p && p.auto && p.sel !== st.sel) escolher(p.sel, false);
      const nv = seguir(st.h, 1, dt, 2.6);
      const m = !perto(nv, st.h); st.h = nv; return m;
    },
    desenhar(st) {
      const c = cena(s, ox, oy);
      c.caixa(0, 0, -0.3, 6, 6, 0.3, 'placa', -1e5);
      GLIFOS[TIPOS[st.sel]](c, suave(limitar(st.h)));
      return c.svg();
    }
  };
}

/* ======================================================================
   6 · CICLO (diagrama circular, sem isometria)
   ====================================================================== */
function ciclo(el) {
  const itens = [...el.querySelectorAll('li')];
  const n = itens.length, W = 520, R = 190, cx = W / 2, cy = W / 2;
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${W}`);
  svg.setAttribute('aria-hidden', 'true');
  let html = `<circle class="ciclo-anel" cx="${cx}" cy="${cy}" r="${R}"/>`;
  const pos = itens.map((_, i) => { const a = -Math.PI / 2 + i / n * Math.PI * 2; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
  pos.forEach(([x, y], i) => { html += `<circle class="ciclo-no" data-i="${i}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7"/>`; });
  html += `<circle class="ciclo-ponto" r="4" cx="${cx}" cy="${cy - R}"/>`;
  svg.innerHTML = html;
  el.prepend(svg);
  itens.forEach((li, i) => {
    li.style.setProperty('--x', (pos[i][0] / W * 100).toFixed(2) + '%');
    li.style.setProperty('--y', (pos[i][1] / W * 100).toFixed(2) + '%');
    li.dataset.lado = pos[i][0] > cx + 1 ? 'dir' : (pos[i][0] < cx - 1 ? 'esq' : 'meio');
  });
  const ponto = svg.querySelector('.ciclo-ponto');
  const nos = [...svg.querySelectorAll('.ciclo-no')];
  let atual = -1, visivel = false, t0 = performance.now();
  const marcar = i => {
    if (i === atual) return; atual = i;
    itens.forEach((li, j) => li.classList.toggle('ativo', j === i));
    nos.forEach((no, j) => no.classList.toggle('ativo', j === i));
  };
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { visivel = e[0].isIntersecting; if (visivel) requestAnimationFrame(laco); }).observe(el);
  function laco(agora) {
    if (!visivel) return;
    const f = ((agora - t0) / 1000 / 14) % 1, a = -Math.PI / 2 + f * Math.PI * 2;
    ponto.setAttribute('cx', (cx + R * Math.cos(a)).toFixed(1));
    ponto.setAttribute('cy', (cy + R * Math.sin(a)).toFixed(1));
    marcar(Math.floor(f * n + 0.5) % n);
    if (!reduzido) requestAnimationFrame(laco);
  }
  if (reduzido) marcar(0);
}

/* ---------------- montagem automática ---------------- */
const FIGURAS = { ilha, camadas, estacao, grade, vitrine };
document.querySelectorAll('[data-figura]').forEach(el => {
  const nome = el.dataset.figura;
  if (FIGURAS[nome]) {
    const fig = FIGURAS[nome](el);
    const ctl = montar(el, fig);
    if (fig.ligar) fig.ligar(ctl);
  } else if (nome.startsWith('glifo-')) {
    montar(el, glifo(nome.slice(6)), { alvo: el.closest('.possibilidade') || el });
  }
});
document.querySelectorAll('[data-ciclo]').forEach(ciclo);
