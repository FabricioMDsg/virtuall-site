// Medição de visitas e de contatos (Google Analytics 4).
// Só conta no site publicado. Não envia nome, mensagem nem respostas do briefing: só qual botão foi usado.
(() => {
const ID = 'G-XXXXXXXXXX';
if (!/^(www\.)?virtuall-vfx\.com$/.test(location.hostname) || ID.includes('XXXX')) return;

// Quem não quer ser contado fica de fora, e a escolha vale para as próximas visitas.
const ler = () => { try { return localStorage.getItem('medicao'); } catch { return null; } };
const gravar = v => { try { localStorage.setItem('medicao', v); } catch {} };
const recusar = () => {
  gravar('nao');
  window['ga-disable-' + ID] = true;
  document.cookie.split('; ').map(c => c.split('=')[0]).filter(n => /^_ga/.test(n)).forEach(n => {
    for (const d of ['', '; domain=virtuall-vfx.com', '; domain=.virtuall-vfx.com']) document.cookie = n + '=; max-age=0; path=/' + d;
  });
};
const estado = document.getElementById('medicaoEstado'), troca = document.getElementById('medicaoTroca');
if (troca) {
  const pintar = () => {
    const fora = ler() === 'nao';
    estado.textContent = fora ? 'Este navegador não está sendo contado.' : 'Este navegador está sendo contado.';
    troca.textContent = fora ? 'Voltar a contar' : 'Não contar minhas visitas';
    troca.hidden = false;
  };
  troca.addEventListener('click', () => { if (ler() === 'nao') { gravar('ok'); location.reload(); } else { recusar(); pintar(); } });
  pintar();
}
if (ler() === 'nao') return;
if (!ler() && !troca) {
  const aviso = document.createElement('aside');
  aviso.className = 'aviso'; aviso.setAttribute('aria-label', 'Aviso de privacidade');
  aviso.innerHTML = '<p>Contamos as visitas com cookies do Google Analytics, sem anúncios. <a href="/privacidade/">Saiba mais</a></p><div><button type="button" data-v="nao">Não contar</button><button type="button" data-v="ok">Entendi</button></div>';
  aviso.addEventListener('click', ev => {
    const v = ev.target.dataset.v;
    if (!v) return;
    if (v === 'nao') recusar(); else gravar('ok');
    aviso.remove();
  });
  document.body.append(aviso);
}

window.dataLayer = window.dataLayer || [];
window.gtag = function () { dataLayer.push(arguments); };
gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
gtag('js', new Date());
gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 15552000 });
const s = document.createElement('script');
s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
document.head.append(s);

const enviar = nome => gtag('event', nome, { transport_type: 'beacon' });
document.addEventListener('click', ev => {
  const a = ev.target.closest('a[href]');
  if (!a) return;
  if (a.id === 'bMail') enviar('briefing_email');
  else if (a.href.startsWith('https://wa.me/')) enviar('clique_whatsapp');
  else if (a.href.startsWith('mailto:')) enviar('clique_email');
});
// O briefing avisa quando a pessoa começa e quando manda pelo WhatsApp.
const brief = document.getElementById('brief');
if (brief) {
  brief.addEventListener('change', () => enviar('briefing_inicio'), { once: true });
  document.addEventListener('briefing-whatsapp', () => enviar('briefing_whatsapp'));
}
})();
