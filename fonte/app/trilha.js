// Trilha sonora: cada faixa tem partes que combinam em qualquer ordem (A base, B força, C pico, R respiro).
// O treino diz em que ponto está; aqui se decide a parte, sempre no compasso.
import MAPA from './mapa-som.js';
export const FAIXAS = [
  { id: 'ladeira', nome: 'Ladeira', estilo: 'Guitarra, baixo e bateria na pressão' }, { id: 'baile', nome: 'Baile', estilo: 'Funk brasileiro com atabaque e grave' },
  { id: 'corre', nome: 'Corre', estilo: 'Drum and bass acelerado' }, { id: 'motor', nome: 'Motor', estilo: 'Eletrônico reto, linha ácida' },
  { id: 'ferro', nome: 'Ferro', estilo: 'Trap pesado com guitarra grave' }, { id: 'tatame', nome: 'Tatame', estilo: 'Tambores de guerra e grave arrastado' },
  { id: 'sol', nome: 'Sol', estilo: 'Batida afro com congas e marimba' }, { id: 'raiz', nome: 'Raiz', estilo: 'Levada de baixo, agogô e guitarra limpa' },
  { id: 'lua', nome: 'Lua', estilo: 'Pulso lento e grave para soltar o corpo' }
].map(f => ({ ...f, bpm: MAPA[f.id].bpm }));
const PLANO = { calistenia: ['ladeira', 'baile', 'motor'], corpo21: ['corre', 'ladeira', 'baile'], jiujitsu: ['tatame', 'ferro'], flexoes: ['ferro', 'ladeira'], abdomen: ['motor', 'baile', 'motor'], aquece: ['raiz', 'sol'], despertar: ['sol'], pausa: ['sol'], mobilidade: ['sol', 'raiz'], manha10: ['raiz', 'sol'], costas4: ['raiz'], noite: ['lua'], kalari: ['raiz', 'tatame', 'tatame'] };
const DA_FAMILIA = { aquecer: 'sol', quadril: 'raiz', coluna: 'raiz', soltar: 'lua', pernas: 'ladeira', empurrar: 'ferro', centro: 'motor', solo: 'tatame' };
export const planoDe = (sq, fam) => PLANO[sq.id] || [DA_FAMILIA[fam] || 'sol'];
export const NOME = Object.fromEntries(FAIXAS.map(f => [f.id, f]));
export const compasso = id => 240 / MAPA[id].bpm;
// ajusta de leve a velocidade do corpo para cada ciclo cair num número inteiro de batidas
export function naBatida(id, ciclo, vel) { const b = 60 / MAPA[id].bpm, n = ciclo / vel / b; let m = 1; for (const k of [1, 2, 3, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32]) if (Math.abs(Math.log(k / n)) < Math.abs(Math.log(m / n))) m = k; const r = ciclo / (m * b); return Math.abs(r / vel - 1) < .22 ? r : vel; }
const NIVEL = ['A', 'A2', 'B', 'B2', 'C'], url = id => `som/${id}.ogg?v=${MAPA[id].v}`;

export function criarTrilha() {
  let ctx = null, saida, abafa, agora = null, soltos = [], plano = null, relogio = 0, vol = .8, falando = 0, pedido = 0; const prontas = new Map(), vindo = new Map();
  const parte = (id, n) => { const p = MAPA[id].p; for (let k = NIVEL.indexOf(n); k > 0; k--) if (p[NIVEL[k]]) return NIVEL[k]; return p[n] ? n : 'A'; };
  function carrega(id) { // baixa e abre a faixa; guarda no máximo três abertas para não pesar no celular
    if (prontas.has(id)) { const b = prontas.get(id); prontas.delete(id); prontas.set(id, b); return Promise.resolve(b); }
    if (!vindo.has(id)) vindo.set(id, fetch(url(id)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => new OfflineAudioContext(2, 1, 44100).decodeAudioData(b)).then(b => { prontas.set(id, b); while (prontas.size > 3) prontas.delete([...prontas.keys()].find(k => k !== agora?.id && k !== id)); return b; }).finally(() => vindo.delete(id)));
    return vindo.get(id);
  }
  function liga(c) { if (ctx === c) return; ctx = c; saida = c.createGain(); abafa = c.createGain(); const l = c.createDynamicsCompressor(); l.threshold.value = -4; l.ratio.value = 12; l.attack.value = .003; l.release.value = .12; abafa.connect(saida).connect(l).connect(c.destination); saida.gain.value = vol * vol; }
  function larga(a, em, seg) { if (!a) return; const g = a.g.gain; g.cancelScheduledValues(em); g.setValueAtTime(1, em); g.linearRampToValueAtTime(0, em + seg); a.s.stop(em + seg + .02); }
  function poe(id, n, em, fase, sai = .03) {
    const b = prontas.get(id), [ini, dur] = MAPA[id].p[n], s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; s.loopStart = ini; s.loopEnd = ini + dur; fase = ((fase % dur) + dur) % dur;
    g.gain.setValueAtTime(0, em); g.gain.linearRampToValueAtTime(1, em + .006); s.connect(g).connect(abafa); s.start(em, ini + fase); larga(agora, em, sai); agora = { id, n, s, g, zero: em - fase, dur };
  }
  function solta(id, n, em, g = 1, fase = 0) { const t = MAPA[id][n], b = prontas.get(id); if (!t || !b || fase >= t[1]) return; const s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = b; v.gain.value = g; s.connect(v).connect(abafa); s.start(em, t[0] + fase, t[1] - fase); soltos.push(s); s.onended = () => { soltos = soltos.filter(x => x !== s); }; }
  const limpa = () => { soltos.forEach(s => { try { s.stop(); } catch (e) {} }); soltos = []; };
  function pulsa() { if (!agora || !plano) return; if (agora.zero + agora.dur - ctx.currentTime < .7) { const k = ++plano.k, n = parte(agora.id, plano.f(k)), fim = agora.zero + agora.dur; if (n === agora.n) agora.zero = fim; else poe(agora.id, n, Math.max(fim, ctx.currentTime + .01), 0); } }
  async function com(id, fn) { // executa já se a faixa estiver aberta; senão, quando chegar, a tela pede de novo
    const p = ++pedido; if (prontas.has(id) && ctx) { clearInterval(relogio); relogio = setInterval(pulsa, 150); fn(); return true; }
    api.cala(.2); pedido = p; try { await carrega(id); } catch (e) { return false; } if (p === pedido) api.refaz?.(); return false;
  }
  const api = {
    refaz: null, liga, carrega, tocando: () => !!agora, faixa: () => agora?.id, parte: () => agora?.n, fase: () => agora ? (ctx.currentTime - agora.zero) : null,
    volume(v) { vol = v; if (ctx) saida.gain.setTargetAtTime(v * v, ctx.currentTime, .03); },
    // exercício em andamento: "passou" segundos desde o começo dele, "forca" de 0 (primeiro) a 1 (último)
    etapa(id, passou, forca, entrada) {
      return com(id, () => {
        const base = forca >= 1 ? 4 : Math.min(3, Math.floor(.3 + forca * 3.2)), f = k => NIVEL[Math.min(4, base + (base === 4 ? 0 : k % 2 + (k > 3 ? 1 : 0)))], dur = MAPA[id].p.A[1], k = Math.floor(passou / dur), em = ctx.currentTime + .015;
        limpa(); plano = { k, f }; poe(id, parte(id, f(k)), em, passou + .015); if (entrada && passou < .4) solta(id, 'hit', em, .8, passou);
      });
    },
    // preparo ou troca: respiro que termina exatamente no fim do compasso, com subida no final
    espera(id, falta, curta) { return com(id, () => { const dur = MAPA[id].p.R[1], em = ctx.currentTime + .015; limpa(); plano = { k: 0, f: () => 'R' }; poe(id, 'R', em, dur - (falta - .015) % dur, curta ? .12 : .4); const s = MAPA[id].sobe; if (s) { const t0 = falta - .015 - s[1]; solta(id, 'sobe', em + Math.max(0, t0), 1, Math.max(0, -t0)); } }); },
    descanso(id, falta) { return api.espera(id, falta); },
    previa(id) { return com(id, () => { limpa(); plano = { k: 0, f: k => k % 3 === 2 ? 'C' : 'B' }; const em = ctx.currentTime + .03; poe(id, parte(id, 'B'), em, 0); solta(id, 'hit', em, .7); }); },
    fim(id) { if (!ctx) return; pedido++; plano = null; limpa(); if (prontas.has(id)) solta(id, 'hit', ctx.currentTime + .01, 1); larga(agora, ctx.currentTime, .5); agora = null; clearInterval(relogio); },
    cala(seg = .15) { pedido++; plano = null; clearInterval(relogio); if (!ctx) return; limpa(); larga(agora, ctx.currentTime, seg); agora = null; },
    voz(sim, seg = 6) { clearTimeout(falando); if (!ctx) return; abafa.gain.cancelScheduledValues(ctx.currentTime); abafa.gain.setTargetAtTime(sim ? .28 : 1, ctx.currentTime, sim ? .05 : .22); if (sim) falando = setTimeout(() => api.voz(false), seg * 1000); },
    // no Wi-Fi, guarda todas para tocar sem internet
    async guardaTudo() { if (!navigator.serviceWorker?.controller || navigator.connection?.saveData || navigator.connection?.type !== 'wifi') return; for (const f of FAIXAS) try { await (await fetch(url(f.id))).arrayBuffer(); } catch (e) { return; } }
  };
  return api;
}
