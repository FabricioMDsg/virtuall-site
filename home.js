// WhatsApp já abre com mensagem pronta.
const WA = 'https://wa.me/5548991111727?text=' +
  encodeURIComponent('Olá, VirtuAll! Vim pelo site e quero falar sobre um projeto.');
document.querySelectorAll('[data-wa]').forEach(a => { a.href = WA; a.target = '_blank'; a.rel = 'noopener'; });

// Menu do celular
const menu = document.getElementById('menu'), menuBtn = document.getElementById('menuBtn');
const abrirMenu = sim => {
  menu.classList.toggle('aberto', sim);
  menuBtn.setAttribute('aria-expanded', sim);
  menuBtn.textContent = sim ? 'Fechar' : 'Menu';
};
const menuAberto = () => menu.classList.contains('aberto');
menuBtn.addEventListener('click', () => abrirMenu(!menuAberto()));
menu.addEventListener('click', ev => { if (ev.target.closest('a')) abrirMenu(false); });
document.addEventListener('click', ev => { if (menuAberto() && !ev.target.closest('.nav')) abrirMenu(false); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && menuAberto()) { abrirMenu(false); menuBtn.focus(); } });

// ── Briefing em etapas ─────────────────────────────────────
// Uma pergunta por tela, e só as que fazem sentido para o projeto escolhido.
// Nada é gravado: as respostas viram uma mensagem no WhatsApp ou no e-mail do próprio cliente.
const form = document.getElementById('brief');
const secao = document.getElementById('projeto');
const telas = [...form.querySelectorAll('fieldset')];
const abas = [...form.querySelectorAll('.prog button')];
const bBack = document.getElementById('bBack'), bNext = document.getElementById('bNext'), bSend = document.getElementById('bSend'), bMail = document.getElementById('bMail');
const dur = document.getElementById('dur'), durOut = document.getElementById('durOut'), loopOpt = document.getElementById('loopOpt');
const DURACOES = ['Até 6 s', '10 s', '15 s', '30 s', '1 min', '2 min', '3 min +'];
let telaAtual = telas[0], durVista = false;

// Prazo, qualidade e preço: só dois cabem. O terceiro toque troca o mais antigo.
let prioridades = [];
const ACORDOS = {
  'Preço': 'Rápido e bem-feito: o investimento sobe, porque seu projeto passa na frente na agenda.',
  'Prazo': 'Bem-feito e dentro da verba: o prazo fica mais longo, para caber na agenda com calma.',
  'Qualidade': 'Rápido e econômico: a peça fica mais simples, com menos 3D e menos detalhes de finalização.',
};

const lista = n => [...form.querySelectorAll(`[name="${n}"]:checked`)].map(i => i.value);
const marcados = n => lista(n).join(', ');
const texto = n => form.elements[n].value.trim();
const quer = p => lista('peca').includes(p);

// Evento corporativo já diz onde passa, mapping também: cada um tem a sua pergunta.
function ativa(id) {
  if (id === 'painel') return quer('Evento corporativo');
  if (id === 'mapping') return quer('Video mapping');
  if (id === 'tela') return !lista('peca').length || lista('peca').some(p => p !== 'Evento corporativo' && p !== 'Video mapping');
  return true;
}
const roteiro = () => telas.filter(t => ativa(t.dataset.id));

const cede = () => prioridades.length === 2 ? Object.keys(ACORDOS).find(k => !prioridades.includes(k)) : '';
const valorDur = () => marcados('durAlt') || (durVista ? DURACOES[dur.value] : '');
const respostas = () => [
  ['peca', 'Projeto', marcados('peca')],
  ['estilo', 'Estilo', marcados('estilo')],
  ['tela', 'Onde vai passar', marcados('tela')],
  ['painel', 'Formato da tela', marcados('painel')],
  ['mapping', 'Projeção', marcados('mapping')],
  ['duracao', 'Duração', valorDur()],
  ['prioridade', 'Prioridades', prioridades.join(' e ') + (cede() ? ` (flexível em ${cede().toLowerCase()})` : '')],
  ['prazo', 'Prazo', marcados('prazo')],
  ['material', 'Já tem', marcados('material')],
  ['verba', 'Investimento', marcados('verba')],
].filter(([id, , v]) => v && ativa(id));

function atualizar() {
  const itens = respostas().map(([, k, v]) => {
    const d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = k; dd.textContent = v; d.append(dt, dd); return d;
  });
  document.getElementById('ficha').replaceChildren(...itens);
  document.getElementById('fichaVazia').hidden = itens.length > 0;
  form.querySelector('[data-id="tela"] legend').textContent =
    quer('Evento corporativo') ? 'Além do evento, onde vai passar?' : quer('Video mapping') ? 'Além da projeção, onde vai passar?' : 'Onde vai passar?';
  loopOpt.hidden = !(quer('Evento corporativo') || quer('Video mapping'));
  if (loopOpt.hidden) loopOpt.firstElementChild.checked = false;
  durOut.textContent = { 'Loop contínuo': 'Loop', 'Ainda não sei': 'A definir' }[marcados('durAlt')] || DURACOES[dur.value];
  dur.style.setProperty('--p', dur.value / dur.max * 100 + '%');
  form.querySelectorAll('[name="prioridade"]').forEach(i => {
    i.checked = prioridades.includes(i.value);
    i.parentElement.classList.toggle('cede', i.value === cede());
  });
  document.getElementById('prioMsg').textContent = cede() ? ACORDOS[cede()]
    : prioridades.length ? 'Agora escolha a segunda.' : 'Os três juntos não cabem no mesmo projeto. Quais dois pesam mais?';
  progresso();
}
function progresso() {
  const r = roteiro(), cap = +telaAtual.dataset.cap;
  abas.forEach((a, i) => {
    const grupo = r.filter(t => +t.dataset.cap === i);
    a.style.setProperty('--f', (i < cap ? 100 : i > cap ? 0 : (grupo.indexOf(telaAtual) + 1) / grupo.length * 100) + '%');
    if (i === cap) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
  });
}
function ir(tela, focar = true) {
  if (!tela) return;
  telaAtual = tela;
  telas.forEach(t => { t.hidden = t !== telaAtual; });
  if (telaAtual.dataset.id === 'duracao') durVista = true;
  const r = roteiro(), n = r.indexOf(telaAtual);
  document.getElementById('bNota').hidden = !telaAtual.querySelector('.opts');
  bBack.hidden = n === 0;
  bNext.hidden = n === r.length - 1;
  bSend.hidden = bMail.hidden = !bNext.hidden;
  atualizar();
  if (!focar) return;
  telaAtual.querySelector('legend').focus({ preventScroll: true });
  if (form.getBoundingClientRect().top < 0) form.scrollIntoView();
}
const andar = d => { const r = roteiro(); ir(r[r.indexOf(telaAtual) + d]); };
abas.forEach((a, i) => a.addEventListener('click', () => ir(roteiro().find(t => +t.dataset.cap === i))));
bBack.addEventListener('click', () => andar(-1));
bNext.addEventListener('click', () => andar(1));
// Escolha única com toque ou mouse já avança. No teclado, não: as setas trocam a opção.
form.addEventListener('click', ev => {
  if (ev.target.type !== 'radio' || !ev.detail) return;
  const tela = telaAtual;
  setTimeout(() => { if (telaAtual === tela) andar(1); }, 280);
});
dur.addEventListener('input', () => {
  form.querySelectorAll('[name="durAlt"]').forEach(i => { i.checked = false; });
  dur.setAttribute('aria-valuetext', DURACOES[dur.value]); atualizar();
});
form.addEventListener('change', ev => {
  const e = ev.target;
  if (e.name === 'durAlt' && e.checked) form.querySelectorAll('[name="durAlt"]').forEach(i => { i.checked = i === e; });
  if (e.name === 'prioridade') prioridades = e.checked ? [...prioridades, e.value].slice(-2) : prioridades.filter(p => p !== e.value);
  if (e.name === 'estilo') {
    const cor = e.checked ? e : [...form.querySelectorAll('[name="estilo"]:checked')].at(-1);
    secao.style.setProperty('--c', cor ? cor.dataset.c : '');
    secao.style.setProperty('--t', cor ? cor.dataset.t : '');
  }
  atualizar();
});
// No WhatsApp os rótulos vão em negrito (*assim*); no e-mail, texto puro.
function resumo(b = '') {
  const nome = texto('nome'), empresa = texto('empresa');
  const linhas = [`Olá, VirtuAll! ${nome ? `Aqui é ${nome}${empresa ? `, da ${empresa}` : ''}. ` : ''}Montei um projeto no site e quero uma proposta.`, ''];
  if (!nome && empresa) linhas.push(`${b}Marca ou agência:${b} ${empresa}`);
  respostas().forEach(([, k, v]) => linhas.push(`${b}${k}:${b} ${v}`));
  if (texto('ref')) linhas.push(`${b}Referência:${b} ${texto('ref')}`);
  if (texto('obs')) linhas.push(`${b}Observações:${b} ${texto('obs')}`);
  return linhas.join('\n');
}
form.addEventListener('submit', ev => {
  ev.preventDefault();
  if (telaAtual.dataset.id !== 'contato') { andar(1); return; }
  const url = 'https://wa.me/5548991111727?text=' + encodeURIComponent(resumo('*'));
  // Botão, e não link: o endereço leva o nome e as respostas da pessoa, e o Analytics lê endereços de links.
  const a = document.createElement('button');
  a.type = 'button'; a.className = 'link'; a.textContent = 'Abrir de novo';
  a.addEventListener('click', () => window.open(url, '_blank', 'noopener'));
  document.dispatchEvent(new Event('briefing-whatsapp'));
  document.getElementById('bDone').replaceChildren('O resumo está no WhatsApp. Falta só você apertar enviar por lá. ', a);
  window.open(url, '_blank', 'noopener');
});
// Sem programa de e-mail configurado o link não abre nada, então o resumo também pode ser copiado.
bMail.addEventListener('click', () => {
  const quem = texto('empresa') || texto('nome');
  const corpo = resumo();
  const copiar = document.createElement('button');
  copiar.type = 'button'; copiar.className = 'link'; copiar.textContent = 'Copiar resumo';
  copiar.addEventListener('click', () => navigator.clipboard.writeText(corpo).then(
    () => { copiar.textContent = 'Resumo copiado'; }, () => { copiar.textContent = 'Não deu para copiar'; }));
  const end = document.createElement('span'); end.textContent = 'contato@virtuall-vfx.com';
  document.getElementById('bDone').replaceChildren('O resumo está no seu e-mail. Falta só enviar. Se nada abriu, copie e mande para ', end, '. ', copiar);
  bMail.href = 'mailto:contato@virtuall-vfx.com?subject=' + encodeURIComponent('Projeto pelo site' + (quem ? `: ${quem}` : ''))
    + '&body=' + encodeURIComponent(corpo.replace(/\n/g, '\r\n'));
});
form.hidden = false;
ir(telas[0], false);
