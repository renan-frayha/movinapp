from estudio import *
V = 'virtuosity_drums/Samples/'; VP = V + 'perc/close/'; RU = 'karoryfer.big-rusty-drums/Samples/'; VC = 'VCSL/'
baixo = Notas('karoryfer.growlybass/sustain/*_f_rr[12].wav', r'^([a-g]b?\d)_', -12)
stac = Notas('karoryfer.growlybass/staccato/*.wav', r'^([a-g]b?\d)_', -12)
guit = Notas('karoryfer.shinyguitar/Samples/electric/*_vl4_rr[123]*.wav', r'^([a-g]b?\d)_', 0)
marimba = Notas(VC + 'Idiophones/Struck*/Marimba/*_med_*.wav', r'_([A-G]#?\d)_', 12)
vibra = Notas(VC + 'Idiophones/Struck*/Vibraphone/Soft*/*_v2_*.wav', r'_([A-G]#?\d)_', 0)
fm = Notas(VC + 'Electro*/TX81Z/FM*/*_vl2.wav', r'_([A-G]#?[1-6])_', 0)
clavi = Notas(VC + 'Electro*/TX81Z/Clavi*/*_vl3.wav', r'_([A-G]#?\d)_', 24)
def kits():
    return dict(k=Kit(RU + 'kick_24/kick/kick/k_vl1[0-4]*', dur=.35), kv=Kit(V + 'mid/kick/*vl[34]*', dur=.4), s=Kit(V + 'mid/snare/mid_snare_rimshot_vl[6789]*', dur=.5), sc=Kit(V + 'mid/snare/mid_snare_center_vl[12]?.flac', dur=.4), sg=Kit(V + 'mid/snare/mid_snare_center_vl[456].flac', dur=.25), sr=Kit(RU + 'snare_14/rimshot/top/*'), srr=Kit(RU + 'snare_14/rimshot/oh/*'), aro=Kit(V + 'mid/snare/*crossstick_vl*', dur=.3),
        hh=Kit(V + 'mid/hh/*closed_vl3*', dur=.16), hm=Kit(V + 'mid/hh/*half_vl3*', dur=.35), ho=Kit(V + 'mid/hh/*open_vl3*', dur=.55), cr=Kit(V + 'mid/crash/*crash_vl[34]*', RU + 'crash_17/cr/oh/*'), rd=Kit(V + 'mid/ride/*bell*', dur=.7),
        t1=Kit(RU + 'tom_14/center/oh/*vl[456]*', dur=.9), t2=Kit(RU + 'tom_15/center/oh/*vl[456]*', dur=1.0), t3=Kit(RU + 'tom_15/mallet/oh/*vl[567]*', afina=.72, dur=1.3),
        cga=Kit(VP + 'conga/*HitN_101*', dur=.4), cgs=Kit(VP + 'conga/*HitHM1_71*', dur=.22), tb=Kit(VP + 'tumba/*101_127*', dur=.5), agh=Kit(VP + 'agogo/*High_v3*', dur=.3), agl=Kit(VP + 'agogo/*Low_v2*', dur=.3), sh=Kit(VC + 'Idiophones/Struck*/Shaker, Small/*HighFaster*', dur=.16), sh2=Kit(VC + 'Idiophones/Struck*/Shaker, Large/*Shake1D*', dur=.2), pal=Kit(VC + 'Idiophones/Struck*/Claps/Clap_rr*', dur=.35), cb=Kit(VP + 'cowbell/*v3*', dur=.3), tam=Kit(VC + 'Idiophones/Struck*/Tambourine 1/*Hit*', dur=.3), clv=Kit(VP + 'claves/*', dur=.2),
        bd=Kit(VC + 'Membrano*/Struck*/Bass Drum 1/*v7*', VC + 'Membrano*/Struck*/Bass Drum 1/*v6*', dur=1.6), bg=Kit(VC + 'Membrano*/Struck*/Bass Drum 2/bassdrum_hit_ff*', dur=1.8), dk=Kit(VC + 'Membrano*/Struck*/Darbuka/Darbuka_1_hit_vl2*', dur=.5), dt=Kit(VC + 'Membrano*/Struck*/Darbuka/Darbuka_[34]_hit_vl2*', dur=.3), fd=Kit(VC + 'Membrano*/Struck*/Frame Drum/HDrumL_Hit_v3*', VC + 'Membrano*/Struck*/Frame Drum/HDrumL_Hit_v2*', dur=.8), fs=Kit(VC + 'Membrano*/Struck*/Frame Drum/HDrumS_Hit_v[23]*', dur=.4), cht=Kit(VC + 'Idiophones/Struck*/Slapstick/slapstick_rr*', dur=.4), big=Kit(VC + 'Idiophones/Struck*/Anvil/*Hit1*', dur=.5))
K = kits()
def chimbal(dur=.05, f=8000): # chimbal eletrônico
    def h(): n = int((dur + .02) * SR); x = sum(quad(q, n) for q in (3170., 4210., 5430., 6810., 7990.)) + 2.2 * R.standard_normal(n); x = np.diff(x, prepend=0); x = np.diff(x, prepend=0); return est(x / np.abs(x).max() * env(n, .0005, dur * .45, 0, .01))
    return h
def caixa_e(): # caixa de trap: estalo, corpo e palma gravada
    n = int(.3 * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * np.cumsum(195 + 130 * np.exp(-t / .015)) / SR) * np.exp(-t / .07) * .8 + svf(R.standard_normal(n), np.full(n, 1700.), .7, 2) * np.exp(-t / .085) * .7; p = K['pal'](); x = est(np.tanh(1.5 * x)); m = min(len(x), len(p)); x[:m] += p[:m] * .55; return x * .8
REL = []
# volume percebido de cada canal em relação à bateria
NIV = dict(bat=0, sub=-6, tk=-2, tb=-8, dk=-13, cx=-4, hat=-14, sh=-18, perc=-14, pc=-13, cg=-8, ag=-18, big=-21, cr=-14, bx=-4, gr=-4, rs=-5, sb=-3, gt=-5, gt2=-6, ld=-9, hk=-9, st=-11, ac=-9, pl=-14, mb=-8, cl=-12, pd=-13, vb=-6)
def mesa(p, bumbos=(), duck=.6, volta=.18, **m): # m: canal=(volume dB, função opcional, envio sala, envio eco, com duck?)
    d = p.duck(bumbos, duck, volta) if len(bumbos) else 1; o = np.zeros((p.L, 2)); sl = o.copy(); ec = o.copy()
    for c, x in p.b.items():
        t = m.get(c, (0,)); v, f, a, e, k = (*t, *(0, None, 0, 0, 0)[len(t):])
        x = norm(x); x = norm(f(x)) if f else x; x = x * db(NIV[c] - 12 - lufs(x)) * (d if k else 1); o += x; sl += x * a; ec += x * e
    if sl.any(): o += sala(sl, m.get('_sala', 1.1)) * 1.0
    if ec.any(): o += eco(ec, p.p * m.get('_eco', 3)) * d
    return o
norm = lambda x: x / (np.abs(x).max() + 1e-9)
def cola(x, g=1.6, lim=-14): y = comp(x, 20 * np.log10(np.abs(x).max() + 1e-9) + lim, 4, .004, .09); return np.tanh(y / np.abs(y).max() * g) / np.tanh(g) * np.abs(x).max()

# 1. LADEIRA: big beat com guitarra e baixo gravados. 128 bpm, mi menor
def ladeira():
    o = {}; k1, k2 = 'X.....x.X.x.....', 'X.....x.X.x...x.'; s1, sf = '....X..o.o..X..o', '....X..o.o..XxXX'
    rif = ['E1!/2 -1 E1/1 G1/2 A1/1 -1 B1!/2 A1/1 G1/1 E1/2 D1/2', 'E1!/2 -1 E1/1 G1/2 A1/1 -1 D2!/2 B1/1 A1/1 G1/2 A1/1 B1/1']; rf4 = ['C1!/2 -1 C1/1 E1/2 G1/1 -1 A1!/2 G1/1 E1/1 D1/2 D1/1 D#1/1']
    def base(n, hats, guitarra=0, pico=0, kick=1):
        p = Parte(128, 8, .08); ks = [k1, k2]
        if kick: p.bate('bat', K['k'], ks, 1.0); p.bate('bat', K['kv'], ks, .5); p.bate('sub', lambda: bumbo(52, 170, .16, .3), ks, .62); p.bate('bat', K['s'], [s1] * 7 + [sf], .85); p.bate('bat', K['srr'], [s1] * 7 + [sf], .4); p.bate('bat', K['sg'], ['.o......o......o'] , .5)
        p.bate('hat', K['ho'] if pico else K['hh'], hats, .5, .25); p.bate('perc', K['tam'], '....x.......x...', .35, -.3)
        L = (rif + rif[:1] + rf4) if n != 'R' else ['E1!/2 -14', 'E1!/2 -10 D1/2 D#1/2']
        p.toca('bx', baixo, L, .9)
        if guitarra: p.toca('gt', guit, [re.sub(r'([A-G]#?)(\d)', lambda m: m[1] + str(int(m[2]) + 1), x) for x in L], .8); p.toca('gt', guit, [re.sub(r'([A-G]#?)(\d)', lambda m: m[1] + str(int(m[2]) + 1), x) for x in L], .55, 0, 7)
        if pico: p.toca('gt2', guit, ['E3+B3+E4!/6 G3+D4+G4/6 A3+E4+A4/4', 'E3+B3+E4!/6 D3+A3+D4/6 G3+D4+G4/4', 'E3+B3+E4!/6 G3+D4+G4/6 A3+E4+A4/4', 'C3+G3+C4!/8 D3+A3+D4/8'], .7); p.toca('ld', lambda m, d: est(serra(hz(m), int(d * SR)) * env(int(d * SR), .004, .4, .3)), ['E5/1 -1 E5/1 D5/1 -2 B4/2 -2 A4/1 B4/1 -1 G4/1 E4/2', '-4 E5/1 G5/1 E5/1 D5/1 B4/2 D5/2 E5/4'], .35); p.bate('cr', K['cr'], ['X...............', '................', '........X.......', '................'], .5)
        if n == 'R': p.toca('gt', guit, ['E2/1 -1 E2/1 -3 G2/1 -1 E2/1 -3 D2/1 -1 E2/1 -1'], .5, leg=.35); p.bate('perc', K['cga'], 'x..o..x...o.x...', .4, .3); p.bate('perc', K['pal'], ['................'] * 7 + ['........x.x.xxxx'], .6)
        return mesa(p, pos(ks) if kick else (), .45, .12, bat=(0, lambda x: cola(x, 2.2), .07), sub=(-3,), hat=(-9, None, .05), perc=(-10, None, .2), bx=(-3, lambda x: norm(dist(eq(x, (30, -8), (80, 2), (300, 0), (1200, 4), (5000, -6), (20000, -24)), 2.2)) * .7, 0, 0, 1), gt=(-8 if n != 'R' else -14, lambda x: ampli(x, 16), .12), gt2=(-9, lambda x: ampli(x, 22), .16), ld=(-17, None, .2, .35), cr=(-13, None, .1), _sala=.9)
    o['A'] = base('A', 'x.x.x.x.x.x.x.x.'); o['A2'] = base('A', 'x.xox.xox.xox.xo', 1); o['B'] = base('B', 'x.x.x.x.x.x.x.x.', 1); o['B2'] = base('B', 'xoxoxoxoxoxoxoxo', 1); o['C'] = base('C', 'x...x...x...x...', 1, 1); o['R'] = base('R', 'x...x...x...x...', 0, 0, 0); return 128, o
# 2. BAILE: funk brasileiro com atabaque e grave. 132 bpm, lá menor
def baile():
    o = {}; kk, ss = ['X.......x.x.....', 'X.......x.x...x.'], '...X..X.....X...'
    gancho = ['A4/1 -2 A4/1 -2 C5/1 -1 A4/1 -2 G4/1 -1 E4/1 -2', 'A4/1 -2 A4/1 -2 C5/1 -1 D5/1 -2 E5/1 -1 C5/1 -2', 'A4/1 -2 A4/1 -2 C5/1 -1 A4/1 -2 G4/1 -1 E4/1 -2', 'F4/1 -2 F4/1 -2 G4/1 -1 G#4/1 -2 G#4/1 -1 B4/1 -2']
    gr = ['A1!/6 -2 A1/2 A1/2 C2/2 -2', 'A1!/6 -2 A1/2 G1/2 E1/4', 'A1!/6 -2 A1/2 A1/2 C2/2 -2', 'F1!/6 -2 G1/2 G#1/6']
    def base(n, nv):
        p = Parte(132, 8)
        if n != 'R': p.bate('bat', lambda: bumbo(54, 230, .2, .6, 3), kk, 1); p.bate('bat', K['k'], kk, .4); p.bate('cx', caixa_e, [ss] * 3 + ['...X..X.....X.xx'], .8); p.bate('cx', K['cgs'], ss, .55); p.toca('gr', lambda m, d: b808(m, d), gr, .8)
        p.bate('cg', K['cga'], ['..x..x.x..x..x.x', '..x..x.x..x.xx.x'], .5, .25); p.bate('cg', K['tb'], ['x......xx.....x.', 'x......xx...x...'], .55, -.25); p.bate('cg', K['cgs'], '....x..o....x.oo', .4, .1)
        if nv >= 1: p.bate('hat', chimbal(.05), 'x.xxx.xxx.xxx.xx', .4, .2); p.bate('hat', K['sh'], 'xoxoxoxoxoxoxoxo', .4, -.35)
        if nv >= 2: p.toca('hk', lambda m, d: sino(m, .22), gancho, .7); p.bate('ag', K['agh'], 'x..x..x...x.x...', .35, .4)
        if nv >= 3: p.toca('st', lambda m, d: facada([m], .12, 4200, .1), [re.sub(r'([A-G]#?)(\d)', lambda m: f'{m[1]}{int(m[2]) - 1}+{m[1]}{m[2]}', x) for x in gancho], .6); p.bate('bat', K['s'], '............X...', .5); p.bate('cr', K['cr'], ['X...............'] + ['................'] * 3, .5); p.bate('hat', chimbal(.16), '..x...x...x...x.', .5)
        if n == 'R': p.toca('hk', lambda m, d: marimba(m, .5), gancho, .6); p.bate('cg', K['pal'], '....x.......x...', .5)
        return mesa(p, pos(kk) if n != 'R' else (), .6, .16, bat=(0, lambda x: cola(x, 2)), cx=(-3, lambda x: cola(x, 1.6), .1), gr=(-4, lambda x: eq(dist(norm(x), 2.4), (30, 0), (200, 0), (900, 3), (4000, -8), (12000, -30)) * .8, 0, 0, 1), cg=(-6, None, .16), hat=(-13, None, .04), hk=(-13 if n != 'R' else -9, None, .18, .3, 1), st=(-13, None, .2, .25, 1), ag=(-18, None, .2), cr=(-14,), _sala=.8)
    o['A'] = base('A', 1); o['A2'] = base('A', 1.5); o['B'] = base('B', 2); o['B2'] = base('B', 2.5); o['C'] = base('C', 3); o['R'] = base('R', 0); return 132, o
# 3. TATAME: tambores de guerra e grave arrastado. 96 bpm, ré menor
def tatame():
    o = {}; kk = ['X..x..X...x.X...', 'X..x..X...x.X.xx']
    sinos = ['D5/1 -1 D5/1 -1 F5/1 -1 D5/1 -1 A4/1 -1 C5/1 -1 D5/1 -3', 'D5/1 -1 D5/1 -1 F5/1 -1 G5/1 -1 F5/1 -1 D#5/1 -1 D5/1 -3', 'A#4/1 -1 A#4/1 -1 D5/1 -1 A#4/1 -1 A4/1 -1 G4/1 -1 A4/1 -3', 'A#4/1 -1 A4/1 -1 G4/1 -1 A4/1 -1 A#4/1 -1 C5/1 -1 D#5/2 D5/2']
    gr = ['D1!/6 -4 D1/2 F1/4', 'D1!/6 -4 D1/2 D#1/4', 'A#0!/6 -4 A#0/2 D1/4', 'G1!/6 -2 F1/4 D#1/4']
    def base(n, nv):
        p = Parte(96, 8)
        p.bate('tk', K['bd'], kk if n != 'R' else 'X...........x...', .9); p.bate('tk', K['t3'], kk if n != 'R' else '......x.........', .7); p.bate('tb', K['t2'], ['..x..x..x..x..xx', '..x..x..x.xxx.x.'], .5, -.35); p.bate('tb', K['fd'], ['x.o.x.o.x.o.x.o.', 'x.o.x.o.x.oox.oo'], .45, .3)
        p.bate('dk', K['dk'], ['x..x..x.x..x..x.'], .4, .2); p.bate('dk', K['dt'], ['.oo.oo.o.oo.oo.o', '.oo.oo.o.ooxoxoo'], .4, -.2)
        if n != 'R': p.bate('cx', caixa_e, '........X.......', .9); p.bate('cx', K['sr'], ['........X.......'] * 3 + ['........X..x.xxx'], .5); p.bate('bat', lambda: bumbo(44, 200, .3, .5, 3), kk, .8); p.toca('gr', lambda m, d: b808(m, d, m + 5), gr, .9, 0, 12)
        if nv >= 1: p.bate('hat', chimbal(.045), ['x.x.x.x.x.x.x.x.', 'x.x.x.xxx.x.xxxx'], .4)
        if nv >= 2: p.toca('hk', lambda m, d: sino(m, .3), sinos, .8); p.bate('big', K['big'], '....x.......x...', .3, .4)
        if nv >= 3: p.toca('rs', lambda m, d: reese(m, d, 900, .5, 60 / 96 / 2), ['D2/16', 'D2/12 D#2/4', 'A#1/16', 'G2/8 D#2/8'], .7); p.bate('tb', K['t1'], ['x...x...x.x.xxxx'], .55, .4); p.bate('cr', K['cr'], ['X...............', '................'], .6); p.toca('gt', guit, ['D2+A2+D3!/12 F2+C3/4', 'D2+A2+D3!/12 D#2+A#2/4', 'A#1+F2+A#2!/12 D2+A2/4', 'G2+D3!/8 D#2+A#2/8'], .7)
        return mesa(p, pos(kk) if n != 'R' else (), .5, .2, tk=(-1, lambda x: cola(x, 1.8), .2), tb=(-5, lambda x: cola(x, 1.4), .22), dk=(-9, None, .2), bat=(-4,), cx=(-3, lambda x: cola(x, 1.7), .18), gr=(-5, lambda x: eq(dist(norm(x), 2.8), (30, 0), (200, 0), (1000, 4), (4000, -8), (12000, -30)) * .8, 0, 0, 1), hat=(-17, None, .05), hk=(-11, lambda x: pb(norm(dist(norm(x), 2)) * .6, 5200), .2, .28), big=(-20, None, .4), rs=(-11, None, .05, 0, 1), gt=(-10, lambda x: ampli(x, 24), .15), cr=(-15, None, .2), _sala=1.9, _eco=3)
    o['A'] = base('A', 0); o['A2'] = base('A', 1); o['B'] = base('B', 2); o['B2'] = base('B', 2.5); o['C'] = base('C', 3); o['R'] = base('R', 0); return 96, o
# 4. MOTOR: batida reta e linha ácida. 132 bpm, fá menor
def motor():
    o = {}; kk = 'X...X...X...X...'; ac = [(0, 'F1', 0, 1), (2, 'F1', 0, 0), (3, 'F2', 1, 0), (5, 'G#1', 0, 1), (6, 'F1', 0, 0), (8, 'F1', 0, 0), (9, 'C2', 1, 1), (11, 'F1', 0, 0), (12, 'D#2', 0, 1), (14, 'F1', 0, 0), (15, 'E1', 1, 0)]
    def base(n, nv):
        p = Parte(132, 8); R4 = [0, 0, -4, 3] if nv >= 2 else [0, 0, 0, 0]
        if n != 'R': p.bate('bat', lambda: bumbo(49, 210, .22, .55, 3), kk, 1); p.bate('cx', K['pal'], '....X.......X...', .8); p.bate('cx', caixa_e, ['....x.......x...'] * 7 + ['....x..x..x.xxxx'], .45)
        p.bate('hat', chimbal(.13), '..X...X...X...X.', .55); p.bate('hat', chimbal(.035), 'xoxoxoxoxoxoxoxo' if nv >= 1 else 'o.o.o.o.o.o.o.o.', .35, .3)
        for c in range(8):
            r = R4[(c // 2) % 4]
            for i in range(16):
                if n != 'R' and i % 4: p.poe('bx', b808(29 + 12 + r, p.p * .8, None, 3)[:int(p.p * .85 * SR)], c * 16 + i, .55 if i % 4 != 2 else .8)
        if nv >= 1 or n == 'R':
            sq = [(c * 16 + q, midi(m) + 12 + R4[(c // 2) % 4], 1.6 if l else .8, a, l) for c in range(8) for q, m, l, a in ac]; ab = np.linspace(.35, 1.25, p.L) if n in 'AR' else 1; x = acido(sq, p.p, p.L, 260 if n == 'R' else 420, 7, 1200 if n == 'R' else 3200 if nv >= 2 else 2000); p.b['ac'] = x
        if nv >= 2: p.toca('st', lambda m, d: facada([m, m + 3, m + 7, m + 10], d, 3600, .14), ['-3 F4/1 -2 F4/1 -3 F4/1 -5', '-3 F4/1 -2 F4/1 -3 F4/1 -2 F4/1 -2', '-3 C#4/1 -2 C#4/1 -3 C#4/1 -5', '-3 G#4/1 -2 G#4/1 -3 D#4/1 -2 D#4/1 -2'], .8); p.bate('pc', K['cga'], '..x..x..x..x..x.', .4, -.3)
        if nv >= 3: p.toca('ld', lambda m, d: facada([m, m + 12], d, 5000, .22, 2), ['F5/2 -1 G#5/2 -1 C5/2 F5/2 -1 D#5/2 -1 C5/2', 'F5/2 -1 G#5/2 -1 C6/2 A#5/2 -1 G#5/2 -1 F5/2', 'C#5/2 -1 F5/2 -1 G#5/2 F5/2 -1 D#5/2 -1 C#5/2', 'D#5/2 -1 G#5/2 -1 C6/2 A#5/2 -1 G#5/2 -1 G5/2'], .7); p.bate('hat', K['rd'], 'x.x.x.x.x.x.x.x.', .3, -.3); p.bate('cr', K['cr'], ['X...............'] + ['................'] * 3, .5)
        if n == 'R': p.toca('pd', lambda m, d: tapete([m, m + 3, m + 7, m + 10], d, 1100), ['F3/16', '-16', 'C#3/16', 'D#3/16'], .7); p.bate('pc', K['pal'], '....x.......x...', .4)
        return mesa(p, pos(kk) if n != 'R' else (), .75, .2, bat=(0, lambda x: cola(x, 1.8)), cx=(-5, None, .14), hat=(-13, None, .03, 0, 1), bx=(-5, lambda x: eq(dist(norm(x), 3), (30, 0), (250, 0), (900, 4), (5000, -10), (16000, -30)) * .7, 0, 0, 1), ac=(-11 if n != 'R' else -9, lambda x: norm(dist(x, 2)) * .9, .08, .22, 1), st=(-10, None, .22, .3, 1), ld=(-12, None, .2, .3, 1), pc=(-14, None, .2), pd=(-10, None, .3), cr=(-14,), _sala=1.3)
    o['A'] = base('A', 0); o['A2'] = base('A', 1); o['B'] = base('B', 2); o['B2'] = base('B', 2.5); o['C'] = base('C', 3); o['R'] = base('R', 0); return 132, o
# 5. CORRE: drum and bass com bateria gravada. 174 bpm, fá sustenido menor
def corre():
    o = {}; kk, ss = ['X.........X.....', 'X..x......X.....'], ['....X.......X...', '....X.......X..x']
    def base(n, nv):
        p = Parte(174, 8)
        if n != 'R': p.bate('bat', K['k'], kk, .9); p.bate('bat', lambda: bumbo(56, 220, .12, .5), kk, .7); p.bate('bat', K['sr'], ss[:1] * 3 + ss[1:], .95); p.bate('bat', K['sc'], ss, .6); p.bate('bat', K['sg'], ['.......o.o.....o', '.......o.o....oo'], .7)
        p.bate('hat', K['hh'], 'x.xox.x.x.xox.x.', .5, .2)
        if nv >= 1: p.bate('hat', K['hm'], 'x...x...x...x...', .35, .2); p.bate('hat', K['sh'], 'xoxoxoxoxoxoxoxo', .5, -.3)
        bx = ['F#1/6 -1 F#1/3 A1/6', 'F#1/6 -1 E1/3 C#1/6', 'D1/6 -1 D1/3 F#1/6', 'E1/6 -1 E1/3 G#1/3 B1/3'] if nv >= 2 else ['F#1/16', 'F#1/10 E1/6', 'D1/16', 'E1/16']
        if n != 'R': p.toca('rs', lambda m, d: reese(m, d, 1500 if nv >= 2 else 600, .6, 60 / 174 * (.75 if nv >= 2 else 2)), bx, .8, 0, 0)
        p.toca('pd', lambda m, d: tapete([m, m + 7, m + 12, m + 15 if m != 50 and m != 52 else m + 16], d, 1500 if n == 'R' else 1000), ['F#3/16', '-16', 'D3/16', 'E3/16'], .6)
        if nv >= 2 or n == 'R': p.toca('pl', lambda m, d: facada([m], .1, 5200, .09), ['F#5/2 -1 C#5/2 -1 A4/2 C#5/2 -1 F#5/2 -1 G#5/2', 'A5/2 -1 G#5/2 -1 F#5/2 C#5/2 -1 E5/2 -1 F#5/2', 'F#5/2 -1 D5/2 -1 A4/2 D5/2 -1 F#5/2 -1 A5/2', 'G#5/2 -1 E5/2 -1 B4/2 E5/2 -1 G#5/2 -1 B5/2'], .7)
        if nv >= 3: p.bate('bat', K['k'], '..x.......xx....', .5); p.bate('cr', K['cr'], ['X...............'] + ['................'] * 3, .6); p.bate('hat', K['ho'], '..x...x...x...x.', .4); p.toca('ld', lambda m, d: facada([m, m + 7], d, 6000, .3, 1.6), ['F#4/3 F#4/3 A4/2 -8', '-8 G#4/3 F#4/3 E4/2', 'F#4/3 F#4/3 A4/2 -8', 'B4/3 A4/3 G#4/2 E4/8'], .8)
        return mesa(p, pos(kk) if n != 'R' else (), .5, .11, bat=(0, lambda x: cola(x, 2.4), .08), hat=(-9, lambda x: pa(x, 400), .05), rs=(-5, lambda x: norm(dist(norm(x), 1.8)) * .75, .03, 0, 1), pd=(-13 if n != 'R' else -7, None, .3), pl=(-15 if n != 'R' else -10, None, .25, .4, 1), ld=(-9, None, .25, .3, 1), cr=(-13, None, .1), _sala=1.2)
    o['A'] = base('A', 0); o['A2'] = base('A', 1); o['B'] = base('B', 2); o['B2'] = base('B', 2.5); o['C'] = base('C', 3); o['R'] = base('R', 0); return 174, o
# 6. FERRO: trap pesado com guitarra grave. 144 bpm (72 no corpo), ré menor
def ferro():
    o = {}; kk = ['X......x..X.....', 'X..x......X...x.']; ch = ['D2!/1 D2/1 -1 D2!/1 -1 D2/1 D2/1 -1 D2!/1 -1 F2!/2 -1 D2/1 G#2!/2', 'D2!/1 D2/1 -1 D2!/1 -1 D2/1 D2/1 -1 A#2!/3 A2!/3 F2/2']
    rolo = ['x.x.x.x.x.x.x.x.', 'x.x.x.xxx.x.x.x.', 'x.x.x.x.x.x.xxxx', 'x.x.x.x.x.x.x.x.']
    def base(n, nv):
        p = Parte(144, 8)
        if n != 'R': p.bate('bat', lambda: bumbo(48, 230, .2, .7, 3), kk, .9); p.bate('bat', K['k'], kk, .6); p.bate('cx', caixa_e, '........X.......', 1); p.bate('cx', K['sr'], ['........X.......'] * 7 + ['........X.x.xxxx'], .8); p.bate('cx', K['s'], '........X.......', .5); p.toca('gr', lambda m, d: b808(m, d), ['D1!/7 D1/3 D1/6', 'D1!/3 D1/7 F1/4 D#1/2', 'A#0!/7 A#0/3 A#0/6', 'G1!/3 G1/7 A1/6'], .9, 0, 12)
        p.bate('hat', chimbal(.04), rolo, .45, .15); p.bate('hat', chimbal(.022), ['................'] * 3 + ['........................xxxxxxxx'], .4, -.2)
        if nv >= 1: p.toca('gt', guit, ch, .9, leg=.8); p.toca('gt', guit, ch, .6, 0, 7, leg=.8)
        if nv >= 2: p.toca('hk', lambda m, d: fm(m, d + .2), ['D5/2 -2 F5/2 -2 E5/2 -2 A4/4', 'D5/2 -2 F5/2 -2 G5/2 -2 E5/4', 'D5/2 -2 F5/2 -2 E5/2 -2 A#4/4', 'D5/2 -2 C5/2 -2 A#4/2 -2 A4/4'], .6)
        if nv >= 3: p.toca('gt2', guit, ['D3+A3+D4!/16', 'D3+A3+D4!/10 F3+C4/6', 'A#2+F3+A#3!/16', 'G2+D3+G3!/8 A2+E3+A3/8'], .9); p.bate('cr', K['cr'], ['X...............', '................'], .7); p.bate('hat', K['ho'], 'x...x...x...x...', .5)
        if n == 'R': p.toca('hk', lambda m, d: fm(m, d + .3), ['D4/4 F4/4 E4/4 A3/4', 'D4/4 F4/4 G4/4 E4/4', 'D4/4 F4/4 E4/4 A#3/4', 'D4/4 C4/4 A#3/4 A3/4'], .8); p.toca('pd', lambda m, d: tapete([m, m + 7], d, 700), ['D3/16', '-16', 'A#2/16', 'G2/16'], .7); p.bate('cx', K['aro'], '........x.......', .5)
        return mesa(p, pos(kk) if n != 'R' else (), .5, .16, bat=(0, lambda x: cola(x, 2)), cx=(-1, lambda x: cola(x, 2), .16), gr=(-4 if n != 'R' else -9, lambda x: eq(dist(norm(x), 2.6 if n != 'R' else .6), (30, 0), (200, 0), (900, 4), (4000, -8), (12000, -30)) * .8, 0, 0, 1), hat=(-13, None, .03), gt=(-6, lambda x: ampli(x, 26), .06), gt2=(-8, lambda x: ampli(x, 30), .15), hk=(-14 if n != 'R' else -7, None, .3, .35), cr=(-12, None, .1), pd=(0, None, .3), _sala=1.5)
    o['A'] = base('A', 0); o['A2'] = base('A', 1); o['B'] = base('B', 2); o['B2'] = base('B', 2.5); o['C'] = base('C', 3); o['R'] = base('R', 0); return 144, o
# 7. SOL: batida afro com marimba e congas. 120 bpm, lá dórico
def sol():
    o = {}; kk = 'X...X...X...X...'; mb = ['A4/1 -1 C5/1 E5/1 -1 D5/1 -1 C5/1 -1 E5/1 -1 G5/1 -1 E5/1 D5/1 C5/1', 'A4/1 -1 C5/1 E5/1 -1 D5/1 -1 C5/1 -1 A4/1 -1 G4/1 -1 A4/1 C5/1 D5/1', 'A4/1 -1 D5/1 F#5/1 -1 E5/1 -1 D5/1 -1 F#5/1 -1 A5/1 -1 F#5/1 E5/1 D5/1', 'B4/1 -1 E5/1 G5/1 -1 F#5/1 -1 E5/1 -1 D5/1 -1 B4/1 -1 D5/1 E5/1 G5/1']
    bxl = ['A1!/3 -3 A1/1 -1 G1/2 -1 A1/2 -1 C2/2', 'A1!/3 -3 A1/1 -1 E1/2 -1 G1/2 -1 G#1/2', 'D2!/3 -3 D2/1 -1 C2/2 -1 D2/2 -1 F#1/2', 'E1!/3 -3 E1/1 -1 G1/2 -1 B1/2 -1 G#1/2']
    def base(n, nv):
        p = Parte(120, 8, .1)
        if n != 'R': p.bate('bat', lambda: bumbo(50, 170, .2, .3, 2), kk, .95); p.bate('bat', K['kv'], kk, .3); p.toca('bx', stac, bxl, .9); p.bate('cx', K['pal'], '....x.......x...', .55)
        p.bate('cg', K['cga'], ['......x.x.....xx', '......x.x..x..xx'], .55, .25); p.bate('cg', K['tb'], ['..............x.', '..x...........x.'], .55, -.25); p.bate('cg', K['cgs'], 'o.oox.o.o.oox.o.', .45, .1); p.bate('sh', K['sh'], 'xoXoxoXoxoXoxoXo', .5, -.3)
        if nv >= 1: p.bate('hat', K['hm'], '..x...x...x...x.', .45, .2); p.bate('cg', K['clv'], ['x..x..x...x.x...'], .3, .4)
        if nv >= 1 or n == 'R': p.toca('mb', lambda m, d: marimba(m, .6), mb, .7)
        if nv >= 2 or n == 'R': p.toca('ac', lambda m, d: fm(m, d + .1), ['-3 A3+C4+E4+G4/2 -5 A3+C4+E4+G4/3 -3', '-3 A3+C4+E4+G4/2 -5 G3+B3+E4/3 -3', '-3 A3+D4+F#4+C5/2 -5 A3+D4+F#4+C5/3 -3', '-3 G3+B3+E4+F#4/2 -5 G#3+B3+E4/3 -3'], .5)
        if nv >= 3: p.toca('ld', lambda m, d: facada([m, m + 12], d, 3800, .2), ['A4/3 C5/3 E5/2 -2 D5/2 C5/2 A4/2', '-8 G4/2 A4/2 C5/2 D5/2', 'F#5/3 E5/3 D5/2 -2 C5/2 D5/4', 'E5/3 D5/3 B4/2 -2 G4/2 G#4/2 B4/2'], .6); p.bate('cg', K['agh'], 'x.x..x..x.x..x..', .3, .35); p.bate('cg', K['agl'], '....x..x.....xx.', .3, .35); p.bate('cr', K['cr'], ['X...............'] + ['................'] * 3, .4); p.bate('hat', K['ho'], '..x...x...x...x.', .4)
        return mesa(p, pos(kk) if n != 'R' else (), .55, .2, bat=(0, lambda x: cola(x, 1.5)), cx=(-7, None, .2), bx=(-3, lambda x: eq(comp(norm(x), -18, 4), (30, -4), (70, 3), (300, 0), (1000, 3), (5000, -8), (16000, -30)) * 1.4, 0, 0, 1), cg=(-5, None, .15), sh=(-13, None, .08), hat=(-14, None, .05), mb=(-7, None, .2, .22), ac=(-11, None, .22, .1, 1), ld=(-13, None, .25, .3, 1), cr=(-16, None, .1), _sala=1.3)
    o['A'] = base('A', 0); o['A2'] = base('A', 1); o['B'] = base('B', 2); o['B2'] = base('B', 2.5); o['C'] = base('C', 3); o['R'] = base('R', 0); return 120, o
# 8. RAIZ: levada orgânica de baixo, agogô e guitarra limpa. 96 bpm, sol dórico
def raiz():
    o = {}; kk = ['X..x....x.X.....', 'X..x....x.X...x.']
    bxl = ['G1!/2 -1 G1/1 -2 A#1/2 C2!/2 -1 D2/1 -2 F1/2', 'G1!/2 -1 G1/1 -2 A#1/2 C2!/2 C#2/1 D2/1 -1 F2/1 D2/2', 'C2!/2 -1 C2/1 -2 E2/2 G1!/2 -1 A1/1 -2 A#1/2', 'C2!/2 -1 C2/1 -2 E1/2 F1!/2 -1 F1/1 -1 F#1/1 F1/2']
    def base(n, nv):
        p = Parte(96, 8, .16)
        if n != 'R': p.bate('bat', K['kv'], kk, .85); p.bate('bat', K['k'], kk, .5); p.bate('bat', K['aro'] if nv < 2 else K['sc'], ['....x..o....x...', '....x..o.o..x..o'], .7); p.toca('bx', baixo, bxl, .9)
        p.bate('hat', K['hh'], 'x.xxx.xxx.xxx.xx' if nv >= 1 else 'x.x.x.x.x.x.x.x.', .4, .2); p.bate('cg', K['cga'], ['..o.x.o...o.x.xx'], .5, .3); p.bate('cg', K['tb'], ['x......x..x.....'], .5, -.3); p.bate('sh', K['sh'], 'XoxoXoxoXoxoXoxo', .5, -.35)
        p.bate('ag', K['agh'], 'x..x....x.x.....', .35, .4); p.bate('ag', K['agl'], '......x......x.x', .35, .4)
        if nv >= 1 or n == 'R': p.toca('gt', guit, ['-2 A#3+D4+G4/1 -3 A#3+D4+G4/1 -3 A#3+D4+F4/1 -1 A#3+D4+G4/1 -3', '-2 A#3+D4+G4/1 -3 A#3+D4+G4/1 -3 C4+D4+A4/1 A#3+D4+G4/1 -4', '-2 A#3+E4+G4/1 -3 A#3+E4+G4/1 -3 A#3+E4+G4/1 -1 C4+E4+A4/1 -3', '-2 A#3+E4+G4/1 -3 A#3+E4+G4/1 -3 A3+C4+F4/1 -1 A3+C4+D#4/1 -3'], .5, .35, leg=1.0)
        if nv >= 2: p.toca('cl', lambda m, d: clavi(m, d + .02), ['G3/1 -1 G3/1 A#3/1 -2 C4/1 D4/1 -1 C4/1 A#3/1 -1 G3/1 -3', 'G3/1 -1 G3/1 A#3/1 -2 D4/1 F4/1 -1 D4/1 C4/1 -1 A#3/1 G3/1 -2'], .6, -.35)
        if nv >= 3 or n == 'R': p.toca('mb', lambda m, d: marimba(m, .7), ['G5/2 F5/1 D5/2 C5/1 D5/2 A#4/2 C5/1 D5/2 -3', '-4 A#4/1 C5/1 D5/2 F5/2 D5/1 C5/2 -3', 'G5/2 F5/1 E5/2 D5/1 E5/2 C5/2 D5/1 E5/2 -3', '-4 G4/1 A#4/1 C5/2 D#5/2 D5/1 C5/2 A4/3'], .7); 
        if nv >= 3: p.bate('cr', K['cr'], ['X...............'] + ['................'] * 3, .4); p.bate('ag', K['tam'], '....x.......x...', .5); p.bate('hat', K['ho'], '..............x.', .5)
        return mesa(p, pos(kk) if n != 'R' else (), .3, .12, bat=(0, lambda x: cola(x, 1.6), .1), bx=(-2, lambda x: eq(comp(norm(x), -18, 4), (30, -4), (80, 2), (300, 0), (1000, 3), (4500, -6), (16000, -30)) * 1.5, 0, 0, 1), hat=(-11, None, .06), cg=(-5, None, .15), sh=(-12, None, .08), ag=(-15, None, .2), gt=(-9, lambda x: eq(norm(dist(norm(x), 1.2)), (100, -14), (300, 0), (2500, 3), (7000, -4), (16000, -20)) * .7, .15, .12), cl=(-15, None, .12, .15), mb=(-7, None, .2, .2), cr=(-17, None, .1), _sala=1.1)
    o['A'] = base('A', 0); o['A2'] = base('A', 1); o['B'] = base('B', 2); o['B2'] = base('B', 2.5); o['C'] = base('C', 3); o['R'] = base('R', 0); return 96, o
# 9. LUA: pulso lento e profundo para baixar o ritmo. 64 bpm, ré dórico
def lua():
    o = {}; ac = ['D3+A3+C4+F4/16', 'G2+D3+A#3+F4/16' if 0 else 'G2+D3+B3+F4/16', 'C3+G3+B3+E4/16', 'A2+E3+C4+G4/16']
    def base(n, nv):
        p = Parte(64, 8, .06); p.toca('pd', lambda m, d: tapete([m], d, 700), ac, .5); p.toca('sb', lambda m, d: est(np.sin(2 * np.pi * hz(m) * np.arange(int(d * SR)) / SR) * env(int(d * SR), .04, 2.2, .1, .2)), ['D2/7 -3 D2/4 -2', 'G1/7 -3 G1/4 -2', 'C2/7 -3 C2/4 -2', 'A1/7 -3 A1/4 -2'], .8)
        if nv >= 1: p.bate('tb', K['fd'], 'x.........x.....', .6); p.bate('tb', K['fs'], ['......o.....o...', '......o.....o.o.'], .5, .3); p.bate('sh', K['sh2'], 'o.o.o.o.o.o.o.o.', .4, -.3)
        if nv >= 2: p.toca('vb', lambda m, d: vibra(m, 2.5, .6), ['F5/3 E5/3 C5/2 -2 A4/6', '-4 B4/2 D5/2 F5/8', 'E5/3 D5/3 B4/2 -2 G4/6', '-4 C5/2 E5/2 G5/8'], .7)
        if nv >= 3: p.toca('mb', lambda m, d: marimba(m, 1), ['D4/2 A4/2 C5/2 A4/2 D4/2 A4/2 F4/2 A4/2', 'G3/2 D4/2 F4/2 B4/2 G3/2 D4/2 A4/2 D4/2', 'C4/2 G4/2 B4/2 G4/2 C4/2 G4/2 E4/2 G4/2', 'A3/2 E4/2 G4/2 C5/2 A3/2 E4/2 B4/2 E4/2'], .45, -.2)
        return mesa(p, (), pd=(-5, None, .5), sb=(-3,), tb=(-4, None, .3), sh=(-19, None, .2), vb=(-8, None, .5, .3), mb=(-11, None, .4, .15), _sala=3, _eco=3)
    o['A'] = base('A', 1); o['A2'] = base('A', 2); o['B'] = base('B', 3); o['R'] = base('R', 0); return 64, o
ALVO = {'A': -13.5, 'A2': -12.8, 'B': -11.8, 'B2': -11.3, 'C': -10.6, 'R': -17}
TODAS = [ladeira, baile, tatame, motor, corre, ferro, sol, raiz, lua]
if __name__ == '__main__':
    import subprocess, json
    f = dict((x.__name__, x) for x in TODAS)[sys.argv[1]]; bpm, o = f(); PAD = int(.08 * SR); peca = []; t = 0; mapa = {'bpm': bpm, 'p': {}}
    BD = [(25, 90), (90, 250), (250, 1000), (1000, 4000), (4000, 16000)]; REF = np.array([-3.5, -4.5, -7.5, -11, -17.5])
    def faixas5(x): S = (np.abs(np.fft.rfft(x.mean(1))) ** 2); q = np.fft.rfftfreq(len(x), 1 / SR); return np.array([10 * np.log10(S[(q >= a) & (q < b)].sum() / S.sum() + 1e-6) for a, b in BD])
    med = np.mean([faixas5(x) for n, x in o.items() if n != 'R'], 0)
    def ajuste(n, x): g = np.clip((REF - (faixas5(x) if n == 'R' else med)) * (.35 if n == 'R' or bpm == 64 else .8), -7, 8); g[4] = min(g[4], 5); return eq(x, (20, g[0]), (60, g[0]), (150, g[1]), (500, g[2]), (2000, g[3]), (7000, g[4]), (20000, g[4] - 2))
    for n, x in o.items():
        x = ajuste(n, x)
        x = master(x, ALVO[n] - (6 if bpm == 64 else 0)); mapa['p'][n] = [round((t + PAD) / SR, 5), round(len(x) / SR, 5)]; y = np.vstack([x[-PAD:], x, x[:PAD]]); peca.append(y); t += len(y); S = (np.abs(np.fft.rfft(x.mean(1))) ** 2); q = np.fft.rfftfreq(len(x), 1 / SR); bd = [10 * np.log10(S[(q >= a) & (q < b)].sum() / S.sum()) for a, b in [(25, 90), (90, 250), (250, 1000), (1000, 4000), (4000, 16000)]]; cel = pa(x, 280, 2); print(f'{f.__name__:8} {n:2} {len(x)/SR:4.1f}s lufs {lufs(x):5.1f} crista {20*np.log10(np.abs(x).max()/np.sqrt((x**2).mean())):4.1f} | graves..agudos', ' '.join(f'{v:4.0f}' for v in bd), f'| no celular {lufs(cel):5.1f}')
    im = impacto() * (.55 if bpm != 64 else 0) + (np.vstack([K['cr'](), np.zeros((SR * 3, 2))])[:int(2.6 * SR)] * .35 if bpm != 64 else 0); im = np.tanh(im); mapa['hit'] = [round(t / SR + .002, 5), round(len(im) / SR, 5)]; peca.append(im); t += len(im)
    if bpm != 64: sp = sopro(2 * 240 / bpm / 2) * .3; mapa['sobe'] = [round(t / SR, 5), round(len(sp) / SR, 5)]; peca.append(sp)
    y = np.vstack(peca); os.makedirs('sai', exist_ok=True); sf.write(f'sai/{f.__name__}.wav', y, SR, subtype='PCM_16'); json.dump(mapa, open(f'sai/{f.__name__}.json', 'w'))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'sai/{f.__name__}.wav', '-c:a', 'libopus', '-b:a', '112k', f'sai/{f.__name__}.ogg'], check=True)
