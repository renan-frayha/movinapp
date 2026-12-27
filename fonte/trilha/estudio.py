# Estúdio: sampler de instrumentos CC0 + síntese + mesa. Tudo é circular (a cauda de cada som volta ao início), então cada parte repete sem emenda.
import sys, glob, os, re, zlib; sys.path.insert(0, os.path.dirname(__file__) + '/../pylib2')
import numpy as np, soundfile as sf; from scipy.signal import resample_poly; from numba import njit
SR = 44100; I = os.path.dirname(os.path.abspath(__file__)) + '/../inst/'; R = np.random.default_rng(7); _c = {}
db = lambda x: 10 ** (x / 20); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
NT = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(s): m = re.match(r'([A-G])([#b]?)(-?\d)', s); return NT[m[1]] + {'#': 1, 'b': -1, '': 0}[m[2]] + 12 * (int(m[3]) + 1)
def carrega(p):
    if p in _c: return _c[p]
    x, sr = sf.read(p, always_2d=True); x = x[:, :2]; x = np.repeat(x, 2, 1) if x.shape[1] == 1 else x
    if sr != SR: g = np.gcd(sr, SR); x = resample_poly(x, SR // g, sr // g)
    a = np.abs(x).max(1); i = max(0, int(np.argmax(a > .06 * a.max())) - 60); x = x[i:]; f = min(60, len(x)); x[:f] *= np.linspace(0, 1, f)[:, None]
    e = np.nonzero(np.abs(x).max(1) > .0015 * a.max())[0][-1] + 1; x = x[:e]; k = min(800, e); x[-k:] *= np.linspace(1, 0, k)[:, None]; _c[p] = x / a.max(); return _c[p]
def tom(x, r): # muda a altura
    if abs(r - 1) < 1e-4: return x
    t = np.arange(0, len(x) - 1, r); i = t.astype(int); f = (t - i)[:, None]; return x[i] * (1 - f) + x[np.minimum(i + 1, len(x) - 1)] * f
def corta(x, s, fim=.02):
    n = int(s * SR); k = int(fim * SR); x = x[:n + k].copy(); q = min(k, len(x)); x[-q:] *= np.linspace(1, 0, q)[:, None] ** 2; return x
class Kit: # sorteia entre as gravações da mesma batida
    def __init__(s, *pads, ganho=1, afina=1, dur=None): s.f = sorted(sum((glob.glob(I + p) for p in pads), [])); assert s.f, pads; s.g, s.a, s.d, s.k = ganho, afina, dur, 0
    def __call__(s, v=1):
        s.k += 1; x = tom(carrega(s.f[(s.k * 7) % len(s.f)]), s.a); return (corta(x, s.d, .03) if s.d else x) * s.g
class Notas: # instrumento afinado: escolhe a gravação mais próxima
    def __init__(s, pad, rx, desl=0, ganho=1): s.m = {}; [s.m.setdefault(midi(re.search(rx, os.path.basename(f))[1].capitalize()) + desl, []).append(f) for f in sorted(glob.glob(I + pad)) if re.search(rx, os.path.basename(f))]; assert s.m, pad; s.g = ganho; s.k = 0
    def __call__(s, m, dur=None, fim=.03):
        b = min(s.m, key=lambda k: abs(k - m)); s.k += 1; x = tom(carrega(s.m[b][s.k % len(s.m[b])]), 2 ** ((m - b) / 12)); return (corta(x, dur, fim) if dur else x) * s.g
# ---------- filtros e efeitos ----------
def minfase(mag): n = 2 * (len(mag) - 1); c = np.fft.irfft(np.log(np.maximum(mag, 1e-5))); w = np.zeros(n); w[0] = 1; w[1:n // 2] = 2; w[n // 2] = 1; return np.exp(np.fft.rfft(c * w))
def curva(pts, n=4096): f = np.fft.rfftfreq(n, 1 / SR); return minfase(db(np.interp(np.log(np.maximum(f, 8)), np.log([p[0] for p in pts]), [p[1] for p in pts])))
def conv(x, ir): n = len(x); h = np.zeros((n, ir.shape[1] if ir.ndim > 1 else 1)); ir = ir if ir.ndim > 1 else ir[:, None]; [np.add(h[:len(b)], b, out=h[:len(b)]) for b in np.split(ir, range(n, len(ir), n))]; return np.fft.irfft(np.fft.rfft(x, axis=0) * np.fft.rfft(h, axis=0), n, axis=0)
def eq(x, *pts): return conv(x, np.fft.irfft(curva(pts)))
def pa(x, f, o=2): return eq(x, (8, -12 * o * np.log2(f / 8)), (f / 2, -12 * o + 0.0), (f, -3), (f * 1.6, 0), (22000, 0)) # tira grave
def pb(x, f, o=2): return eq(x, (8, 0), (f / 1.6, 0), (f, -3), (min(21000, f * 2), -12 * o), (22000, -12 * o * max(1, np.log2(22000 / f))))
def sala(x, s=1.2, lo=250, hi=6500, pre=.012, sem=1):
    r = np.random.default_rng(sem); n = int(s * SR); t = np.arange(n) / SR; ir = r.standard_normal((n, 2)) * np.exp(-6.9 * t / s)[:, None]; b = r.standard_normal((n, 2)) * np.exp(-6.9 * t / (s * .4))[:, None]
    ir = np.vstack([np.zeros((int(pre * SR), 2)), ir * .5 + np.diff(b, axis=0, prepend=0) * .5]); ir /= np.sqrt((ir ** 2).sum(0)); return pb(pa(conv(x, ir), lo, 1), hi, 1)
def eco(x, seg, fb=.45, n=6, hi=4200):
    y = np.zeros_like(x); m = x.mean(1); k = int(seg * SR)
    for i in range(1, n): y[:, i % 2] += np.roll(m, k * i) * fb ** i
    return pb(pa(y, 300, 1), hi, 1)
def dist(x, g): y = np.tanh(x * g + .12) - np.tanh(.12); return y / np.tanh(g)
def ampli(x, g=14): # guitarra: pré, distorção em dois estágios e caixa
    x = eq(x, (20, -30), (90, -12), (180, -3), (700, 2), (1800, 4), (5000, -4), (12000, -20)); x = x / np.abs(x).max(); x = dist(pa(dist(x, g), 110, 1), 3.2)
    return eq(x, (20, -40), (70, -10), (110, 2), (180, 1), (420, -3), (900, -1), (2300, 4), (3600, 3), (5200, -10), (8000, -32), (20000, -60))
@njit(cache=True)
def _comp(p, lim, raz, at, rl):
    g = np.empty(len(p)); e = 0.0
    for i in range(len(p)): v = p[i]; e = e + (v - e) * (at if v > e else rl); g[i] = 1.0 if e <= lim else (e / lim) ** (1 / raz - 1)
    return g
def comp(x, limdb=-14, raz=3, at=.008, rl=.12): p = np.abs(x).max(1); p = np.concatenate([p, p]); g = _comp(p, db(limdb), raz, 1 - np.exp(-1 / (at * SR)), 1 - np.exp(-1 / (rl * SR)))[len(x):]; return x * g[:, None]
def teto(x, c=.89): # limitador com antecipação
    p = np.abs(x).max(1); w = 220; p3 = np.concatenate([p, p, p]); from_ = np.lib.stride_tricks.sliding_window_view(np.pad(p3, (0, w - 1)), w).max(1); g = np.minimum(1, c / np.maximum(from_, 1e-9)); g = _suave(g, 1 - np.exp(-1 / (.09 * SR))); k = np.ones(w) / w; g = np.convolve(g, k)[:len(p3)]; return np.clip(x * g[len(x):2 * len(x), None], -c, c)
@njit(cache=True)
def _suave(g, r):
    o = np.empty(len(g)); e = 1.0
    for i in range(len(g)): e = g[i] if g[i] < e else e + (g[i] - e) * r; o[i] = e
    return o
@njit(cache=True)
def svf(x, fc, q, tipo): # filtro que se move
    lo = 0.0; bd = 0.0; o = np.empty(len(x)); k = 1 / q
    for i in range(len(x)):
        g = np.tan(np.pi * min(fc[i], 18000.0) / 44100); a1 = 1 / (1 + g * (g + k)); v3 = x[i] - lo; v1 = a1 * (bd + g * v3); v2 = lo + g * v1; bd = 2 * v1 - bd; lo = 2 * v2 - lo; o[i] = v2 if tipo == 0 else (v1 if tipo == 1 else x[i] - k * v1 - v2)
    return o
# ---------- síntese ----------
est = lambda m, p=0: np.stack([m * np.cos((p + 1) * np.pi / 4), m * np.sin((p + 1) * np.pi / 4)], 1) * 1.414
def fase(f, n, i0=0): return (i0 + np.cumsum(np.broadcast_to(f, n)) / SR) % 1
def serra(f, n, i0=0.0):
    f = np.broadcast_to(f, n); p = fase(f, n, i0); d = f / SR; y = 2 * p - 1; a = p < d; y[a] -= -(p[a] / d[a] - 1) ** 2; b = p > 1 - d; y[b] -= ((p[b] - 1) / d[b] + 1) ** 2; return y
def quad(f, n, larg=.5): return (serra(f, n) - serra(f, n, larg)) * .7
def env(n, a, d, s=0, r=.03): t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * (s + (1 - s) * np.exp(-np.maximum(0, t - a) / d)); k = min(n, int(r * SR)); e[-k:] *= np.linspace(1, 0, k); return e
def bumbo(f=50, topo=190, dec=.28, clique=.5, g=2.2): n = int(.55 * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * np.cumsum(f + (topo - f) * np.exp(-t / .028)) / SR) * env(n, .001, dec, 0, .08); x = np.tanh(x * g) / np.tanh(g) + clique * R.standard_normal(n) * np.exp(-t / .0025) * .5; return est(x) * .9
def b808(m, dur, de=None, g=2.6): n = int((dur + .05) * SR); t = np.arange(n) / SR; f = hz(m) * (1 + 1.6 * np.exp(-t / .018)); f = f if de is None else hz(m) + (hz(de) - hz(m)) * np.exp(-t / .05); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .003, 1.1, .1, .05); return est(np.tanh(x * g + .2 * x ** 2) / np.tanh(g))
def reese(m, dur, fc=700, mov=.5, bat=.35): n = int((dur + .03) * SR); t = np.arange(n) / SR; f = hz(m); x = serra(f * 1.006, n, .1) + serra(f * .994, n, .6) + .7 * serra(f * 2.003, n, .3); c = fc * (1 + mov * np.sin(2 * np.pi * t / (bat * 4))) ; x = svf(np.tanh(x * .9), c, 1.1, 0); y = est(x * .5 * env(n, .004, 9, .9, .03)); y[:, 1] = np.roll(y[:, 1], 90); return y + est(np.sin(2 * np.pi * f * t) * .75 * env(n, .004, 9, .9, .03))
def facada(ms, dur, fc=2600, dec=.18, q=1.4): # acorde curto e brilhante
    n = int((dur + .25) * SR); t = np.arange(n) / SR; L = np.zeros(n); Q = np.zeros(n)
    for i, m in enumerate(ms): L += serra(hz(m) * 1.004, n, .13 * i) + serra(hz(m) * .998, n, .37 * i); Q += serra(hz(m) * .996, n, .21 * i) + serra(hz(m) * 1.002, n, .53 * i)
    c = 250 + fc * np.exp(-t / dec); e = env(n, .003, dec * 1.6, 0, .05); return np.stack([svf(L, c, q, 0) * e, svf(Q, c, q, 0) * e], 1) / (1.6 * len(ms))
def tapete(ms, dur, fc=900): n = int((dur + .6) * SR); a = int(.35 * SR); L = sum(serra(hz(m) * 1.003, n, .17 * i) + serra(hz(m) * .997, n, .4 * i) for i, m in enumerate(ms)); Q = sum(serra(hz(m) * 1.005, n, .7 * i) + serra(hz(m) * .996, n, .3 * i) for i, m in enumerate(ms)); e = np.ones(n); e[:a] = np.linspace(0, 1, a); e[-int(.6 * SR):] *= np.linspace(1, 0, int(.6 * SR)); c = fc * (1 + .4 * np.sin(np.arange(n) / SR * 1.1)); return np.stack([svf(L, c, .8, 0) * e, svf(Q, c, .8, 0) * e], 1) / (2.4 * len(ms))
def sino(m, dur=.3): n = int((dur + .25) * SR); t = np.arange(n) / SR; f = hz(m); x = quad(f, n) + .8 * quad(f * 1.483, n); x = svf(x, np.full(n, min(9000., f * 3.2)), 1.2, 1) * (np.exp(-t / .016) * .7 + np.exp(-t / (dur * .55)) * .55); return est(np.tanh(x * 1.6))
def acido(seq, passo, L, corte=500, res=9, mod=2600): # linha 303: (posição, nota, tamanho, acento, liga)
    f = np.zeros(L); a = np.zeros(L); c = np.zeros(L); ult = hz(seq[0][1])
    for p, m, d, ac, lg in seq:
        i, n = int(p * passo * SR), int(d * passo * SR); j = min(L, i + n); t = np.arange(j - i) / SR; f[i:j] = hz(m) + (ult - hz(m)) * np.exp(-t / .03) if lg else hz(m); ult = hz(m); e = np.minimum(1, t / .003) * np.exp(-t / (.35 if not ac else .22)); k = min(200, j - i); e[-k:] *= np.linspace(1, 0, k); a[i:j] = e * (1 if ac else .7); c[i:j] = np.exp(-t / (.09 if ac else .16)) * (1 if ac else .55)
    f[f == 0] = 55; x = serra(f, L); y = svf(x * .8, np.minimum(9000, corte + mod * c), res, 0); return est(np.tanh(y * 1.5) * a)
def sopro(dur, sobe=True): n = int(dur * SR); t = np.linspace(0, 1, n); x = R.standard_normal(n); u = t if sobe else 1 - t; y = svf(x, 250 + 7500 * u ** 2.2, 1.8, 1) * (u ** 1.8); return np.stack([y, np.roll(y, 331)], 1) * .8
def impacto(f=42): n = int(2.6 * SR); t = np.arange(n) / SR; x = np.tanh(2.4 * np.sin(2 * np.pi * np.cumsum(f + 90 * np.exp(-t / .05)) / SR)) * np.exp(-t / .55); y = svf(R.standard_normal(n), 300 + 7000 * np.exp(-t / .3), .8, 0) * np.exp(-t / .5); return est(x * .8) + np.stack([y, np.roll(y, 500)], 1) * .28
# ---------- partitura ----------
VEL = {'X': 1, 'x': .74, 'o': .4, ',': .22}
class Parte:
    def __init__(s, bpm, comp=8, suingue=0): s.bpm, s.p, s.n = bpm, 60 / bpm / 4, comp; s.L = int(round(comp * 16 * s.p * SR)); s.b = {}; s.sw = suingue; s.r = np.random.default_rng(11)
    def poe(s, bus, x, passo, g=1, pan=0, hum=.0):
        b = s.b.setdefault(bus, np.zeros((s.L, 2))); d = s.sw * s.p if int(passo) % 2 and abs(passo - round(passo)) < 1e-6 else 0; i = int((passo * s.p + d + s.r.normal(0, hum)) * SR) % s.L; g = g * np.array([min(1, 1 - pan), min(1, 1 + pan)])
        while len(x): k = min(len(x), s.L - i); b[i:i + k] += x[:k] * g; x = x[k:]; i = 0
    def bate(s, bus, som, pads, g=1, pan=0, hum=.0025): # pads: um padrão por compasso, repetido até o fim
        pads = [pads] if isinstance(pads, str) else pads
        for c in range(s.n):
            q = pads[c % len(pads)].replace(' ', '')
            for i, ch in enumerate(q):
                if ch in VEL: s.poe(bus, som(), c * 16 + i * 16 / len(q), g * VEL[ch] * s.r.uniform(.93, 1.05), pan, hum if ch != 'X' else hum * .4)
    def toca(s, bus, som, comps, g=1, pan=0, tr=0, hum=.002, leg=.92): # "E1/3 -1 G1/2": nota/tamanho em semicolcheias, -n pausa; E1+B1/4 junta notas; ! acento
        comps = [comps] if isinstance(comps, str) else comps
        for c in range(s.n):
            t = c * 16
            for k in comps[c % len(comps)].split():
                if k[0] == '-': t += float(k[1:]); continue
                ac = '!' in k; nn, d = k.replace('!', '').split('/'); d = float(d)
                for m in nn.split('+'): s.poe(bus, som(midi(m) + tr, d * s.p * leg), t, g * (1.12 if ac else 1), pan, hum)
                t += d
    def duck(s, bumbos, quanto=.7, volta=.2): # os graves abrem espaço para o bumbo
        g = np.ones(s.L); n = int(volta * SR); e = 1 - quanto * (1 - np.linspace(0, 1, n) ** 1.6)
        for p in bumbos: i = int(p * s.p * SR); ix = np.arange(i, i + n) % s.L; g[ix] = np.minimum(g[ix], e)
        k = np.hanning(200); k /= k.sum(); return np.fft.irfft(np.fft.rfft(g) * np.fft.rfft(np.pad(k, (0, s.L - 200))), s.L)[:, None]
def pos(pads, n=8): pads = [pads] if isinstance(pads, str) else pads; return [c * 16 + i * 16 / len(q) for c in range(n) for q in [pads[c % len(pads)].replace(' ', '')] for i, ch in enumerate(q) if ch in 'Xx']
def lufs(x): y = eq(x, (8, -40), (38, -6), (90, -1), (500, 0), (1500, 1), (3000, 4), (22000, 4)); k = int(.4 * SR); e = np.array([(y[i:i + k] ** 2).mean(0).sum() for i in range(0, len(y) - k + 1, k // 4)]); e = e[e > e.max() * .03]; return -.691 + 10 * np.log10(e.mean() + 1e-12)
def master(x, alvo): x = eq(x, (8, -50), (26, -18), (40, 0), (22000, 0)); x = x / (np.abs(x).max() + 1e-9); x = comp(x, -11, 2.2, .012, .16); x = x * db(alvo - lufs(x)); x = np.where(np.abs(x) > .6, np.sign(x) * (.6 + .4 * np.tanh((np.abs(x) - .6) / .4)), x); x = teto(x); return x
