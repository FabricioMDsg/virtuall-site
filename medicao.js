// Medição de visitas e de contatos (Google Analytics 4).
// Só conta no site publicado. Não envia nome, mensagem nem respostas do briefing: só qual botão foi usado.
(() => {
const ID = 'G-XXXXXXXXXX';
if (!/^(www\.)?virtuall-vfx\.com$/.test(location.hostname) || ID.includes('XXXX')) return;
window.dataLayer = window.dataLayer || [];
window.gtag = function () { dataLayer.push(arguments); };
gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
gtag('js', new Date());
gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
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
