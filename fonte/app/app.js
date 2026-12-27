import { espelhar } from './poses.js';
import { MOVIMENTOS } from './movimentos.js';
import { criarTrilha, FAIXAS, NOME, planoDe, naBatida, compasso } from './trilha.js';
import { SEQUENCIAS } from './sequencias.js';
import { FAMILIAS, MOMENTOS, ORIGENS, PESQUISA, REGIOES, NIVEIS, FICHAS, SEQ_INFO, SEQ_PROPRIAS } from './conteudo.js';

const $ = id => document.getElementById(id), tela = $('tela');
const por = l => Object.fromEntries(l.map(x => [x.id, x]));
const MOV = Object.fromEntries(MOVIMENTOS.map(m => [m.id, { ...m, ...FICHAS[m.id], q: m.q, dica: m.dica }])), TODOS = MOVIMENTOS.map(m => MOV[m.id]);
const FAM = por(FAMILIAS), HORA = por(MOMENTOS), ORI = por(ORIGENS), SEQS = [...SEQUENCIAS, ...SEQ_PROPRIAS], SEQ = por(SEQS);
const cor = m => FAM[m.fam].cor;

// ---------- peças ----------
const IC = { nota: 'M9 18.200V6l10-2.200v12.200M9 18.200a2.700 2.700 0 1 1-5.400 0 2.700 2.700 0 0 1 5.400 0zM19 16a2.700 2.700 0 1 1-5.400 0 2.700 2.700 0 0 1 5.400 0z', corpo: 'M12 2.8a2.600 2.600 0 1 1 0 5.200 2.600 2.600 0 0 1 0-5.200zM5.500 11.500c4 1 9 1 13 0M10 12.200V16l-1.500 5.200M14 12.200V16l1.500 5.200M10 16h4', treinar: 'M7 4.5v15l12.5-7.5z', movimentos: 'M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z', estudar: 'M12 6.5C10 5 7 4.6 3.5 5v13.5c3.500-.4 6.500 0 8.500 1.500 2-1.500 5-1.900 8.500-1.500V5C17 4.600 14 5 12 6.500zM12 6.500V20', volta: 'M15 5l-7 7 7 7', fecha: 'M6 6l12 12M18 6L6 18', salvo: 'M6.500 4h11v16.500L12 16.500l-5.500 4z', girar: 'M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z', voz: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11', mudo: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5', pausa: 'M8 5v14M16 5v14', ant: 'M18 5.500v13L8.500 12zM6 5.500v13', prox: 'M6 5.500v13l9.500-6.500zM18 5.500v13', lista: 'M8.500 6.500H20M8.500 12H20M8.500 17.500H20M4 6.500h.01M4 12h.01M4 17.500h.01', sol: 'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400', lua: 'M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z', feito: 'M5 12.500l4.500 4.500L19 7.500', busca: 'M11 4.500a6.500 6.500 0 1 1 0 13 6.500 6.500 0 0 1 0-13zM16 16l4.500 4.500', abre: 'M6 9.500l6 6 6-6', refaz: 'M4 12a8 8 0 1 0 2.500-5.800M4 3v4.500h4.500' };
function ic(n) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', IC[n]); if (['treinar', 'ant', 'prox'].includes(n)) p.setAttribute('fill', 'currentColor'); s.append(p); return s; }
function h(tag, p = {}, ...f) {
  const [t, ...cl] = tag.split('.'), o = document.createElement(t); if (cl.length) o.className = cl.join(' ');
  for (const [k, v] of Object.entries(p || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) o[k] = v; else if (k === 'c') o.style.setProperty('--c', v); else o.setAttribute(k, v === true ? '' : v); }
  o.append(...f.flat(9).filter(x => x != null && x !== false)); return o;
}
const marca = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 64 64'); s.setAttribute('class', 'logo'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<rect width="64" height="64" rx="18" class="lf"/><path d="M13 48V37a8.500 8.500 0 0 1 17 0v11M30 37a10.500 10.500 0 0 1 21 0v11" class="lm"/><circle cx="21.500" cy="17" r="5.500" class="lp"/>'; return s; };
const botao = (icone, nome, fn, p = {}) => h('button.sbt', { type: 'button', title: nome, 'aria-label': nome, onclick: fn, ...p }, ic(icone));
const arqFoto = id => `${G.corpo === 'escuro' ? 'me' : 'm'}/${id}.webp`;
const foto = (id, larga) => h('img', { src: arqFoto(id), 'data-foto': id, alt: '', width: 440, height: 440, loading: larga ? 'eager' : 'lazy', decoding: 'async' });
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`, relog = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const sec = (t, sub, ...f) => h('section.sec', {}, h('h2', {}, t), sub && h('p', {}, sub), ...f);
const linha = m => h('a.lin', { href: '#mov-' + m.id, c: cor(m) }, h('div.ft', {}, foto(m.id)), h('div', {}, h('b', {}, m.nome), h('span', {}, m.reg.map(r => REGIOES[r]).join(', '))));
const mini = m => h('a.cz', { href: '#mov-' + m.id, c: cor(m) }, h('div.t', {}, h('h3', {}, m.nome)), foto(m.id));

// ---------- guardado neste aparelho ----------
let G = { salvos: [], feitos: {}, voz: true, dias: [], tema: '', corpo: '', parado: null, som: { on: true, vol: .8, faixa: {} } }; try { G = { ...G, ...JSON.parse(localStorage.getItem('movimento') || '{}') }; } catch (e) {}
const guardar = () => { try { localStorage.setItem('movimento', JSON.stringify(G)); } catch (e) {} };
const faz = t => { const d = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return d < 1 ? 'Feita hoje' : d === 1 ? 'Feita ontem' : `Feita há ${d} dias`; };

const hoje0 = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// ---------- claro e noturno ----------
const escuro = matchMedia('(prefers-color-scheme: dark)'), noite = () => G.tema ? G.tema === 'noite' : escuro.matches;
function tema() { document.documentElement.dataset.tema = noite() ? 'noite' : 'dia'; document.querySelector('meta[name=theme-color]').content = noite() ? '#0f2230' : '#eaf2f0'; cena?.noite(noite()); document.documentElement.dataset.corpo = G.corpo === 'escuro' ? 'escuro' : 'claro'; cena?.tom(G.corpo === 'escuro' ? noite() ? 'escuroNoite' : 'escuro' : 'claro'); }
escuro.addEventListener('change', tema);
// cor do boneco: vale para o 3D e para as miniaturas de todas as telas
function botaoCorpo() { const b = botao('corpo', '', () => { G.corpo = G.corpo === 'escuro' ? 'claro' : 'escuro'; guardar(); tema(); document.querySelectorAll('img[data-foto]').forEach(i => { i.src = arqFoto(i.dataset.foto); }); ver(); }), ver = () => { b.title = G.corpo === 'escuro' ? 'Usar boneco claro' : 'Usar boneco escuro'; b.setAttribute('aria-label', b.title); }; ver(); return b; }
function botaoTema() { const b = botao('sol', '', () => { G.tema = noite() ? 'dia' : 'noite'; guardar(); tema(); ver(); }), ver = () => { b.title = noite() ? 'Usar cores claras' : 'Usar cores noturnas'; b.setAttribute('aria-label', b.title); b.replaceChildren(ic(noite() ? 'sol' : 'lua')); }; ver(); return b; }

// ---------- trilha sonora ----------
const trilha = criarTrilha(); trilha.volume(G.som.vol);
let audio; const somAberto = () => { try { audio ??= new AudioContext(); audio.resume(); trilha.liga(audio); } catch (e) {} };
const famSeq = sq => SEQ_INFO[sq.id]?.fam || MOV[sq.itens[0].m].fam, faixasDe = sq => G.som.faixa[sq.id] ? [G.som.faixa[sq.id]] : planoDe(sq, famSeq(sq));
const nomes = l => [...new Set(l)].map(x => NOME[x].nome).join(', ').replace(/, ([^,]*)$/, ' e $1');
function folhaTrilha(sq, muda) { // liga, volume e escolha da faixa
  const treinando = () => S.run && !!$('treino'), lista = h('ul'), chave = h('button.tri-chave', { type: 'button', role: 'switch', onclick: () => { G.som.on = !G.som.on; guardar(); ver(); muda?.(); } }, h('b', {}, 'Música no treino'), h('i')), vol = h('input', { type: 'range', min: 0, max: 100, value: Math.round(G.som.vol * 100), 'aria-label': 'Volume da música', oninput: () => { G.som.vol = vol.value / 100; trilha.volume(G.som.vol); guardar(); } });
  const d = h('dialog.tri', { 'aria-label': 'Trilha sonora', onclick: e => { if (e.target === d) d.close(); } }, h('div.dt', {}, h('h2', {}, 'Trilha'), botao('fecha', 'Fechar', () => d.close())), h('div.tri-topo', {}, chave, h('label.tri-vol', {}, ic('voz'), vol)), lista);
  const escolhe = id => { if (id) G.som.faixa[sq.id] = id; else delete G.som.faixa[sq.id]; guardar(); ver(); if (treinando()) muda?.(); else { muda?.(); somAberto(); trilha.previa(id || faixasDe(sq)[0]); } };
  const item = (id, t, sub) => h('li', {}, h('button.tri-f', { type: 'button', 'aria-pressed': String((G.som.faixa[sq.id] || '') === id), onclick: () => escolhe(id) }, h('b', {}, t), h('span', {}, sub)));
  function ver() { chave.setAttribute('aria-checked', G.som.on); lista.replaceChildren(item('', 'Indicada para este treino', nomes(planoDe(sq, famSeq(sq)))), ...FAIXAS.map(f => item(f.id, f.nome, f.estilo))); }
  ver(); d.addEventListener('close', () => { if (!treinando()) trilha.cala(.4); d.remove(); }); document.body.append(d); d.showModal();
}
function secTrilha(sq) {
  const t = h('p'), bt = h('button.pil.tri-ouvir', { type: 'button', onclick: () => { if (trilha.tocando()) { trilha.cala(.3); ver(); } else { somAberto(); bt.textContent = 'Carregando'; const f = faixasDe(sq)[0]; trilha.refaz = () => bt.isConnected && trilha.previa(f).then(ver); trilha.previa(f).then(ok => ok ? ver() : setTimeout(() => { if (!trilha.tocando() && bt.isConnected) bt.textContent = 'Sem internet para baixar'; }, 9000)); } } });
  const ver = () => { const l = faixasDe(sq); t.textContent = `${nomes(l)}. ${[...new Set(l)].map(x => NOME[x].estilo).join('; ')}. A música cresce com o treino e respira nas trocas.`; bt.textContent = trilha.tocando() ? 'Parar' : 'Ouvir'; };
  ver(); return h('section.sec', {}, h('h2', {}, 'Trilha'), t, h('div.quebra', { style: 'margin-top:12px;align-items:center' }, bt, h('button.lk', { type: 'button', onclick: () => folhaTrilha(sq, ver) }, 'Trocar música')));
}

// ---------- duração das sequências ----------
const PREPARO = 5, TROCA = 4, ciclo = m => m.q.reduce((s, k) => s + k.d, 0);
const etapasDe = sq => Array.from({ length: sq.voltas || 1 }, (_, v) => sq.itens.flatMap((it, n) => { const m = MOV[it.m]; return Array.from({ length: m.lados || 1 }, (_, l) => ({
  m, n, l, v, reps: it.reps, vista: l ? [-m.vista[0], m.vista[1], m.vista[2]] : m.vista, porRep: it.reps ? ciclo(m) / m.reps : 0,
  seg: it.seg || (sq.modo === 'tempo' ? it.reps * ciclo(m) / m.reps : 0), q: l ? m.q.map(k => ({ ...k, pose: espelhar(k.pose) })) : m.q
})); }).concat(sq.descanso && v < sq.voltas - 1 ? { m: { ...MOV.crianca, nome: 'Descanso', reg: [], apoio: [], dica: 'Solte os ombros e respire. A próxima volta vem em seguida.' }, n: -1, l: 0, v, vista: MOV.crianca.vista, porRep: 0, seg: sq.descanso, q: MOV.crianca.q } : [])).flat();
const dura = sq => { if (sq.modo === 'rodadas') return `${sq.min} min`; const e = etapasDe(sq), misto = sq.itens.some(x => x.reps), s = Math.round(e.reduce((a, x) => a + x.seg + (misto ? TROCA : 0), 0)); return misto ? `cerca de ${Math.ceil(s / 60)} min` : s % 60 ? `${Math.floor(s / 60)}min${String(s % 60).padStart(2, '0')}` : `${s / 60} min`; };
const formato = sq => sq.modo === 'rodadas' ? `Quantas rodadas couberem em ${sq.min} minutos, ${sq.itens.every(x => x.reps === sq.itens[0].reps) ? `com ${sq.itens[0].reps} repetições de cada movimento` : 'com as repetições indicadas em cada movimento'}.` : sq.voltas ? `${sq.voltas} voltas${sq.descanso ? `, com ${sq.descanso} segundos de descanso entre elas` : ''}.` : null;
const medidaItem = (sq, x) => x.reps ? `${x.reps} vezes${MOV[x.m].lados > 1 ? ' por lado' : ''}` : `${x.seg} s${MOV[x.m].lados > 1 ? ' por lado' : ''}`;
const cartaz = (sq, larga) => h('a.cz' + (larga ? '.larga' : ''), { href: '#seq-' + sq.id, c: FAM[SEQ_INFO[sq.id].fam].cor }, h('div.t', {}, h('h3', {}, sq.nome), h('span', {}, `${dura(sq)}, ${NIVEIS[SEQ_INFO[sq.id].nivel].toLowerCase()}`), G.feitos[sq.id] && h('span', {}, faz(G.feitos[sq.id]))), foto(sq.capa));

// ---------- palco 3D (carrega depois da página, sem travar) ----------
let cena = null, falhou = false;
const carregar = import('./cena.js').then(m => m.criarCena()).then(c => { cena = c; tema(); document.body.dataset.pronto = 1; return c; }).catch(e => { falhou = true; console.error(e); });
function palco(id, m, prepara, extra) {
  const box = h('div.palco', { c: m ? cor(m) : null }, extra), im = foto(id, true); im.classList.add('espera'); box.prepend(im);
  const nota = h('p.aviso', { role: 'status' }, 'Preparando o corpo em 3D'); box.append(nota);
  carregar.then(c => { if (!c) { nota.textContent = 'O corpo em 3D não carregou. Recarregue a página.'; return; } if (!box.isConnected) return; im.remove(); if (box.closest('.treino, .hoje')) nota.remove(); nota.textContent = 'Arraste para girar'; setTimeout(() => nota.remove(), 3500); prepara(c, box); });
  return box;
}
const girar = () => { const b = botao('girar', 'Mudar o ângulo', () => { if (cena) { const n = cena.virar(); b.title = 'Mudar o ângulo, agora: ' + n; b.setAttribute('aria-label', b.title); } }); return b; };
// nomes dos músculos ligados ao corpo por uma linha
function legendas(box) {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), itens = {}; svg.setAttribute('class', 'legl'); svg.setAttribute('aria-hidden', 'true'); box.append(svg);
  return (l, w, H) => { let ocup = []; l.forEach((p, i) => {
    let o = itens[p.r]; if (!o) { o = itens[p.r] = { t: h('span.leg', { 'aria-hidden': 'true' }, REGIOES[p.r]), l: document.createElementNS(NS, 'line'), c: document.createElementNS(NS, 'circle') }; o.c.setAttribute('r', 4); svg.append(o.l, o.c); box.append(o.t); o.w = o.t.offsetWidth; o.d = p.d; }
    const x = o.d > 0 ? w - o.w - 14 : 14, y = i && ocup[0] + o.w + 36 > w ? 110 : 72; ocup.push(o.w); o.t.style.transform = `translate(${x}px,${y}px)`;
    const lx = o.d > 0 ? x + 14 : x + o.w - 14; o.l.setAttribute('x1', lx); o.l.setAttribute('y1', y + 30); o.l.setAttribute('x2', p.x); o.l.setAttribute('y2', p.y); o.c.setAttribute('cx', p.x); o.c.setAttribute('cy', p.y);
  }); };
}
const mostra = m => c => { c.margem([.86, .66, -.86]); c.toque('pan-y'); c.mostrar(m.q, m.vista, m.reg, m.apoio); };

// ---------- Treinar ----------
const seqDe = id => SEQ[id] || (id?.startsWith('so_') && MOV[id.slice(3)] ? { id, nome: MOV[id.slice(3)].nome, modo: 'tempo', capa: id.slice(3), itens: [{ m: id.slice(3), seg: 45 }] } : null);
function semana() {
  const n = new Date(), seg = new Date(n.getFullYear(), n.getMonth(), n.getDate() - (n.getDay() + 6) % 7), dias = Array.from({ length: 7 }, (_, i) => hoje0(new Date(seg.getFullYear(), seg.getMonth(), seg.getDate() + i))), f = dias.filter(d => G.dias.includes(d)).length, NM = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];
  return h('section.sec.semana', {}, h('h2', {}, 'Sua semana'), h('p', {}, f ? `Você se moveu em ${plural(f, 'dia', 'dias')}.` : 'Termine uma sequência e o dia fica marcado aqui.'),
    h('ol', {}, dias.map((d, i) => { const ok = G.dias.includes(d); return h('li', { class: (ok ? 'ok' : '') + (d === hoje0() ? ' hj' : ''), 'aria-label': NM[i] + (ok ? ', feito' : '') }, h('i', {}, ok && ic('feito')), h('span', { 'aria-hidden': 'true' }, NM[i].slice(0, 3))); })));
}
let horaEscolhida = null;
function agora() { const n = new Date().getHours(); return [...MOMENTOS].reverse().find(x => x.das <= n) || HORA.noite; }
function pTreinar() {
  let destaque = MOV[SEQ[(HORA[horaEscolhida] || agora()).seq].capa];
  const mostraCapa = c => { const m = destaque; c.margem([.9, .92, -.74]); c.toque('pan-y'); c.mostrar(matchMedia('(prefers-reduced-motion: reduce)').matches ? [{ d: 1, pose: m.q[m.capa].pose }] : m.q, m.vista, m.reg, m.apoio); };
  const tx = h('div.tx'), acoes = h('div.acoes'), box = palco(destaque.id, null, (c, b) => { c.montar(b); mostraCapa(c); });
  const hoje = h('section.hoje', {}, h('div.marca', {}, marca(), h('b', {}, 'MovinApp'), botaoCorpo(), botaoTema()), tx, box, acoes);
  const pilulas = MOMENTOS.map(x => h('button.pil', { type: 'button', onclick: () => escolher(x) }, x.nome));
  function escolher(x) {
    horaEscolhida = x.id; pilulas.forEach((p, i) => p.setAttribute('aria-pressed', MOMENTOS[i] === x)); requestAnimationFrame(() => { const p = pilulas[MOMENTOS.indexOf(x)], f = p.parentElement; if (f) f.scrollLeft = p.offsetLeft - f.offsetLeft - 20; }); const sq = SEQ[x.seq];
    const m = MOV[sq.capa]; destaque = m;
    tx.replaceChildren(h('h1', { tabindex: -1 }, x.nome), h('p', {}, x.faz)); hoje.style.setProperty('--c', FAM[SEQ_INFO[sq.id].fam].cor);
    acoes.replaceChildren(h('a.pri', { href: '#fazer-' + sq.id }, ic('treinar'), 'Começar', h('span', {}, dura(sq))), h('a.sec2', { href: '#seq-' + sq.id }, sq.nome));
    if (cena && box.contains(cena.cv)) mostraCapa(cena); else box.querySelector('.espera')?.setAttribute('src', arqFoto(m.id));
  }
  escolher(HORA[horaEscolhida] || agora());
  const g = t => SEQS.filter(s => SEQ_INFO[s.id].grupo === t), salvos = G.salvos.filter(i => MOV[i]).map(i => MOV[i]);
  const p = G.parado && seqDe(G.parado.sq);
  return [hoje, p && h('a.segue', { href: '#fazer-' + p.id, onclick: () => { retomar = G.parado; } }, h('div.ft', { c: cor(MOV[p.capa]) }, foto(p.capa)), h('div', {}, h('b', {}, 'Continuar de onde parou'), h('span', {}, p.nome)), ic('treinar')),
    h('div.horas', { role: 'group', 'aria-label': 'Escolher o momento do dia' }, pilulas),
    semana(),
    sec('Mobilidade', 'Para soltar, abrir e preparar.', h('div.faixa', {}, g('mobilidade').map(s => cartaz(s)))),
    sec('Força e fôlego', 'Com o peso do corpo, sem equipamento.', h('div.faixa', {}, g('forca').map(s => cartaz(s)))),
    sec('Técnica', 'Para estudar com calma e depois encadear.', g('tecnica').map(s => cartaz(s, true))),
    salvos.length ? sec('Movimentos salvos', null, h('div.faixa.mini', {}, salvos.map(mini))) : null];
}

// ---------- Movimentos ----------
const F = { txt: '', nivel: '', mom: '', org: '' }, limpo = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const texto = m => limpo([m.nome, m.outro, m.vem, m.serve, FAM[m.fam].nome, ORI[m.org].nome, ...[...m.reg, ...m.apoio].map(r => REGIOES[r])].join(' '));
function pMovimentos() {
  const res = h('div'), campo = h('input', { type: 'search', placeholder: 'Nome, região ou origem', 'aria-label': 'Buscar movimento', enterkeyhint: 'search', autocomplete: 'off' }); campo.value = F.txt;
  const sel = (k, nome, ops) => { const s = h('select', { 'aria-label': nome, onchange: () => { F[k] = s.value; lista(); } }, h('option', { value: '' }, nome), ops.map(([v, t]) => h('option', { value: v }, t))); s.value = F[k]; return s; };
  const sels = [sel('nivel', 'Todo nível', [1, 2, 3].map(n => [n, NIVEIS[n]])), sel('mom', 'Toda hora', MOMENTOS.map(x => [x.id, x.nome])), sel('org', 'Toda origem', ORIGENS.map(x => [x.id, x.nome]))];
  function lista() {
    const p = limpo(F.txt).split(/\s+/).filter(Boolean), ativo = p.length || F.nivel || F.mom || F.org;
    const l = TODOS.filter(m => p.every(x => texto(m).includes(x)) && (!F.nivel || m.nivel == F.nivel) && (!F.mom || m.mom.includes(F.mom)) && (!F.org || m.org === F.org)).sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
    if (!ativo) return res.replaceChildren(sec('Oito famílias', 'Agrupadas pelo que o corpo faz.', h('div.mosaico', {}, FAMILIAS.map(f => h('a.cz', { href: '#fam-' + f.id, c: f.cor }, h('div.t', {}, h('h3', {}, f.nome), h('span', {}, plural(TODOS.filter(m => m.fam === f.id).length, 'movimento', 'movimentos'))), foto(f.capa))))),
      sec('Todos, de A a Z', null, h('div.linhas', { style: 'margin-top:12px' }, l.map(linha))));
    res.replaceChildren(h('section.sec', { style: 'padding-top:24px' }, h('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:12px' }, h('p', { role: 'status' }, l.length ? plural(l.length, 'movimento', 'movimentos') : 'Nada com esses filtros.'), h('button.lk', { type: 'button', onclick: () => { Object.assign(F, { txt: '', nivel: '', mom: '', org: '' }); campo.value = ''; sels.forEach(s => { s.value = ''; }); lista(); } }, 'Limpar filtros')), h('div.linhas', {}, l.map(linha))));
  }
  campo.oninput = () => { F.txt = campo.value; lista(); }; lista();
  return [h('header.topo', {}, h('h1', { tabindex: -1 }, 'Movimentos'), h('label.busca', {}, ic('busca'), campo), h('div.filtros', {}, sels)), res];
}
function pFamilia(f) {
  const l = TODOS.filter(m => m.fam === f.id).sort((a, b) => a.nivel - b.nivel);
  return [capa(f.nome, f.texto, f.capa, f.cor), h('div.fic', {}, h('section', {}, h('h2', {}, 'Como reconhecer'), h('p', {}, f.reconhece))),
    [1, 2, 3].map(n => { const x = l.filter(m => m.nivel === n); return x.length ? sec(NIVEIS[n], null, h('div.linhas', { style: 'margin-top:8px' }, x.map(linha))) : null; })];
}
const capa = (t, sub, img, c, ...mais) => h('header.capa', { c }, h('div.barra', {}, botao('volta', 'Voltar', voltar)), h('div', {}, h('h1', { tabindex: -1 }, t), h('p', {}, sub), ...mais), foto(img, true));
function pMovimento(m) {
  const f = FAM[m.fam], em = SEQS.filter(s => s.itens.some(x => x.m === m.id)), irmaos = TODOS.filter(x => x.fam === m.fam && x !== m);
  const s = botao('salvo', 'Salvar movimento', () => { G.salvos = G.salvos.includes(m.id) ? G.salvos.filter(x => x !== m.id) : [m.id, ...G.salvos]; guardar(); marca(); });
  const marca = () => { const on = G.salvos.includes(m.id); s.setAttribute('aria-pressed', on); s.title = on ? 'Tirar dos salvos' : 'Salvar movimento'; s.setAttribute('aria-label', s.title); }; marca();
  const bloco = (t, ...x) => h('section', {}, h('h2', {}, t), ...x);
  return [palco(m.id, m, (c, box) => { c.montar(box, null, legendas(box)); mostra(m)(c); }, h('div.barra', {}, botao('volta', 'Voltar', voltar), h('span.v'), botaoCorpo(), girar(), s)),
    h('div.fic.dupla', {},
      h('header.cab.todo', {}, h('h1', { tabindex: -1 }, m.nome), m.outro && h('p', {}, 'Também chamado de ' + m.outro + '.'), h('div.quebra', {}, h('a.fam', { href: '#fam-' + f.id, c: f.cor }, f.nome), h('span', { class: 'mute' }, 'Nível ' + NIVEIS[m.nivel].toLowerCase()))),
      bloco('Para que serve', h('p', {}, m.serve)),
      bloco('Como fazer', h('p', {}, m.dica), m.lados > 1 && h('p', { class: 'mute', style: 'margin-top:6px' }, 'Faça dos dois lados.')),
      bloco('Onde trabalha', h('div.reg', {}, m.reg.map(r => h('a', { href: '#corpo-' + r }, h('i'), REGIOES[r], h('span', {}, 'principal'))), m.apoio.map(r => h('a.ap', { href: '#corpo-' + r }, h('i'), REGIOES[r], h('span', {}, 'apoio'))))),
      bloco('Quando usar', h('div.quebra', {}, m.mom.map(x => h('a.pil', { href: '#hora-' + x, style: 'display:inline-flex;align-items:center;text-decoration:none' }, HORA[x].nome)))),
      bloco('De onde vem', h('p', {}, m.vem), h('a.lk', { href: '#origem-' + m.org }, 'Mais sobre ' + ORI[m.org].nome.replace(/^./, x => x.toLowerCase()))),
      h('section.cuid', {}, h('h2', {}, 'Cuidado'), h('p', {}, m.cuidado))),
    em.length ? sec('Pratique em', null, h('div.faixa', {}, em.map(x => cartaz(x)))) : null,
    sec('Da mesma família', null, h('div.faixa.mini', {}, irmaos.map(mini))),
    h('div.fixo', {}, h('a.pri', { href: '#fazer-so_' + m.id }, ic('treinar'), 'Praticar agora', h('span', {}, m.lados > 1 ? '45 s por lado' : '45 s')))];
}

// ---------- Sequência ----------
function pSequencia(sq) {
  const i = SEQ_INFO[sq.id], fmt = formato(sq);
  return [capa(sq.nome, i.sobre, sq.capa, FAM[i.fam].cor, h('p', {}, `${dura(sq).replace(/^c/, 'C')}, ${sq.itens.length} movimentos, nível ${NIVEIS[i.nivel].toLowerCase()}.`)),
    h('div.fic.dupla', {},
      h('section', {}, h('h2', {}, 'O que você ganha'), h('ul.pt', {}, i.ganha.map(x => h('li', {}, x)))),
      h('section', {}, h('h2', {}, 'Melhor momento'), h('div.quebra', {}, i.mom.map(x => h('a.pil', { href: '#hora-' + x, style: 'display:inline-flex;align-items:center;text-decoration:none' }, HORA[x].nome)))),
      h('section.cuid.todo', {}, h('h2', {}, 'Antes de começar'), h('p', {}, i.leva))),
    secTrilha(sq),
    sec('Movimentos', fmt, h('div.linhas', { style: 'margin-top:8px' }, sq.itens.map(x => { const a = linha(MOV[x.m]); a.classList.add('tem3'); a.append(h('em', {}, medidaItem(sq, x))); return a; }))),
    h('p', { class: 'sec mute peq', style: 'padding-top:24px' }, sq.url ? ['Referência: vídeo de ', h('a', { href: sq.url, target: '_blank', rel: 'noopener' }, sq.autor), '. Movimentos reconstruídos em 3D. Textos escritos para este app.'] : 'Sequência montada aqui, com movimentos da biblioteca.'),
    h('div.fixo', {}, h('a.pri', { href: '#fazer-' + sq.id }, ic('treinar'), 'Começar', h('span', {}, dura(sq))))];
}

// ---------- Estudar ----------
const cartaPesquisa = p => h('details', {}, h('summary', {}, p.t, ic('abre')), h('div', {}, h('p', {}, p.r), h('p', { class: 'mute' }, 'Limite: ' + p.l), h('a.lk', { href: p.u, target: '_blank', rel: 'noopener' }, p.f)));
function pEstudar() {
  return [h('header.topo', {}, h('h1', { tabindex: -1 }, 'Estudar'), h('p', {}, 'Entenda o que cada movimento faz, de onde veio e quando vale a pena.')),
    h('section.sec', { style: 'padding-top:14px' }, h('a.cz.larga', { href: '#corpo', c: 'var(--f-coluna)' }, h('div.t', {}, h('h3', {}, 'Mapa do corpo'), h('span', {}, 'Escolha uma região e veja o que a trabalha')), foto('deadarms', true)), h('a.cz.larga', { href: '#reconhecer', c: 'var(--f-centro)', style: 'margin-top:12px' }, h('div.t', {}, h('h3', {}, 'Que movimento é este?'), h('span', {}, 'Treine o olho para reconhecer')), foto('monkey', true))),
    sec('A melhor hora', 'O que combina com cada momento do dia. Os horários são só um guia.', h('ul.dia', {}, MOMENTOS.map(x => h('li', {}, h('span.h', {}, x.das + 'h'), h('div', {}, h('h3', {}, x.nome), h('p', {}, x.faz), h('a.lk', { href: '#hora-' + x.id }, 'Ver movimentos')))))),
    sec('De onde vêm', null, h('div.faixa', {}, ORIGENS.map(o => h('a.cz', { href: '#origem-' + o.id, c: cor(MOV[o.capa]) }, h('div.t', {}, h('h3', {}, o.nome), h('span', {}, o.curto)), foto(o.capa))))),
    sec('O que a pesquisa diz', 'Oito achados, cada um com seu limite e a fonte.', PESQUISA.map(cartaPesquisa)),
    h('p', { class: 'sec mute peq' }, 'Conteúdo de estudo. Benefícios e regiões de cada ficha são explicações gerais, e só os itens de pesquisa trazem fonte. Dor persistente, lesão ou gravidez pedem orientação de um profissional.')];
}
function pHora(x) {
  const l = TODOS.filter(m => m.mom.includes(x.id)).sort((a, b) => a.nivel - b.nivel), sq = SEQS.filter(s => SEQ_INFO[s.id].mom.includes(x.id)).sort((a, b) => (b.id === x.seq) - (a.id === x.seq));
  return [capa(x.nome, x.faz, SEQ[x.seq].capa, FAM[SEQ_INFO[x.seq].fam].cor), h('div.fic', {}, h('section', {}, h('h2', {}, 'Por quê'), h('p', {}, x.porque), h('a.lk', { href: '#estudar' }, 'Ver as fontes em Estudar'))), sec('Sequências', null, h('div.faixa', {}, sq.map(s => cartaz(s)))), sec('Movimentos', null, h('div.linhas', { style: 'margin-top:8px' }, l.map(linha)))];
}
const pOrigem = o => [capa(o.nome, o.curto, o.capa, cor(MOV[o.capa])), h('div.fic', {}, h('section', {}, o.texto.map((t, i) => h('p', { style: i ? 'margin-top:14px' : null }, t)))), sec('Movimentos dessa origem', null, h('div.linhas', { style: 'margin-top:8px' }, TODOS.filter(m => m.org === o.id).map(linha)))];
const ATRAS = ['cost', 'lomb', 'glut', 'coxat', 'pant'];
function pCorpo(r = 'omb') {
  const res = h('div'), chips = Object.entries(REGIOES).map(([k, t]) => h('button.pil', { type: 'button', onclick: () => ver(k) }, t)), dir = k => ATRAS.includes(k) ? [.5, .12, -1] : [.35, .12, 1];
  let at = r;
  function ver(k) {
    at = k; chips.forEach((c, i) => c.setAttribute('aria-pressed', Object.keys(REGIOES)[i] === k)); if (cena && box.contains(cena.cv)) cena.acender(dir(k), [k]);
    const p = TODOS.filter(m => m.reg.includes(k)), a = TODOS.filter(m => m.apoio.includes(k));
    res.replaceChildren(p.length ? sec('Trabalham ' + REGIOES[k].replace(/^./, x => x.toLowerCase()), null, h('div.linhas', { style: 'margin-top:8px' }, p.map(linha))) : null || '', a.length ? sec('Ajudam', null, h('div.linhas', { style: 'margin-top:8px' }, a.map(linha))) : '');
  }
  const box = palco('ponta-pe', null, (c, b) => { c.montar(b); c.margem([.86, .8, -.9]); c.toque('pan-y'); c.mostrar([{ d: 1, pose: MOV['ponta-pe'].q[0].pose }], dir(at), [at], []); }, h('div.barra', {}, botao('volta', 'Voltar', voltar))); box.style.setProperty('--c', 'var(--f-coluna)');
  ver(r);
  return [box, h('header.topo', { style: 'padding-top:22px' }, h('h1', { tabindex: -1 }, 'Mapa do corpo'), h('div.quebra', { style: 'margin-top:16px', role: 'group', 'aria-label': 'Região' }, chips)), res];
}
const P = { n: 0, ok: 0, ultimo: null };
function pReconhecer() {
  const cx = h('div'), box = palco('monkey', null, (c, b) => { c.montar(b); nova(); }, h('div.barra', {}, botao('volta', 'Voltar', voltar), h('span.v'), girar())); box.style.setProperty('--c', 'var(--f-centro)'); box.querySelector('.espera').style.visibility = 'hidden';
  function nova() {
    let m; do m = TODOS[Math.floor(Math.random() * TODOS.length)]; while (m === P.ultimo); P.ultimo = m; cena.margem([.86, .8, -.84]); cena.toque('pan-y'); cena.mostrar(m.q, m.vista, [], []);
    const mist = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), fam = mist(TODOS.filter(x => x.fam === m.fam && x !== m)).slice(0, 2), out = mist(TODOS.filter(x => x.fam !== m.fam)).slice(0, 1);
    const bs = mist([m, ...fam, ...out]).map(x => h('button', { type: 'button', onclick: e => responder(x, e.currentTarget) }, x.nome)), dep = h('div', { role: 'status', style: 'margin-top:20px' });
    function responder(x, b) {
      bs.forEach(y => { y.disabled = true; if (y.textContent === m.nome) y.className = 'sim'; }); if (x !== m) b.className = 'nao'; P.n++; if (x === m) P.ok++; cena.mostrar(m.q, m.vista, m.reg, m.apoio); placar.textContent = `${P.ok} de ${P.n}`;
      dep.append(h('h2', {}, x === m ? 'Isso mesmo' : 'É ' + m.nome), h('p', { style: 'margin-top:8px' }, `Família ${FAM[m.fam].nome}. ${FAM[m.fam].reconhece}`), h('div.quebra', { style: 'margin-top:16px;align-items:center;gap:18px' }, h('button.pri', { type: 'button', onclick: nova }, 'Próximo'), h('a.lk', { href: '#mov-' + m.id }, 'Abrir a ficha')));
    }
    cx.replaceChildren(h('div.ops', {}, bs), dep);
  }
  const placar = h('p', {}, P.n ? `${P.ok} de ${P.n}` : 'Observe o ciclo inteiro e escolha.');
  return [box, h('header.topo', { style: 'padding-top:22px' }, h('h1', { tabindex: -1, style: 'font-size:32px' }, 'Que movimento é este?'), placar, cx)];
}

// ---------- treino guiado ----------
let SQ = null, ETAPAS = [], TOTAL = 0, VEL = [1], ROD = false, MISTO = false, t = 0, ult = 0, volta = 0, lock;
const S = { i: 0, left: 30, run: false, prep: 0, ini: false, vel: 0, voz: G.voz, feito: 0, rel: 0, rod: 0, fim: false };
const comMusica = () => G.som.on && trilha.tocando();
function bipe(f, d) { if (!S.voz || !audio) return; const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f; g.gain.setValueAtTime(comMusica() ? (d < .1 ? .07 : .14) : .18, audio.currentTime); g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + d); o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + d); }
const vibra = x => { try { if (S.voz) navigator.vibrate?.(x); } catch (e) {} };
const cala = () => { try { speechSynthesis.cancel(); } catch (e) {} };
function fala(x) { if (S.voz) try { cala(); const u = new SpeechSynthesisUtterance(x); u.lang = 'pt-BR'; u.onend = u.onerror = () => trilha.voz(false); trilha.voz(true, 2 + x.length * .09); speechSynthesis.speak(u); } catch (e) {} }
const lado = e => e.m.lados > 1 && e.n >= 0 ? e.m.frente[e.l] : '';
const anuncio = e => e.reps ? (e.l ? 'Troque de lado. ' : e.m.nome + '. ') + (e.m.lados > 1 ? `${lado(e)}, ${e.reps} de cada lado` : e.reps + ' vezes') : e.l ? 'Troque de lado. ' + lado(e) : e.m.nome + '. ' + lado(e);
async function acordado(on) { try { if (on) lock = await navigator.wakeLock?.request('screen'); else { lock?.release(); lock = null; } } catch (e) {} }
const contadas = e => Math.min(e.reps, Math.floor(S.feito / e.porRep + 1e-6));
const comecou = () => S.i > 0 || S.rod > 0 || (ROD ? S.feito > 0 || S.rel < SQ.min * 60 : S.feito > 0 || S.left < ETAPAS[0].seg);
// qual faixa toca agora: muda a cada rodada, a cada volta ou ao longo da lista
function faixaAgora(mais = 0) { const l = faixasDe(SQ), e = ETAPAS[S.i]; return l[(ROD ? S.rod + mais : SQ.voltas ? e.v + mais : Math.min(l.length - 1, Math.floor(Math.max(0, e.n) / SQ.itens.length * l.length) + mais)) % l.length]; }
const rodar = () => G.som.on ? naBatida(faixaAgora(), ciclo(ETAPAS[S.i].m), VEL[S.vel]) : VEL[S.vel];
const pausaCerta = s => { if (!G.som.on) return s; const c = compasso(faixaAgora()); return Math.max(1, Math.round(s / c)) * c; };
function musica(entrada) {
  if (!G.som.on || !S.run || !$('treino') || document.hidden) return trilha.cala(); somAberto(); trilha.refaz = () => musica(); const e = ETAPAS[S.i], id = faixaAgora();
  if (S.prep > 0) trilha.espera(id, S.prep, !S.ini); else if (e.n < 0) trilha.descanso(id, S.left);
  else { const ult = ROD ? S.rel <= 61 : S.i === ETAPAS.length - 1, forca = ult && !(SQ.id === 'noite') ? 1 : ROD ? Math.min(.95, .25 + .5 * S.i / ETAPAS.length + .25 * (1 - S.rel / (SQ.min * 60))) : S.i / ETAPAS.length; trilha.etapa(id, e.reps ? S.feito / rodar() : e.seg - S.left, forca, entrada); }
  const px = faixaAgora(1); if (px !== id) trilha.carrega(px).catch(() => {});
}
document.addEventListener('visibilitychange', () => { if ($('treino') && S.run) document.hidden ? trilha.cala() : musica(); else if (document.hidden) trilha.cala(); });
function pTreino(sq, salvo) {
  SQ = sq; ROD = sq.modo === 'rodadas'; MISTO = !ROD && sq.itens.some(x => x.reps); ETAPAS = etapasDe(sq); TOTAL = ETAPAS.reduce((s, e) => s + e.seg, 0); VEL = ROD || MISTO ? [1, .75, .5] : [1, .5, .25];
  Object.assign(S, { run: false, vel: 0, rod: 0, rel: ROD ? sq.min * 60 : 0, i: 0, left: ETAPAS[0].seg, feito: 0, prep: 0, ini: false, fim: false }); if (salvo && ETAPAS[salvo.i]) Object.assign(S, salvo.s, { i: salvo.i }); if (G.parado?.sq === sq.id) { G.parado = null; guardar(); } t = 0;
  const dlg = h('dialog', { id: 'lista', 'aria-label': 'Movimentos da sequência', onclick: e => { if (e.target === dlg) dlg.close(); } }, h('div.dt', {}, h('h2', {}, 'Movimentos'), botao('fecha', 'Fechar lista', () => dlg.close())), h('ul', {}, sq.itens.map((x, k) => h('li', {}, h('button.lin.tem3', { type: 'button', c: cor(MOV[x.m]), onclick: () => { const v = ETAPAS[S.i].v; ir(ETAPAS.findIndex(e => e.n === k && e.v === v), S.run); dlg.close(); } }, h('div.ft', {}, foto(x.m)), h('div', {}, h('b', {}, MOV[x.m].nome)), h('em', {}, medidaItem(sq, x)))))));
  const v = h('section.treino', { id: 'treino' }, h('div.seg', { id: 'seg', 'aria-hidden': true }, (ROD ? [0] : ETAPAS).map(e => { const i = h('i', {}, h('b')); if (e) i.style.flexGrow = e.seg; return i; })),
    h('div.cima', {}, botao('fecha', 'Sair do treino', voltar), h('p', { id: 'step' }), botao('lista', 'Ver movimentos', () => dlg.showModal()), botao('voz', 'Som e voz', () => { S.voz = G.voz = !S.voz; guardar(); if (!S.voz) cala(); pinta(); }, { id: 'voz' })),
    palco(ETAPAS[S.i].m.id, null, (c, b) => { c.montar(b, () => t); c.toque('none'); por3d(); }, [h('div', { id: 'prep', hidden: true }), h('div.lateral', {}, botao('nota', 'Trilha sonora', () => folhaTrilha(sq, () => { pinta(); musica(); }), { id: 'nota' }), girar(), botaoCorpo(), h('button.sbt', { id: 'spd', type: 'button', title: ROD || MISTO ? 'Ritmo da contagem' : 'Velocidade da demonstração', onclick: () => { S.vel = (S.vel + 1) % VEL.length; pinta(); if (ETAPAS[S.i].reps && S.run) musica(); } }))]),
    h('div.baixo', {}, h('h1', { id: 'name', tabindex: -1 }), h('p', { id: 'lado' }), h('p', { id: 'dica' }),
      h('div.ctl', {}, botao('ant', 'Movimento anterior', () => { const e = ETAPAS[S.i]; ir((e.reps ? S.feito > 2 : S.left < e.seg - 2) ? S.i : S.i - 1, S.run); }, { id: 'prev' }), h('div.cont', {}, h('span', { id: 'num' }), h('span', { id: 'uni' })), botao('prox', 'Próximo movimento', () => { if (ROD || S.i < ETAPAS.length - 1) ir(S.i + 1, S.run); }, { id: 'skip' })),
      h('button', { id: 'go', type: 'button', onclick: tocar }), h('div', { id: 'next' })), dlg);
  faixasDe(sq).slice(0, 2).forEach(f => G.som.on && trilha.carrega(f).catch(() => {})); ult = 0; cancelAnimationFrame(volta); volta = requestAnimationFrame(tique); return [v];
}
function por3d() { const e = ETAPAS[S.i]; if (cena) { cena.margem([.88, .86, -.9]); cena.mostrar(e.q, e.vista, e.m.reg, e.m.apoio); } }
function pinta() {
  if (!$('treino')) return; const e = ETAPAS[S.i], px = ETAPAS[S.i + 1] || (ROD ? ETAPAS[0] : null);
  $('treino').style.setProperty('--c', e.n < 0 ? 'var(--f-soltar)' : cor(e.m)); $('name').textContent = e.m.nome; $('lado').textContent = lado(e); $('dica').textContent = e.m.dica;
  if (S.fim) { $('name').textContent = ROD ? plural(S.rod, 'rodada completa', 'rodadas completas') : 'Sequência concluída'; $('lado').textContent = ''; $('dica').textContent = ROD && S.i ? `E mais ${plural(S.i, 'movimento', 'movimentos')} da rodada seguinte.` : 'Ficou registrada neste aparelho.'; }
  const prox = S.fim ? '' : px ? 'Depois: ' + (px.l ? 'mesmo movimento, outro lado' : px.m.nome) : 'Último movimento';
  if ($('next').textContent !== prox) $('next').replaceChildren(...(prox ? [px && h('div.ft', { c: px.n < 0 ? 'var(--f-soltar)' : cor(px.m) }, foto(px.m.id)), h('span', {}, prox)].filter(Boolean) : []));
  const nome = S.run ? 'Pausar' : S.fim ? 'Recomeçar' : comecou() ? 'Continuar' : 'Começar'; if ($('go').title !== nome) { $('go').title = nome; $('go').setAttribute('aria-label', nome); $('go').replaceChildren(ic(S.run ? 'pausa' : S.fim ? 'refaz' : 'treinar'), nome); }
  $('spd').textContent = String(VEL[S.vel]).replace('.', ',') + '×'; $('spd').setAttribute('aria-label', `${$('spd').title}: ${$('spd').textContent}`); $('nota').setAttribute('aria-pressed', G.som.on); $('voz').setAttribute('aria-pressed', S.voz); $('voz').replaceChildren(ic(S.voz ? 'voz' : 'mudo')); $('prep').hidden = !(S.prep > 0);
  [...$('lista').querySelectorAll('li')].forEach((li, k) => { li.className = k === e.n ? 'agora' : ''; }); relogio();
}
function relogio() {
  const e = ETAPAS[S.i], bs = $('seg').children, f = e.seg ? (e.reps ? S.feito : e.seg - Math.max(0, S.left)) / e.seg : 0;
  $('step').textContent = S.fim ? SQ.nome : e.n < 0 ? `Fim da volta ${e.v + 1} de ${SQ.voltas}` : (ROD ? `Rodada ${S.rod + 1}, faltam ${relog(Math.max(0, Math.ceil(S.rel)))}` : (SQ.voltas ? `Volta ${e.v + 1} de ${SQ.voltas}, ` : '') + `${e.n + 1} de ${SQ.itens.length}`);
  if (ROD) bs[0].firstChild.style.width = 100 * (1 - Math.max(0, S.rel) / (SQ.min * 60)) + '%'; else for (let k = 0; k < bs.length; k++) bs[k].firstChild.style.width = (S.fim || k < S.i ? 100 : k > S.i ? 0 : 100 * Math.min(1, f)) + '%';
  if (S.fim) { $('num').textContent = ROD ? S.rod : ''; $('uni').textContent = ''; }
  else if (e.reps) { $('num').textContent = contadas(e); $('uni').textContent = `de ${e.reps}`; } else { $('num').textContent = Math.max(0, Math.ceil(S.left)); $('uni').textContent = 's'; }
}
function ir(k, avisa, sobra = 0) {
  if (ROD && k >= ETAPAS.length) { S.rod++; k = 0; } else if (ROD && k < 0 && S.rod > 0) { S.rod--; k = ETAPAS.length - 1; }
  S.i = Math.max(0, Math.min(ETAPAS.length - 1, k)); S.left = ETAPAS[S.i].seg; S.feito = 0; S.ini = false; S.fim = false; S.prep = (ROD || MISTO) && S.run ? pausaCerta(TROCA) : 0; if (S.prep) $('prep').textContent = Math.ceil(S.prep); if (S.prep) S.prep -= sobra; else S.left -= sobra; const nasceu = performance.now();
  pinta(); if (avisa) vibra(160); if (avisa) fala(anuncio(ETAPAS[S.i])); if (cena) { cena.cv.classList.add('troca'); setTimeout(() => { t = S.run && !S.prep ? (performance.now() - nasceu) / 1000 * rodar() : 0; cena.cv.classList.remove('troca'); if ($('treino')) por3d(); }, 170); }
  if (S.run) musica(true);
}
function tocar() {
  somAberto();
  if (S.fim) { S.rod = 0; S.rel = ROD ? SQ.min * 60 : 0; ir(0); }
  const novo = !comecou(); S.run = !S.run; acordado(S.run); if (!S.run) cala();
  if (S.run && novo) { S.prep = pausaCerta(PREPARO); S.ini = true; $('prep').textContent = Math.ceil(S.prep); fala('Prepare-se. ' + anuncio(ETAPAS[0])); } pinta(); musica();
}
function acabou(x) { if (G.som.on) trilha.fim(faixaAgora()); S.run = false; S.fim = true; S.prep = 0; if (SEQ[SQ.id]) G.feitos[SQ.id] = Date.now(); if (!G.dias.includes(hoje0())) G.dias = [...G.dias, hoje0()].slice(-400); G.parado = null; guardar(); vibra([120, 80, 120, 80, 240]); fala(x); acordado(false); pinta(); }
function passo(dt) {
  const e = ETAPAS[S.i];
  if (ROD && !S.ini) { const a = Math.ceil(S.rel); S.rel -= dt; if (S.rel <= 0) { S.rel = 0; bipe(990, .8); return acabou(`Tempo! ${S.rod === 1 ? 'Uma rodada completa' : S.rod + ' rodadas completas'}`); } if (Math.ceil(S.rel) !== a) { if (a === 61) { fala('Último minuto'); musica(); } relogio(); } }
  if (S.prep > 0) { const a = Math.ceil(S.prep); S.prep -= dt; const b = Math.ceil(S.prep); if (b !== a && b > 0) bipe(660, .12); $('prep').textContent = b; if (S.prep <= 0) { const sobra = -S.prep; S.prep = 0; S.ini = false; t = sobra; if (e.reps) S.feito = sobra * rodar(); else S.left -= sobra; bipe(990, .3); pinta(); musica(true); } }
  else if (e.reps) { const a = contadas(e); S.feito += dt * rodar(); const b = contadas(e); if (b !== a) bipe(b >= e.reps ? 990 : b >= e.reps - 3 ? 760 : 520, b >= e.reps ? .35 : .09); if (b >= e.reps) { if (ROD || S.i < ETAPAS.length - 1) ir(S.i + 1, true); else acabou('Sequência concluída'); } else relogio(); }
  else { const a = Math.ceil(S.left); S.left -= dt; const b = Math.ceil(S.left); if (b !== a && b > 0 && b <= 3) bipe(660, .12); if (S.left <= 0) { bipe(990, .35); if (S.i < ETAPAS.length - 1) ir(S.i + 1, true, -S.left); else { S.left = 0; acabou('Sequência concluída'); } } else relogio(); }
}
function tique(ts) {
  if (!$('treino')) return; volta = requestAnimationFrame(tique); const real = ult ? (ts - ult) / 1000 : 0, dt = Math.min(.3, real); ult = ts;
  if (S.run) { passo(dt); if (real > .3) musica(); } t += dt * (S.run ? rodar() : VEL[S.vel]); if (ETAPAS[S.i].reps && S.run && !(S.prep > 0) && S.feito > 0) t = S.feito; // contando repetições, corpo e contador andam juntos
}
addEventListener('keydown', e => { if (!$('treino') || $('lista').open || e.ctrlKey || e.altKey || e.metaKey || (e.target.closest?.('button') && (e.key === ' ' || e.key === 'Enter'))) return; if (e.key === ' ') { e.preventDefault(); $('go').click(); } else if (e.key === 'ArrowRight') $('skip').click(); else if (e.key === 'ArrowLeft') $('prev').click(); else if (e.key === 'Escape') voltar(); });

// ---------- caminhos ----------
const AREAS = [['treinar', 'Treinar'], ['movimentos', 'Movimentos'], ['estudar', 'Estudar']], pilha = [], altura = {};
$('nav').append(...AREAS.map(([id, n]) => h('a', { href: '#' + id, 'data-a': id }, ic(id), n)));
function achar(r) {
  const [, tipo, id] = r.match(/^([a-z]+)(?:-(.+))?$/) || [];
  if (tipo === 'mov' && MOV[id]) return ['movimentos', () => pMovimento(MOV[id]), MOV[id].nome]; if (tipo === 'fam' && FAM[id]) return ['movimentos', () => pFamilia(FAM[id])];
  if (tipo === 'seq' && SEQ[id]) return ['treinar', () => pSequencia(SEQ[id])]; if (tipo === 'fazer' && seqDe(id)) return ['treinar', () => pTreino(seqDe(id), retomar?.sq === id ? retomar : null)];
  if (tipo === 'hora' && HORA[id]) return ['estudar', () => pHora(HORA[id])]; if (tipo === 'origem' && ORI[id]) return ['estudar', () => pOrigem(ORI[id])];
  if (tipo === 'corpo') return ['estudar', () => pCorpo(REGIOES[id] ? id : undefined)]; if (tipo === 'reconhecer') return ['estudar', pReconhecer]; if (tipo === 'movimentos') return ['movimentos', pMovimentos]; if (tipo === 'estudar') return ['estudar', pEstudar];
  return ['treinar', pTreinar];
}
let retomar = null, atual = null;
function rota() {
  const r = decodeURIComponent(location.hash.slice(1)) || 'treinar', [area, fn] = achar(r); if (r === atual) return;
  if (atual) altura[atual] = scrollY;
  if ($('treino') && !S.fim && comecou() && SEQ[SQ.id]) { G.parado = { sq: SQ.id, i: S.i, s: estado() }; guardar(); } // sair no meio não perde o treino
  S.run = false; cala(); trilha.cala(.4); trilha.refaz = null; acordado(false); const trocou = !!atual; atual = r;
  let y = 0; if (pilha.at(-2) === r) { pilha.pop(); y = altura[r] || 0; } else if (pilha.at(-1) !== r) pilha.push(r);
  tela.replaceChildren(...fn().flat(9).filter(Boolean)); retomar = null; if ($('treino')) pinta();
  $('nav').hidden = !!$('treino'); for (const a of $('nav').children) a.dataset.a === area ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  scrollTo({ top: y, behavior: 'instant' }); if (trocou) tela.querySelector('h1')?.focus({ preventScroll: true });
}
const estado = () => ({ left: S.left, vel: S.vel, feito: S.feito, rel: S.rel, rod: S.rod, fim: S.fim });
function voltar() { const r = pilha.at(-2), a = achar(atual); location.hash = r || (atual.startsWith('fazer-so_') ? 'mov-' + atual.slice(9) : atual.startsWith('fazer-') ? 'seq-' + atual.slice(6) : a[0]); }
addEventListener('hashchange', rota);
function iniciar(salvo) {
  tema();
  if (salvo?.pilha) pilha.push(...salvo.pilha.slice(0, -1)); if (salvo?.F) Object.assign(F, salvo.F);
  if (salvo?.sq && seqDe(salvo.sq)) { retomar = salvo; if (!location.hash.startsWith('#fazer-')) history.replaceState(null, '', '#fazer-' + salvo.sq); } else if (salvo?.rota && !location.hash) history.replaceState(null, '', '#' + salvo.rota);
  window.claude?.hot?.snapshot?.(() => ({ rota: atual, pilha, F, ...($('treino') ? { sq: SQ.id, i: S.i, s: estado() } : {}) }));
  rota();
}
setTimeout(() => trilha.guardaTudo(), 20000);
window.claude?.hot?.ready ? window.claude.hot.ready(iniciar) : iniciar(window.claude?.hot?.data);
