// Movimento do site. A ideia: uma barra se abre e vira tela.
// Topo: os dois "I" de MOTION e DESIGN formam a barra, que fecha ao carregar e abre quando se pede o reel.
// Nada aqui depende da rolagem: ela só decide o que está na tela e, portanto, o que se mexe.
(() => {
const MOV = document.documentElement.classList.contains('mov'); // falso quando o sistema pede menos movimento
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const prende = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const suave = t => { t = prende(t); return t * t * t * (t * (t * 6 - 15) + 10); };
let pausado = !MOV;

// ── Filmes com som, em tela cheia ───────────────────────────
const filme = $('#filme');
function abrirFilme(b) {
  Som.parar();
  const url = b.dataset.filme, proprio = /\.mp4(#|$)/.test(url); // arquivo do site; "#t=17" começa nesse segundo
  const f = document.createElement(proprio ? 'video' : 'iframe');
  if (proprio) { f.controls = f.autoplay = f.playsInline = true; f.setAttribute('aria-label', b.dataset.title); }
  else { f.title = b.dataset.title; f.allow = 'autoplay; fullscreen; picture-in-picture'; f.allowFullscreen = true; }
  f.src = url; filme.append(f); filme.setAttribute('aria-label', b.dataset.title); filme.showModal(); rodar();
}
$$('[data-filme]').forEach(b => b.addEventListener('click', () => {
  if (b.id !== 'abreReel' || pausado) { abrirFilme(b); return; }
  if (barra.para === 1) return;
  moverBarra(1, .75); setTimeout(() => abrirFilme(b), 760);
}));
$('#filmeX').addEventListener('click', () => filme.close());
filme.addEventListener('click', ev => { if (ev.target === filme) filme.close(); });
filme.addEventListener('close', () => { const f = $('iframe, video', filme); if (f) { f.pause?.(); f.removeAttribute('src'); f.load?.(); f.remove(); } if (barra.para === 1) moverBarra(0, 1.1); rodar(); });

// ── Letras elásticas ────────────────────────────────────────
// Desenha a letra ocupando exatamente a caixa pedida. A largura vem do próprio desenho da fonte.
const ALTURA = 686;
function letra(ctx, ch, x, y, w, h) {
  const g = window.LETRAS[ch], alvo = w / (h / ALTURA), [a, b, c] = g.w;
  let i = 0, t = 0;
  if (alvo <= a) t = 0; else if (alvo < b) t = (alvo - a) / (b - a); else { i = 1; t = prende((alvo - b) / (c - b)); }
  const P = g.p[i], Q = g.p[i + 1], sx = w / mix(g.w[i], g.w[i + 1], t), sy = h / ALTURA;
  let k = 0;
  const X = () => { const v = x + mix(P[k], Q[k], t) * sx; k++; return v; };
  const Y = () => { const v = y + h - mix(P[k], Q[k], t) * sy; k++; return v; };
  for (const o of g.o) {
    if (o === 'M') ctx.moveTo(X(), Y());
    else if (o === 'L') ctx.lineTo(X(), Y());
    else if (o === 'Q') ctx.quadraticCurveTo(X(), Y(), X(), Y());
    else if (o === 'C') ctx.bezierCurveTo(X(), Y(), X(), Y(), X(), Y());
    else ctx.closePath();
  }
}
const mola = v => ({ v, d: 0 });
function puxa(m, alvo, dt, k = 70, c = 10) { m.d += ((alvo - m.v) * k - m.d * c) * dt; m.v += m.d * dt; }
function telaDe(cv) {
  const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  const W = Math.round(r.width * d), H = Math.round(r.height * d);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const ctx = cv.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0);
  return [ctx, r.width, r.height, r];
}
const mouse = { x: -1, y: -1, ok: false };
addEventListener('pointermove', ev => { mouse.x = ev.clientX; mouse.y = ev.clientY; mouse.ok = ev.pointerType === 'mouse' || ev.buttons > 0; }, { passive: true });
document.addEventListener('pointerleave', () => { mouse.ok = false; });
addEventListener('pointerup', ev => { if (ev.pointerType !== 'mouse') mouse.ok = false; });

// ── Topo ────────────────────────────────────────────────────
// Trechos de abertura.mp4: [segundo inicial, fundo, texto, marca]. Se trocar o vídeo, ajuste aqui.
const CORES = [
  [0,     '#FFB400', '#0A1F5C', 'Bradesco Seguros'],
  [1.767, '#0A1F5C', '#FFFFFF', 'Natura'],
  [3.367, '#FF6A13', '#1A0D05', 'NBA'],
  [5.067, '#0A3FE0', '#FFFFFF', 'Ulta Beauty'],
  [6.833, '#5B1FA8', '#FFFFFF', 'Girando Sol'],
  [8.233, '#0A1F5C', '#FFFFFF', 'Arnold Sports'],
  [9.633, '#CC0F54', '#FFFFFF', 'Docile'],
  [11.033, '#FFB400', '#0A1F5C', 'Movie Cars'],
  [12.433, '#0A3FE0', '#FFFFFF', 'Girando Sol'],
];
const hero = $('.hero'), palco = $('.palco'), video = $('#heroVideo'), cvHero = $('#letras'), pe = $('.hero-pe'), marcaV = $('.hero-marca b');
const LINHAS = ['MOTION', 'DESIGN'], I = 3;
const BASE = [1.22, 1.06, .96, .42, 1.1, 1.08];
const cols = BASE.map(mola), lins = [mola(1), mola(1)];
let corte = -1, abre = MOV ? 1 : 0;
let barra = { de: abre, para: 0, t0: 0, dur: 1.25, espera: .7 }; // 1 = tela cheia, 0 = letra
function moverBarra(para, dur) { barra = { de: abre, para, t0: 0, dur, espera: 0 }; }
function pintar() {
  let i = 0;
  while (i + 1 < CORES.length && video.currentTime >= CORES[i + 1][0] - .02) i++;
  if (i === corte) return;
  corte = i;
  marcaV.textContent = CORES[i][3];
  document.body.style.setProperty('--c', CORES[i][1]);
  document.body.style.setProperty('--t', CORES[i][2]);
  if (!pausado) { // cada corte dá um empurrão nas letras
    const k = [0, 4, 1, 5, 2][i % 5];
    cols[k].d += 5; cols[(k + 2) % 6].d -= 3; lins[i % 2].d += 1.6;
  }
}

function desenhaHero(t, dt) {
  pintar();
  const [ctx, W, H, r] = telaDe(cvHero);
  const cel = W < 821, m = cel ? 12 : Math.max(16, W * .014), gap = cel ? 5 : Math.max(8, W * .0075);
  if (!barra.t0) barra.t0 = t;
  abre = mix(barra.de, barra.para, suave((t - barra.t0 - barra.espera) / barra.dur));
  const e = abre;
  const junta = suave(e / .16), exp = suave((e - .1) / .9);

  const util = pe.offsetTop - m - (cel ? 14 : m);
  const larg = W - 2 * m - 5 * gap, alt = Math.min(util, cel ? W * 1.05 : 1e5) - gap;
  const dentro = mouse.ok && mouse.y > r.top && mouse.y < r.top + m + alt + gap && e < .3;
  let x = m;
  cols.forEach((c, i) => {
    let alvo = BASE[i];
    if (!pausado) alvo *= 1 + .26 * Math.sin(t * 1.25 + i * 1.35) + .12 * Math.sin(t * 2.3 - i * 2.1);
    if (dentro && MOV) alvo += BASE[i] * 1.35 * Math.exp(-(((mouse.x - r.left - (c.x ?? 0)) / (W * .13)) ** 2)) * (i === I ? .7 : 1);
    puxa(c, alvo, dt);
  });
  lins.forEach((l, i) => {
    let alvo = pausado ? 1 : 1 + .16 * Math.sin(t * .9 + i * Math.PI);
    if (dentro && MOV) alvo += (mouse.y - r.top < m + lins[0].h ? i === 0 : i === 1) ? .45 : 0;
    puxa(l, alvo, dt);
  });
  const sC = cols.reduce((s, c) => s + Math.max(.12, c.v), 0), sL = lins.reduce((s, l) => s + Math.max(.3, l.v), 0);
  cols.forEach(c => { c.w = Math.max(.12, c.v) / sC * larg; c.x0 = x; c.x = x + c.w / 2; x += c.w + gap; });
  lins.forEach(l => { l.h = Math.max(.3, l.v) / sL * alt; });

  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, W, H);
  if (exp < 1) {
    ctx.fillStyle = CORES[Math.max(0, corte)][1]; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000';
    const topo = m, meio = topo + lins[0].h, base = topo + alt + gap;
    const bx = mix(cols[I].x0, 0, exp), bw = mix(cols[I].w, W, exp), by = mix(topo, 0, exp), bb = mix(base, H, exp);
    const esq = bx - cols[I].x0, dir = bx + bw - cols[I].x0 - cols[I].w;
    ctx.beginPath();
    LINHAS.forEach((p, l) => [...p].forEach((ch, i) => {
      if (i === I) return;
      letra(ctx, ch, cols[i].x0 + (i < I ? esq : dir), l ? meio + gap : topo, cols[i].w, lins[l].h);
    }));
    ctx.fill();
    const fresta = gap * (1 - junta);
    ctx.fillRect(bx, by, bw, mix(meio, (by + bb) / 2, junta) - by + (gap - fresta) / 2);
    const y2 = mix(meio, (by + bb) / 2, junta) + (gap + fresta) / 2 - (junta === 1 ? gap : 0);
    ctx.fillRect(bx, y2, bw, bb - y2);
  }
  pe.style.opacity = 1 - prende(exp * 5); pe.style.visibility = exp > .2 ? 'hidden' : '';
}

// ── Marcas: cada nome preenche o próprio bloco, e os blocos disputam a linha ──
const listaM = $('.clients ul'), marcas = $$('.clients li').map((el, i) => {
  const s = document.createElement('span'); s.textContent = el.textContent; el.replaceChildren(s);
  return { el, s, i, m: mola(i % 2 ? .3 : 1.9) }; // começam desiguais e se acomodam
});
let fileiras = [];
function medeMarcas() {
  if (!MOV) return;
  listaM.classList.add('elastica');
  const W = listaM.clientWidth; if (!W) return;
  marcas.forEach(b => { b.el.style.width = 'auto'; b.el.style.fontSize = '40px'; });
  const mede = v => { marcas.forEach(b => { b.s.style.fontStretch = v + '%'; }); return marcas.map(b => b.s.getBoundingClientRect().width / 40); };
  const w0 = mede(62), w1 = mede(125);
  marcas.forEach((b, i) => { b.w0 = w0[i]; b.w1 = w1[i]; b.n = mix(w0[i], w1[i], .5) + 1; });
  const N = W < 560 ? 7 : W < 1000 ? 5 : 4, total = marcas.reduce((s, b) => s + b.n, 0) / N;
  fileiras = [[]]; let soma = 0;
  marcas.forEach(b => {
    if (soma && soma + b.n / 2 > total && fileiras.length < N) { fileiras.push([]); soma = 0; }
    fileiras.at(-1).push(b); soma += b.n;
  });
  fileiras.forEach(f => {
    f.fs = Math.min(W / f.reduce((s, b) => s + b.n, 0), W < 560 ? 40 : 92);
    f.forEach(b => { b.el.style.fontSize = f.fs + 'px'; });
  });
  desenhaMarcas(0, 0); // já ocupa a altura final, para a página não pular quando a seção aparecer
}
function desenhaMarcas(t, dt) {
  const W = listaM.clientWidth;
  fileiras.forEach((f, l) => {
    f.forEach((b, i) => {
      let alvo = pausado ? 1 : 1 + .3 * Math.sin(t * 1.1 + i * 1.9 + l * 1.3);
      if (b.sobre) alvo = 2.3;
      puxa(b.m, alvo, dt, 60, 11);
    });
    const min = b => (b.w0 + .8) * f.fs, sobra = Math.max(0, W - f.reduce((s, b) => s + min(b), 0));
    const peso = f.reduce((s, b) => s + Math.max(.05, b.m.v) * b.n, 0);
    let resto = W;
    f.forEach((b, i) => {
      const w = i === f.length - 1 ? resto - .05 : Math.round((min(b) + sobra * Math.max(.05, b.m.v) * b.n / peso) * 4) / 4;
      resto -= w;
      b.el.style.width = w + 'px';
      const v = (w / f.fs - .8 - b.w0) / (b.w1 - b.w0);
      b.s.style.fontStretch = mix(62, 125, prende(v)).toFixed(1) + '%';
    });
  });
}
marcas.forEach(b => {
  b.el.addEventListener('pointerenter', ev => { b.sobre = ev.pointerType === 'mouse'; });
  b.el.addEventListener('pointerleave', () => { b.sobre = false; });
});

// ── Vídeos curtos do reel, dos trabalhos e dos serviços: carregam e rodam só quando estão na tela ──
const vivos = $$('video[data-src]'), naTela = new Set();
vivos.forEach(v => v.addEventListener('playing', () => v.classList.add('pronto')));
const olhoV = new IntersectionObserver(xs => { xs.forEach(x => { if (x.isIntersecting) naTela.add(x.target); else naTela.delete(x.target); }); rodar(); }, { rootMargin: '10% 0px' });
vivos.forEach(v => olhoV.observe(v.parentElement));

// ── Entradas: disparam uma vez, no próprio tempo ────────────
const olhoE = new IntersectionObserver(xs => xs.forEach(x => { if (x.isIntersecting) { x.target.classList.add('visto'); olhoE.unobserve(x.target); } }), { threshold: .2 });
if (MOV) $$('.serv-list li, .reel h2, .clients h2, .work h2, .serv h2, .about h2, .faq h2, .brief h2, .about img').forEach(el => olhoE.observe(el));

// ── Uma lata, cinco mundos: o produto fica parado e o cenário corta em volta dele ──
const mundos = $('.mundos'), mPalco = $('.mundos-palco'), cena = $('.mundos-cena'), abas = $$('.mundos-abas button');
const LARG = 2528, ALT = 1696;
const quadros = $$('.mundos-cena li').map(li => {
  const [x, y, L, a] = li.dataset.lata.split(',').map(Number); // centro, altura e inclinação da lata na imagem
  const [px, py] = (li.dataset.ponto || '.5,.5').split(',').map(Number); // onde a lata descansa na tela
  return { px, py, li, img: $('img', li), x, y, L, a };
});
// menor altura de lata em que a imagem ainda cobre a tela, com a lata em (cx, cy) e a câmera girada em "giro" graus
function minimo(q, W, H, giro, cx = .5, cy = .5) {
  const g = giro * Math.PI / 180, c = Math.cos(g), s = Math.sin(g);
  let e = 0;
  for (const X of [-cx * W, (1 - cx) * W]) for (const Y of [-cy * H, (1 - cy) * H]) {
    const x = X * c + Y * s, y = Y * c - X * s;
    e = Math.max(e, x < 0 ? -x / q.x : x / (LARG - q.x), y < 0 ? -y / q.y : y / (ALT - q.y));
  }
  return q.L * e;
}
const PASSO = 3.4; // segundos em cada mundo
let quadro = -1, passou = PASSO / 2, vez = 0;
abas.forEach((b, i) => b.addEventListener('click', () => { vez = i; passou = pausado ? PASSO / 2 : .001; }));
function desenhaMundos(t, dt) {
  const W = cena.clientWidth, H = cena.clientHeight, n = quadros.length;
  if (!pausado) passou += dt;
  if (passou >= PASSO) { passou -= PASSO; vez = (vez + 1) % n; }
  const i = vez, f = passou / PASSO, q = quadros[i];
  // no meio do tempo a imagem descansa; nas pontas a câmera gira e aproxima até o ângulo da vizinha
  const viz = quadros[(i + (f < .5 ? n - 1 : 1)) % n], forca = Math.pow(Math.abs(f - .5) * 2, 5);
  const ang = mix(q.a, (q.a + viz.a) / 2, forca), cx = mix(q.px, .5, forca), cy = mix(q.py, .5, forca);
  const calmo = minimo(q, W, H, 0, q.px, q.py) * (1.02 + .05 * f * (1 - forca));
  const noCorte = Math.max(minimo(q, W, H, (viz.a - q.a) / 2), minimo(viz, W, H, (q.a - viz.a) / 2)) * 1.08;
  const S = Math.max(mix(calmo, noCorte, forca), minimo(q, W, H, ang - q.a, cx, cy) * 1.005), s = S / q.L;
  q.img.style.transform = `translate(${W * cx}px,${H * cy}px) rotate(${ang - q.a}deg) scale(${s}) translate(${-q.x}px,${-q.y}px)`;
  abas[i].style.setProperty('--p', f.toFixed(4));
  if (i !== quadro) {
    quadro = i;
    quadros.forEach((k, j) => k.li.classList.toggle('vista', j === i));
    abas.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    mPalco.style.setProperty('--c', q.li.dataset.c); mPalco.style.setProperty('--t', q.li.dataset.t);
  }
}

// ── Assinatura no rodapé ────────────────────────────────────
const cvFim = $('#assinatura'), fim = [...'VIRTUALL'].map(ch => ({ ch, b: ch === 'I' ? .42 : 1, ...mola(1) }));
function desenhaFim(t, dt) {
  const [ctx, W, H, r] = telaDe(cvFim), gap = Math.max(4, W * .007), larg = W - gap * 7;
  const perto = mouse.ok && mouse.y > r.top - 60 && mouse.y < r.bottom + 60;
  fim.forEach((c, i) => {
    let alvo = pausado ? 1 : 1 + .34 * Math.sin(t * 1.15 + i * .9);
    if (perto && MOV) alvo += 1.7 * Math.exp(-(((mouse.x - r.left - (c.x ?? 0)) / (W * .1)) ** 2));
    puxa(c, alvo * c.b, dt);
  });
  const soma = fim.reduce((s, c) => s + Math.max(.1, c.v), 0); let x = 0;
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#FFB400'; ctx.beginPath();
  fim.forEach(c => { const w = Math.max(.1, c.v) / soma * larg; letra(ctx, c.ch, x, H * .015, w, H * .97); c.x = x + w / 2; x += w + gap; });
  ctx.fill();
}

// ── Relógio único: só trabalha no que está na tela ──────────
const vendo = new Set();
const cenas = new Map([[hero, desenhaHero], [listaM, desenhaMarcas], [mundos, desenhaMundos], [cvFim, desenhaFim]]);
const olho = new IntersectionObserver(xs => {
  xs.forEach(x => { if (x.isIntersecting) vendo.add(x.target); else vendo.delete(x.target); });
  rodar();
}, { rootMargin: '4% 0px' });
cenas.forEach((_, el) => olho.observe(el));

function rodar() {
  const heroVivo = !pausado && !filme.open && vendo.has(hero);
  if (heroVivo) video.play().catch(() => {}); else video.pause();
  vivos.forEach(v => {
    if ((pausado && !v.dataset.tocando) || filme.open || !naTela.has(v.parentElement)) { v.pause(); return; }
    if (!v.src) { v.muted = true; v.src = v.dataset.src; }
    v.play().catch(() => {});
  });
}
const botoes = $$('.pausa');
const rotulos = () => botoes.forEach(b => { b.textContent = pausado ? 'Animar' : 'Pausar movimento'; b.hidden = false; });
botoes.forEach(b => b.addEventListener('click', () => { pausado = !pausado; document.documentElement.classList.toggle('pausado', pausado); if (pausado) Som.parar(); rotulos(); rodar(); }));
document.addEventListener('som', rodar);
video.muted = true; rotulos(); pintar();
document.fonts.load('850 40px Archivo').then(medeMarcas, medeMarcas);
let larguraAntes = innerWidth;
addEventListener('resize', () => { if (innerWidth !== larguraAntes) { larguraAntes = innerWidth; medeMarcas(); } quadro = -1; });

let antes = 0;
function quadroAQuadro(ms) {
  const t = ms / 1000, dt = Math.min(.033, t - antes || .016); antes = t;
  cenas.forEach((f, el) => { if (vendo.has(el) && (MOV || el === hero || el === cvFim)) f(t, dt); });
  requestAnimationFrame(quadroAQuadro);
}
requestAnimationFrame(quadroAQuadro);
})();
