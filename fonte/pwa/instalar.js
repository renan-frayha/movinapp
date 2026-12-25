// Instalação no aparelho, uso sem internet e aviso de versão nova.
const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ua = navigator.userAgent, IOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), DENTRO = /Instagram|FBAN|FBAV|FB_IAB|Line\/|TikTok|musical_ly|; wv\)/.test(ua), CEL = IOS || /Android/.test(ua);
const CH = 'movinapp-instalar', el = (t, a = {}, ...f) => { const [n, ...c] = t.split('.'), e = document.createElement(n); if (c.length) e.className = c.join(' '); for (const k in a) k.startsWith('on') ? e.addEventListener(k.slice(2), a[k]) : e.setAttribute(k, a[k]); e.append(...f.flat().filter(Boolean)); return e; };
const svg = d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = d; return s; };
const COMPARTILHAR = '<path d="M12 15V3M8 6.5 12 3l4 3.5M7 10H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-1"/>', MAIS = '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>', MENU = '<path d="M12 5.5v.01M12 12v.01M12 18.5v.01" stroke-width="3.4"/>', BAIXAR = '<path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 20h14"/>', FECHAR = '<path d="m6 6 12 12M18 6 6 18"/>', FEITO = '<path d="m5 12.5 4.5 4.5L19 7.5"/>';
let convite = null, cartao = null, fora = false;
const adiado = () => { try { return +localStorage.getItem(CH) > Date.now(); } catch { return false; } };

const adia = dias => { try { localStorage.setItem(CH, Date.now() + dias * 864e5); } catch {} fora = true; tira(); };

function passos() { // o que a pessoa vê quando o navegador não oferece o botão pronto
  if (DENTRO) return [[MENU, 'Toque no menu desta janela, no canto da tela.'], [COMPARTILHAR, IOS ? 'Escolha abrir no Safari.' : 'Escolha abrir no Chrome.'], [BAIXAR, 'Na página aberta, toque em Instalar.']];
  if (IOS) return [[COMPARTILHAR, 'Toque em Compartilhar, na barra do navegador.'], [MAIS, 'Role a lista e toque em Adicionar à Tela de Início.'], [FEITO, 'Confirme em Adicionar. O MovinApp aparece junto dos seus aplicativos.']];
  return [[MENU, 'Abra o menu do navegador.'], [BAIXAR, 'Toque em Instalar aplicativo ou Adicionar à tela inicial.'], [FEITO, 'Confirme. O MovinApp aparece junto dos seus aplicativos.']];
}
function guia() {
  const d = el('dialog.inst-guia', { 'aria-labelledby': 'inst-t' }, el('button.sbt.inst-x', { type: 'button', 'aria-label': 'Fechar', title: 'Fechar', onclick: () => d.close() }, svg(FECHAR)), el('h2', { id: 'inst-t' }, 'Instalar em três toques'), el('ol', {}, passos().map(([i, t]) => el('li', {}, el('i', {}, svg(i)), el('span', {}, t)))), el('button.pri', { type: 'button', onclick: () => d.close() }, 'Entendi'));
  d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal();
}
async function instalar() {
  if (!convite) return guia();
  const c = convite; convite = null; c.prompt(); const { outcome } = await c.userChoice; if (outcome === 'accepted') adia(365); else adia(14);
}
const tira = () => { cartao?.remove(); cartao = null; };
function poe() { // aparece na aba Treinar, logo abaixo da escolha do momento do dia
  const onde = document.querySelector('.horas'); if (!onde || instalado() || fora || adiado() || !(convite || CEL)) return tira();
  if (cartao?.isConnected) return;
  cartao = el('section.inst', { 'aria-label': 'Instalar o aplicativo' }, el('img', { src: 'icones/192.png', alt: '', width: 56, height: 56 }), el('div', {}, el('b', {}, 'Leve o MovinApp com você'), el('span', {}, 'Abre em tela cheia e funciona sem internet.')), el('div.inst-ac', {}, el('button.pri', { type: 'button', onclick: instalar }, svg(BAIXAR), 'Instalar'), el('button.lk', { type: 'button', onclick: () => adia(14) }, 'Agora não')));
  onde.after(cartao);
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; tira(); poe(); });
addEventListener('appinstalled', () => { convite = null; adia(365); navigator.storage?.persist?.(); });
new MutationObserver(poe).observe(document.getElementById('tela'), { childList: true }); poe();
if (instalado()) navigator.storage?.persist?.();

if ('serviceWorker' in navigator) addEventListener('load', async () => {
  const r = await navigator.serviceWorker.register('sw.js').catch(() => null); if (!r) return;
  const tinha = !!navigator.serviceWorker.controller; let trocou = false;
  const avisa = w => { if (!tinha || document.querySelector('.inst-nova')) return; document.body.append(el('div.inst-nova', { role: 'status' }, el('span', {}, 'Versão nova pronta.'), el('button', { type: 'button', onclick: () => { trocou = true; w.postMessage('trocar'); } }, 'Atualizar'))); };
  if (r.waiting) avisa(r.waiting);
  r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => w.state === 'installed' && avisa(w)); });
  navigator.serviceWorker.addEventListener('controllerchange', () => trocou && location.reload());
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && r.update().catch(() => {}));
});
