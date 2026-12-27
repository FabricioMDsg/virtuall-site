// Páginas por segmento: vídeos que só rodam na tela, filme com som, pausa e menu.
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
let pausado = matchMedia('(prefers-reduced-motion: reduce)').matches;
const videos = $$('video[data-src]'), naTela = new Set();

function rodar() {
  videos.forEach(v => {
    // parado, a comparação ainda pode ser arrastada: carrega só o primeiro quadro
    if (pausado && !v.src && v.closest('.compara, [data-desenha]') && naTela.has(v.parentElement)) { v.muted = true; v.preload = 'auto'; v.src = v.dataset.src; }
    if ((pausado && !v.dataset.tocando) || !naTela.has(v.parentElement)) { v.pause(); return; }
    if (!v.src) { v.muted = true; v.src = v.dataset.src; }
    v.play().catch(() => {});
  });
}
videos.forEach(v => { if (v.dataset.ini) v.addEventListener('loadedmetadata', () => { if (v.dataset.ini) v.currentTime = +v.dataset.ini; }, { once: true }); });
videos.forEach(v => v.addEventListener('playing', () => {
  v.classList.add('pronto');
  // horizontal e vertical do mesmo filme andam juntos
  if (v.closest('.dupla') || !v.closest('.par')) return;
  const irmaos = $$('video', v.closest('.par')).filter(x => x !== v && x.readyState > 1 && Math.abs(x.duration - v.duration) < .2);
  irmaos.forEach(x => { if (Math.abs(x.currentTime - v.currentTime) > .15) { if (x.dataset.tocando) v.currentTime = x.currentTime; else x.currentTime = v.currentTime; } }); // quem está com som manda no tempo
}));
const olho = new IntersectionObserver(xs => {
  xs.forEach(x => { if (x.isIntersecting) naTela.add(x.target); else naTela.delete(x.target); });
  rodar();
}, { rootMargin: '10% 0px' });
videos.forEach(v => olho.observe(v.parentElement));

// Antes e depois: a linha passeia sozinha até alguém arrastar
const comparas = $$('[data-compara]').map((el, i) => {
  const v = $('video', el), tela = $('canvas', el), faixa = $('input', el), o = { el, v, tela, faixa, ctx: tela && tela.getContext('2d'), solto: true, p: 50, fase: i * 1.1 };
  faixa.addEventListener('input', () => { o.solto = false; mover(o, +faixa.value); });
  if (tela) v.addEventListener('loadeddata', () => { if (pausado) desenhar(o); });
  return o;
});
function mover(o, p) { o.p = p; o.el.style.setProperty('--p', p + '%'); if (o.tela) desenhar(o); }
function desenhar({ v, tela, ctx, p }) {
  if (v.readyState < 2) return;
  const w = v.videoWidth, h = v.videoHeight / 2, x = Math.round(w * p / 100);
  ctx.drawImage(v, 0, h, w, h, 0, 0, tela.width, tela.height);
  if (x > 0) ctx.drawImage(v, 0, 0, x, h, 0, 0, x * tela.width / w, tela.height);
  tela.classList.add('pronto');
}
// Um vídeo com várias partes: cada canvas mostra a sua, sempre no mesmo quadro.
// data-r: onde a parte começa no vídeo. data-m: onde está o recorte dela (branco aparece, preto some).
const cenas = $$('[data-desenha]').map(el => {
  const o = { el, v: $('video', el), t: -1, partes: $$('canvas', el).map(tela => ({ tela, ctx: tela.getContext('2d', { willReadFrequently: !!tela.dataset.m }), r: tela.dataset.r.split(' ').map(Number), m: tela.dataset.m && tela.dataset.m.split(' ').map(Number) })) };
  o.v.addEventListener('loadeddata', () => { if (pausado) partes(o); });
  return o;
});
function partes(o) {
  if (o.v.readyState < 2 || o.v.currentTime === o.t) return;
  o.t = o.v.currentTime;
  o.partes.forEach(({ tela, ctx, r, m }) => {
    const w = tela.width, h = tela.height;
    if (m) {
      ctx.drawImage(o.v, m[0], m[1], w, h, 0, 0, w, h);
      const a = ctx.getImageData(0, 0, w, h).data;
      ctx.drawImage(o.v, r[0], r[1], w, h, 0, 0, w, h);
      const q = ctx.getImageData(0, 0, w, h), d = q.data;
      for (let i = 0; i < d.length; i += 4) d[i + 3] = a[i] < 20 ? 0 : a[i] > 235 ? 255 : a[i];
      ctx.putImageData(q, 0, 0);
    } else ctx.drawImage(o.v, r[0], r[1], w, h, 0, 0, w, h);
    tela.classList.add('pronto');
  });
}
if (comparas.length || cenas.length) {
  let t = 0, antes = performance.now();
  const passo = agora => {
    const dt = Math.min(agora - antes, 50) / 1000; antes = agora;
    cenas.forEach(o => { if (naTela.has(o.el) && (!pausado || o.v.dataset.tocando)) partes(o); });
    if (!pausado) {
      t += dt;
      comparas.forEach(o => {
        if (!naTela.has(o.el)) return;
        if (o.solto) { const p = 50 + 34 * Math.sin(t * .75 + o.fase); o.faixa.value = p; mover(o, p); }
        else if (o.tela) desenhar(o);
      });
    }
    requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

const pausa = $('.pausa'), rotulo = () => { pausa.textContent = pausado ? 'Animar' : 'Pausar movimento'; };
pausa.addEventListener('click', () => { pausado = !pausado; if (pausado) Som.parar(); rotulo(); rodar(); }); rotulo();
document.addEventListener('som', rodar);

const menu = $('#menu'), mb = $('#menuBtn');
const abrir = sim => { menu.classList.toggle('aberto', sim); mb.setAttribute('aria-expanded', sim); mb.textContent = sim ? 'Fechar' : 'Menu'; };
mb.addEventListener('click', () => abrir(!menu.classList.contains('aberto')));
menu.addEventListener('click', ev => { if (ev.target.closest('a')) abrir(false); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && menu.classList.contains('aberto')) { abrir(false); mb.focus(); } });
})();
