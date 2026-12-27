// Som no próprio lugar: o botão liga e desliga. Depois de ligar uma vez, passar o mouse em outro vídeo leva o som até ele.
// (Os navegadores só liberam som depois de um clique na página, por isso o primeiro é sempre no botão.)
(() => {
const botoes = [...document.querySelectorAll('[data-som]')];
let atual = null, modo = false, espera = 0, porMouse = 0;
const videoDe = b => (b.closest('[data-desenha]') || b.parentElement).querySelector('video');
const caixaDe = b => b.closest('[data-desenha]') || b.parentElement;

function marcar(b, sim) {
  b.setAttribute('aria-pressed', sim);
  b.querySelector('.som-txt').textContent = sim ? 'Desligar som' : 'Ligar som';
  caixaDe(b).classList.toggle('com-som', sim);
}
function desligar() {
  if (!atual) return;
  const v = videoDe(atual);
  v.muted = true; delete v.dataset.tocando; marcar(atual, false); atual = null;
  document.dispatchEvent(new Event('som'));
}
function ligar(b) {
  if (atual === b) return;
  desligar();
  const v = videoDe(b), filme = new URL(b.dataset.som, location.href).href;
  if (v.src !== filme) { v.classList.remove('pronto'); delete v.dataset.ini; v.src = v.dataset.src = filme; b.dataset.inicio = '1'; }
  else if (!b.dataset.inicio) { v.currentTime = 0; b.dataset.inicio = '1'; } // depois, volta de onde parou
  atual = b; v.dataset.tocando = '1'; v.muted = false; marcar(b, true);
  v.play().catch(e => { if (e.name === 'NotAllowedError' && atual === b) desligar(); });
  document.dispatchEvent(new Event('som'));
}
botoes.forEach(b => {
  b.addEventListener('click', () => { clearTimeout(espera); if (atual === b && performance.now() - porMouse < 700) return; if (atual === b) { modo = false; desligar(); } else { modo = true; ligar(b); } });
  b.addEventListener('pointerenter', ev => {
    if (ev.pointerType !== 'mouse' || !modo || atual === b) return;
    clearTimeout(espera); espera = setTimeout(() => { if (modo) { porMouse = performance.now(); ligar(b); } }, 180);
  });
  b.addEventListener('pointerleave', () => clearTimeout(espera));
  if (b.closest('[data-desenha]')) return; // esse vídeo guarda duas telas no mesmo arquivo
  const v = videoDe(b), g = document.createElement('button');
  g.type = 'button'; g.className = 'ampliar'; g.textContent = 'Tela cheia'; g.setAttribute('aria-label', 'Tela cheia: ' + b.dataset.title);
  g.addEventListener('click', () => { if (v.requestFullscreen) { v.requestFullscreen().then(() => { v.controls = true; }, () => {}); } else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); });
  b.after(g);
});
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) document.querySelectorAll('video[controls]').forEach(v => { v.controls = false; if (v.muted) desligar(); }); });
// saiu da tela ou trocou de aba: silêncio
const olho = new IntersectionObserver(xs => xs.forEach(x => { if (!x.isIntersecting && atual && caixaDe(atual) === x.target && !document.fullscreenElement) desligar(); }));
botoes.forEach(b => olho.observe(caixaDe(b)));
document.addEventListener('visibilitychange', () => { if (document.hidden) desligar(); });
window.Som = { parar() { modo = false; desligar(); } };
})();
