// Guarda o aplicativo inteiro no aparelho para abrir sem internet. Gerado: VERSAO e ARQUIVOS.
const VERSAO = '__V__', ARQUIVOS = __A__, CAIXA = 'movinapp-' + VERSAO;
self.addEventListener('install', e => e.waitUntil(caches.open(CAIXA).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('movinapp-') && x !== CAIXA).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'trocar') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => { const c = await caches.open(CAIXA), a = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }); return a || fetch(e.request); })());
});
