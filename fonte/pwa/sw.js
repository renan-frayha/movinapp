// Guarda o aplicativo inteiro no aparelho e se atualiza sozinho. Gerado: VERSAO e ARQUIVOS (caminho: impressão digital).
const VERSAO = '__V__', ARQUIVOS = __A__, CAIXA = 'movinapp-' + VERSAO, LISTA = 'lista-guardada', MARCA = 'formato-2';
const outras = async () => (await caches.keys()).filter(k => k.startsWith('movinapp-') && k !== CAIXA);
const digital = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 16);
// caixas da primeira geração do aplicativo, que dependia de um toque em "Atualizar"
const antigas = async () => { const r = []; for (const k of await outras()) if (!await (await caches.open(k)).match(MARCA)) r.push(k); return r; };

async function guarda() {
  const c = await caches.open(CAIXA), velhas = []; await c.put(MARCA, new Response('2'));
  for (const k of await outras()) { const v = await caches.open(k), l = await v.match(LISTA); if (l) velhas.push([v, await l.json()]); }
  const pega = async ([u, d]) => {
    if (await c.match(u)) return; // já baixado numa tentativa que a internet interrompeu
    for (const [v, l] of velhas) if (l[u] === d) { const r = await v.match(u); if (r) return c.put(u, r); } // não mudou: aproveita
    const r = await fetch(u + '?v=' + d, { cache: 'no-store' }); if (!r.ok) throw new Error(u);
    const b = await r.arrayBuffer(); if (await digital(b) !== d) throw new Error('incompleto ' + u);
    await c.put(u, new Response(b, { headers: { 'content-type': r.headers.get('content-type') || '' } }));
  };
  const fila = Object.entries(ARQUIVOS), braco = async () => { for (let x; (x = fila.shift());) await pega(x).catch(() => pega(x)); };
  await Promise.all(Array.from({ length: 6 }, braco)); await c.put(LISTA, new Response(JSON.stringify(ARQUIVOS)));
  if ((await antigas()).length) await self.skipWaiting();
}
async function musica(q, u) {
  const c = await caches.open('trilhas-movinapp'), a = await c.match(u.href); if (a) return a;
  const r = await fetch(u.href, { cache: 'no-store' }); if (r.status !== 200) return r;
  const b = await r.arrayBuffer(), nova = () => new Response(b, { headers: { 'content-type': 'audio/ogg' } });
  try { for (const k of await c.keys()) if (new URL(k.url).pathname === u.pathname) await c.delete(k); await c.put(u.href, nova()); } catch (e) {} // sem espaço: toca assim mesmo
  return nova();
}
self.addEventListener('install', e => e.waitUntil(guarda()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const recarrega = (await antigas()).length > 0;
  for (const k of await outras()) await caches.delete(k);
  await self.clients.claim();
  if (recarrega) for (const j of await self.clients.matchAll({ type: 'window' })) j.navigate(j.url).catch(() => {});
})()));
self.addEventListener('message', e => { if (e.data === 'trocar') self.skipWaiting(); });
self.addEventListener('periodicsync', e => { if (e.tag === 'atualizar') e.waitUntil(self.registration.update().catch(() => {})); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  if (/\.ogg$/.test(u.pathname)) return e.respondWith(musica(e.request, u)); // trilha: baixa uma vez e fica
  e.respondWith((async () => { const c = await caches.open(CAIXA), a = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }); return a || fetch(e.request); })());
});
