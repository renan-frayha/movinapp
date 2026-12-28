// Poses de cada movimento, reconstruídas a partir do vídeo de referência. Metros e graus.
// h quadril | hr, cr, nr giros de quadril, tronco e cabeça [frente, esquerda, tomba, torce]
// L, R mãos { w punho, p cotovelo aponta, f dedos, n palma, c dedos fechados } | l, r pés
import { espelhar, rodar, passos, misturar } from './poses.js';
const G = Math.PI / 180, s = Math.sin, c = Math.cos;
// pé apoiado: x, z da ponta do pé; cal = calcanhar levantado; vira = para onde aponta
const pe = (x, z, { cal = 0, vira = 0, y = -0.013, p = [0, 0, 1] } = {}) => {
  const a = cal * G, b = vira * G;
  return { b: [x, y, z], f: [s(b) * c(a), -s(a), c(b) * c(a)], u: [s(b) * s(a), c(a), c(b) * s(a)], t: [s(b), 0, c(b)], p };
};
// peito do pé no chão, apontando para trás
const peito = (x, z, p = [0, -0.3, 1]) => ({ b: [x, 0.04, z], f: [0, -0.5, -0.87], u: [0, -0.87, 0.5], p });
const chao = (x, z, vira = 0, p = [0, 0, -1]) => ({ w: [x, 0.06, z], p, f: [s(vira * G), 0, c(vira * G)], n: [0, -1, 0] });
const solta = (w, p, t = 0) => ({ w, p, c: 14, t });
const par = (f) => ({ L: f(1), R: f(-1) }), pes = (f) => ({ l: f(1), r: f(-1) });

// 1 Bounces
const bBaixo = { h: [0, 0.965, -0.02], hr: [8, 0, 0], cr: [7, 0, 0], nr: [2, 0, 0],
  ...par(k => solta([k * 0.29, 0.86, 0.08], [k, 0, -1], k * -70)), ...pes(k => pe(k * 0.12, 0.1, { vira: k * 10, p: [k * 0.15, 0, 1] })) };
const bAlto = { h: [0, 1.15, 0], hr: [0, 0, 0], cr: [-1, 0, 0], nr: [0, 0, 0],
  ...par(k => solta([k * 0.38, 1.14, 0.16], [k, 0, -0.8], k * -70)), ...pes(k => pe(k * 0.12, 0.1, { y: 0.065, cal: 38, vira: k * 10, p: [k * 0.15, 0, 1] })) };

// 2 Twist: quadril e pernas para um lado, braços para o outro, saltando
const tw = (v, ar) => {
  const a = v * G, R = (x, z) => [x * c(a) + z * s(a), z * c(a) - x * s(a)];
  const P = k => { const [x, z] = R(k * 0.075, 0.07); return pe(x, z, { vira: v, cal: ar ? 40 : 22, y: ar ? 0.06 : -0.013, p: [s(a), 0, c(a)] }); };
  const q = -v / 50; // braços ao contrário
  return { h: [0, ar ? 1.12 : 0.985, 0], hr: [ar ? 0 : 6, v, 0], cr: [4, -v * 0.45, 0], nr: [0, 0, 0],
    L: solta([0.3 + q * (q > 0 ? 0.26 : 0.42), 1.27, 0.38 - Math.abs(q) * 0.08], [0.5, -0.8, 0], 0), R: solta([-0.3 + q * (q > 0 ? 0.42 : 0.26), 1.27, 0.38 - Math.abs(q) * 0.08], [-0.5, -0.8, 0], 0), l: P(1), r: P(-1) };
};

// 3 Sentado sobre o calcanhar
const seiza = (r) => ({ h: [0, 0.26, -0.2], hr: [2, 0, 0], cr: [2 - r * 3, 0, 0], nr: [4 - r * 3, 0, 0],
  ...par(k => ({ w: [k * 0.15, 0.335, 0.04], p: [k, 0, -0.4], f: [-k * 0.15, -0.25, 1], n: [0, -1, -0.25], c: 6 })), ...pes(k => peito(k * 0.09, -0.36, [k * 0.1, -0.3, 1])) });

// 4 Dog Calf Walk: v = 1 dobra o joelho esquerdo, -1 o direito
const caoMaos = () => par(k => chao(k * 0.2, 0.52, k * -4, [k, 0.2, 0.2]));
const dog = (v) => ({ h: [0, 0.765, -0.135], hr: [128, 0, v * 5], cr: [132, 0, 0], nr: [148, 0, 0], ...caoMaos(),
  l: pe(0.12, -0.58, { cal: v > 0 ? 60 : 10, p: [0.1, -0.5, 1] }), r: pe(-0.12, -0.58, { cal: v < 0 ? 60 : 10, p: [-0.1, -0.5, 1] }) });

// 5 Pump Stretch
const pAlto = { h: [0, 0.7, -0.18], hr: [126, 0, 0], cr: [124, 0, 0], nr: [142, 0, 0], ...caoMaos(), ...pes(k => pe(k * 0.12, -0.8, { cal: 38, p: [k * 0.1, -0.5, 1] })) };
const pMeio = { h: [0, 0.54, 0.03], hr: [98, 0, 0], cr: [84, 0, 0], nr: [66, 0, 0], ...caoMaos(), ...pes(k => pe(k * 0.12, -0.8, { cal: 62, p: [0, -1, 0.3] })) };
const pBaixo = { h: [0, 0.285, 0.21], hr: [58, 0, 0], cr: [19, 0, 0], nr: [-18, 0, 0], ...caoMaos(), ...pes(k => pe(k * 0.12, -0.8, { cal: 84, p: [0, -1, 0.2] })) };

// 6 Lizard Twist: pé direito à frente, mão esquerda no chão, braço direito abre
const lizBase = { h: [0, 0.46, -0.07], hr: [50, 0, 0], L: chao(0.14, 0.44, 0, [1, 0, -0.6]),
  l: pe(0.1, -0.88, { cal: 76, p: [0, -1, 0.35] }), r: pe(-0.3, 0.44, { vira: -12, p: [-0.35, 1, 0.5] }) };
const lizFecha = { ...lizBase, h: [0, 0.45, -0.07], hr: [62, 0, 0], cr: [106, 0, 0, 10], nr: [116, 0, 0, 8], R: { w: [0.02, 0.3, 0.5], p: [-0.8, -1, 0.1], c: 14, t: 0 } };
const lizLado = { ...lizBase, cr: [82, 0, 0, -28], nr: [80, 0, 0, -32], R: { w: [-0.62, 0.68, 0.4], p: [-0.2, -0.2, -1], c: 8, t: 0 } };
const lizAbre = { ...lizBase, cr: [86, 0, 0, -78], nr: [80, 0, 0, -95], R: { w: [-0.1, 1.17, 0.3], p: [-0.3, 0, -1], c: 4, t: 0 } };

// 7 Posição da criança
const crianca = (r) => ({ h: [0, 0.275, -0.42], hr: [78, 0, 0], cr: [110 - r * 3, 0, 0], nr: [114 - r * 2, 0, 0],
  ...par(k => chao(k * 0.19, 0.51, k * -3, [k, 0.3, 0])), ...pes(k => peito(k * 0.1, -0.68, [k * 0.35, -1.1, 1])) });

// 8 Pigeon Pose: perna direita dobrada à frente
const pombo = (r) => ({ h: [0, 0.25, -0.05], hr: [20, 0, 0], cr: [23 - r * 5, 0, 0], nr: [-6 - r * 5, 0, 0],
  ...par(k => ({ w: [k * 0.29, 0.18, 0.1], p: [k * 0.4, 0, -1], f: [k * 0.2, -0.75, 0.65], n: [0, -0.65, -0.75] })),
  r: { b: [0.2, 0.05, 0.19], f: [0.45, 0, 0.89], u: [-0.89, 0, 0.45], p: [-1, -0.28, 1] }, l: peito(0.1, -1.1, [0, -1, 0.2]) });

// 9 90/90 com elevação de quadril: n centro, a joelhos para a esquerda, e quadril sobe
const nCentro = { h: [0, 0.19, -0.17], hr: [-14, 0, 0], cr: [14, 0, 0], nr: [6, 0, 0],
  ...par(k => solta([k * 0.14, 0.64, 0.27], [k, -0.6, 0], 0)), ...pes(k => ({ ...pe(k * 0.3, 0.42, { vira: k * 14 }), j: [k * 0.19, 0.5, 0.12] })) };
const perna90 = { l: { b: [0.0, 0.055, 0.52], f: [0.68, 0, 0.73], u: [0.73, 0, -0.68], j: [0.38, 0.075, 0.12] }, r: { b: [-0.66, 0.055, 0.14], f: [-0.41, 0, 0.91], u: [0.91, 0, 0.41], j: [-0.15, 0.08, 0.28] } };
const nLado = { h: [0, 0.19, -0.15], hr: [-4, 14, 0], cr: [14, 30, 0], nr: [6, 34, 0], L: solta([0.36, 0.62, 0.2], [1, -0.6, 0], 0), R: solta([0.1, 0.62, 0.36], [-0.4, -1, 0], 0), ...perna90 };
const nSobe = { h: [0.12, 0.52, 0.18], hr: [2, 62, 0], cr: [0, 62, 0], nr: [0, 62, 0], L: solta([0.33, 0.44, 0], [-0.7, 0, -0.9], 70), R: solta([0.06, 0.44, 0.47], [-1, 0, 0.1], -70), ...perna90 };

// meio da subida: joelhos continuam apoiados
export const nMeio = { ...nSobe, h: [0.06, 0.41, 0.07], hr: [14, 40, 0], cr: [22, 44, 0], nr: [10, 48, 0], L: solta([0.42, 0.56, 0.2], [0.2, -0.3, -1], 30), R: solta([0.12, 0.56, 0.42], [-1, -0.4, 0], -30) };

// ---------- calistenia ----------
const orelhas = () => par(k => ({ ref: 'cabeca', w: [k * 0.18, 0.0, -0.045], p: [k, -0.45, 0.1], f: [-k * 0.5, 0.85, -0.12], n: [-k * 0.85, -0.5, 0.1], c: 4 }));
const cruzados = () => ({ L: { ref: 'peito', w: [-0.07, 0.03, 0.19], p: [0.5, -1, 0.5], f: [-0.75, 0.6, -0.1], n: [0, 0, -1], c: 10 }, R: { ref: 'peito', w: [0.07, 0.0, 0.225], p: [-0.5, -1, 0.5], f: [0.75, 0.6, -0.1], n: [0, 0, -1], c: 10 } });
const base = (x, o) => pes(k => pe(k * x, 0.1, { vira: k * 24, p: [k * 0.45, 0, 1], ...(o || {}) }));
const agacha = (x, y, maos) => ({ h: [0, y, -0.02 - (1 - y) * 0.42], hr: [4 + (1 - y) * 58, 0, 0], cr: [3 + (1 - y) * 44, 0, 0], nr: [2, 0, 0], ...maos, ...base(x) });

// 10 agachamento com chute e joelho (perna esquerda; a direita é o espelho)
const cAgacha = agacha(0.26, 0.56, orelhas());
const cPe = agacha(0.26, 0.99, orelhas());
const cChute = { h: [-0.2, 1.0, -0.02], hr: [-16, 6, 0], cr: [6, 14, 0, 14], nr: [6, 6, 0], R: solta([-0.03, 1.28, 0.42], [-0.6, -0.6, 0], 0), L: solta([0.44, 1.06, -0.1], [0.4, 0, -1], 60),
  l: { b: [-0.02, 1.2, 0.72], f: [0, 0.94, -0.33], u: [0, -0.33, -0.94], p: [0.2, 1, 0] }, r: pe(-0.26, 0.1, { vira: -20, p: [-0.3, 0, 1] }) };
const cJoelho = { h: [-0.2, 0.99, -0.02], hr: [-6, 8, 0], cr: [24, 16, 0, 26], nr: [18, 10, 0], ...orelhas(),
  l: { b: [0.02, 0.62, 0.36], f: [0, -0.35, 0.94], u: [0, 0.94, 0.35], p: [-0.25, 0.7, 1] }, r: cChute.r };

// 11 agachamento twist: sobe girando sobre os pés
const gira = { h: [0.03, 0.985, 0.02], hr: [2, 62, 0], cr: [2, 78, 0], nr: [0, 78, 0], ...orelhas(),
  l: pe(0.24, 0.08, { vira: 78, cal: 8, p: [1, 0, 0.3] }), r: pe(-0.2, 0.1, { vira: 62, cal: 48, p: [0.9, 0, 0.5] }) };

// 12 prancha no antebraço, joelho ao lado
const ante = k => ({ w: [k * 0.05, 0.045, 0.52], p: [k * 0.35, -1, -0.4], f: [-k * 0.2, 0, 1], n: [0, -1, 0], c: 6 });
const prancha = { h: [0, 0.3, -0.08], hr: [81, 0, 0], cr: [82, 0, 0], nr: [104, 0, 0], ...par(ante), ...pes(k => pe(k * 0.1, -1.08, { cal: 78, p: [k * 1, -0.3, 0.2] })) };
const pJoelho = { ...prancha, h: [0, 0.32, -0.08], hr: [83, 0, -6], l: { b: [0.52, 0.27, -0.34], f: [0.75, -0.6, -0.1], u: [0, 0.1, 1], p: [1, 0.25, 0.7] } };

// 13 agachamento com insistência e panturrilha
const iBaixo = agacha(0.3, 0.52, cruzados()), iPulso = agacha(0.3, 0.66, cruzados());
const iPonta = { ...agacha(0.3, 1.05, cruzados()), h: [0, 1.055, 0.05], ...base(0.3, { cal: 38 }) };

// 14 avanço com toque no chão: perna esquerda à frente, mão direita no chão
const aPe = { h: [0, 1.03, -0.4], hr: [2, 0, 0], cr: [0, 0, 0], nr: [0, 0, 0], ...par(k => solta([k * 0.27, 0.92, -0.34], [k * 0.3, 0, -1], k * -70)), ...pes(k => pe(k * 0.1, -0.32, { p: [k * 0.1, 0, 1] })) };
const aFundo = { h: [0, 0.545, 0.08], hr: [44, 0, 0], cr: [82, 0, 0, 18], nr: [26, 0, 0], R: { w: [-0.17, 0.165, 0.42], p: [-0.5, 0, -1], f: [0, -1, 0.25], n: [0, -0.25, -1], c: 4 }, L: solta([0.36, 0.5, 0.05], [0.4, 0, -1], -60),
  l: pe(0.11, 0.56, { p: [0.1, 1, 1] }), r: pe(-0.1, -0.44, { cal: 66, p: [0, -0.5, 1] }), arco: { l: 0.1 } };
const aVolta = { ...aPe, arco: { l: 0.1 } }, aVoltaD = { ...aPe, arco: { r: 0.1 } };

// 15 agachamento sumô com toque
const sumo = (o) => pes(k => pe(k * 0.46, 0.06, { vira: k * 42, p: [k, 0, 0.8], ...(o || {}) }));
const sAlto = { h: [0, 0.915, -0.04], hr: [8, 0, 0], cr: [10, 0, 0], nr: [8, 0, 0], ...par(k => solta([k * 0.13, 0.82, 0.17], [k, 0, -0.5], k * -40)), ...sumo() };
const sBaixo = { h: [0, 0.43, -0.16], hr: [44, 0, 0], cr: [66, 0, 0], nr: [22, 0, 0], ...par(k => ({ w: [k * 0.07, 0.175, 0.24], p: [k, 0.2, -0.4], f: [0, -1, 0.15], n: [0, -0.15, -1], c: 2 })), ...sumo() };

// 16 prancha sobe e desce
const mao = k => chao(k * 0.19, 0.27, 0, [k * 0.6, 0, -1]);
const alta = { h: [0, 0.45, -0.12], hr: [71, 0, 0], cr: [71, 0, 0], nr: [80, 0, 0], ...par(mao), ...pes(k => pe(k * 0.12, -1.08, { cal: 72, p: [0, -1, 0.2] })) };
const baixaP = { ...prancha, h: [0, 0.3, -0.08], ...pes(k => pe(k * 0.12, -1.08, { cal: 78, p: [k * 1, -0.3, 0.2] })) };
const meia = { h: [0, 0.37, -0.1], hr: [76, 0, 0], cr: [77, 0, 6, 10], nr: [92, 0, 0], L: ante(1), R: mao(-1), l: alta.l, r: alta.r, arco: { R: 0.05 } };
const altaE = { ...alta, arco: { L: 0.05 } }, meiaD = { ...meia, cr: [77, 0, -6, -10], L: mao(1), R: ante(-1), arco: { R: 0.05 } }, baixaE = { ...baixaP, arco: { L: 0.05 } };

// ---------- jiu-jitsu solo ----------
// perna presa ao quadril: fi = quanto a coxa sobe (0 reta para baixo, 180 acima da cabeça), r = comprimento
const perna = (k, fi, r, x = 0.1) => { const S = s(fi * G), C = c(fi * G); return { ref: 'quadril', b: [k * x, -0.07 - r * C, r * S], f: [0, S * 0.8 - C * 0.6, C * 0.8 + S * 0.6], u: [0, C * 0.8 + S * 0.6, -S * 0.8 + C * 0.6], p: [k * 0.12, S, C] }; };
const pernas = (fi, r, x) => pes(k => perna(k, fi, r, x));
const junto = (y = 0, z = 0.36, x = 0.17) => par(k => ({ ref: 'peito', w: [k * x, y, z], p: [k, -0.7, 0], f: [0, 0.3, 1], n: [-k, 0, 0], c: 10 }));
const frente = (y, z) => par(k => solta([k * 0.13, y, z], [k, -0.8, 0], 0));
const pesF = () => pes(k => pe(k * 0.15, 0.1, { vira: k * 12, p: [k * 0.25, 0, 1] }));
const com = (p, o) => ({ ...p, ...o });

// quadrúpede (urso), caranguejo e a passagem de um para o outro
const urso = { h: [0, 0.56, -0.27], hr: [92, 0, 0], cr: [100, 0, 0], nr: [70, 0, 0], ...par(k => chao(k * 0.2, 0.24, 0, [k * 0.6, 0, -1])), ...pes(k => pe(k * 0.16, -0.46, { cal: 58, p: [k * 0.4, -0.6, 1] })) };
const ursoAlto = com(urso, { h: [0, 0.74, -0.2], hr: [112, 0, 0], cr: [118, 0, 0], nr: [100, 0, 0], ...pes(k => pe(k * 0.12, -0.52, { y: 0.13, cal: 66, p: [k * 0.3, -0.5, 1] })) });
const caranguejo = { h: [0, 0.27, 0], hr: [-38, 0, 0], cr: [-40, 0, 0], nr: [-6, 0, 0], ...par(k => ({ w: [k * 0.27, 0.06, -0.5], p: [k * 0.4, 0, -1], f: [k * 0.7, 0, -0.7], n: [0, -1, 0] })), ...pes(k => pe(k * 0.18, 0.46, { vira: k * 12, p: [k * 0.2, 1, 0.4] })) };
const apoioD = { h: [0.02, 0.31, 0.0], hr: [6, 0, 20], cr: [18, 0, 40], nr: [6, 0, 8], R: { w: [-0.5, 0.06, 0.02], p: [-0.4, 0, -1], f: [-1, 0, 0.2], n: [0, -1, 0] }, L: solta([0.36, 0.72, 0.32], [1, -0.6, 0], 0), ...pes(k => pe(k * 0.17, 0.26, { cal: 30, vira: k * 20, p: [k * 0.5, 0.6, 1] })) };

// 17 Gorilla switch: mãos no chão, pernas giram meia volta, salto
// passagem no meio de um giro: a mão livre contorna o corpo em vez de cortar por dentro dele (posição a partir do quadril)
const contorna = (a, b, g, w, p) => { const m = misturar(a, b, 0.5), L = rodar({ ...m, h: [0, 0, 0], L: solta(w, p) }, g).L; return { ...m, L: { ...L, w: [L.w[0] + m.h[0], L.w[1], L.w[2] + m.h[2]] } }; };
const MAO1 = [[0.4, 0.42, 0.5], [1, 0, -0.4]], MAO2 = [[0.66, 0.5, -0.06], [0.2, -0.5, -1]];
const gAgacha = { h: [0, 0.48, -0.44], hr: [70, 0, 0], cr: [92, 0, 0], nr: [44, 0, 0], ...par(k => chao(k * 0.15, 0.02, 0, [k * 0.7, 0, -1])), ...pes(k => pe(k * 0.19, -0.36, { vira: k * 18, cal: 12, p: [k * 1.1, 0, 1] })) };
const gVoa = com(gAgacha, { h: [0, 0.66, -0.41], hr: [102, 0, 0], cr: [112, 0, 0], nr: [84, 0, 0], l: pe(0.16, -0.5, { y: 0.12, cal: 60, p: [0.9, -0.3, 1] }), r: pe(-0.12, -0.92, { y: 0.09, cal: 66, p: [-0.7, -0.6, 1] }) });
const gSalto = { h: [0, 1.19, -0.42], hr: [6, 0, 0], cr: [6, 0, 0], nr: [6, 0, 0], ...par(k => solta([k * 0.25, 0.98, -0.2], [k * 0.6, 0, -1], k * -40)), ...pes(k => pe(k * 0.12, -0.38, { y: 0.12, cal: 52, p: [k * 0.1, 0, 1] })) };
const gPousa = com(gSalto, { h: [0, 0.72, -0.52], hr: [36, 0, 0], cr: [42, 0, 0], nr: [22, 0, 0], ...par(k => solta([k * 0.24, 0.62, -0.02], [k * 0.7, 0, -1], k * -30)), ...pes(k => pe(k * 0.17, -0.36, { vira: k * 14, p: [k * 0.35, 0, 1] })) });

// 19 Kick out: a perna passa por baixo e estica para o lado; depois rolamento para a frente
const chuta = { h: [0, 0.27, -0.2], hr: [10, 62, 10], cr: [18, 58, 24], nr: [8, 40, 0], R: chao(-0.2, 0.2, -20, [-0.7, 0, -1]), L: solta([0.2, 0.86, 0.12], [1, 0, -0.4], 0),
  r: { b: [0.66, 0.115, 0.18], f: [0.5, 0.7, 0.5], u: [-0.6, 0.7, -0.4], p: [0, 1, 0.2] }, l: pe(0.24, -0.42, { vira: 40, cal: 35, p: [0.5, 1, 0.3] }) };
const gruda = { h: [0, 0.55, 0.12], hr: [146, 0, 0], cr: [172, 0, 0], nr: [214, 0, 0], solo: 1, ...par(k => chao(k * 0.25, 0.24, 0, [k, 0.3, -0.3])), ...pes(k => pe(k * 0.12, -0.34, { cal: 72, p: [k * 0.2, -0.3, 1] })) };
const vira = { h: [0, 0.6, 0.5], hr: [214, 0, 0], cr: [228, 0, 0], nr: [262, 0, 0], solo: 1, ...junto(-0.1, 0.36, 0.24), ...pernas(98, 0.62) };
const cai = { h: [0, 0.15, 0.95], hr: [288, 0, 0], cr: [292, 0, 0], nr: [326, 0, 0], solo: 1, ...junto(-0.08, 0.4, 0.29), ...pernas(108, 0.52) };
const senta = { h: [0, 0.15, 1.12], hr: [336, 0, 0], cr: [352, 0, 0], nr: [360, 0, 0], solo: 1, ...junto(-0.04, 0.38, 0.32), ...pes(k => pe(k * 0.16, 1.52, { p: [k * 0.2, 1, 0.3] })) };
const sentaMao = com(rodar(caranguejo, 0, 0, 1.12), {});
const volta360 = p => com(p, { hr: [p.hr[0] + 360, p.hr[1], p.hr[2]], cr: [p.cr[0] + 360, p.cr[1], p.cr[2], p.cr[3] || 0], nr: [p.nr[0] + 360, p.nr[1], p.nr[2]] });

// 20 e 25: rolamento para trás. dePe, agachado, sentado, costas, pés além da cabeça
const dePe = { h: [0, 1.025, 0.02], hr: [2, 0, 0], cr: [0, 0, 0], nr: [2, 0, 0], ...par(k => solta([k * 0.27, 0.87, 0.06], [k * 0.4, 0, -1], k * -70)), ...pesF() };
const fundo = { h: [0, 0.36, -0.17], hr: [30, 0, 0], cr: [38, 0, 0], nr: [6, 0, 0], ...frente(0.72, 0.5), ...pesF() };
const sentado = { h: [0, 0.15, -0.36], hr: [-26, 0, 0], cr: [4, 0, 0], nr: [10, 0, 0], solo: 1, ...frente(0.6, 0.12), ...pesF() };
const costas = { h: [0, 0.13, -0.52], hr: [-80, 0, 0], cr: [-72, 0, 0], nr: [-42, 0, 0], solo: 1, ...junto(0.1, 0.38, 0.3), ...pernas(94, 0.72) };
const alem = { h: [0, 0.4, -0.72], hr: [-142, 0, 0], cr: [-112, 0, 0], nr: [-62, 0, 0], solo: 1, ...par(k => ({ ref: 'peito', w: [k * 0.36, 0.1, 0.02], p: [k, -0.6, 0], f: [0, 1, 0], n: [0, 0, -1], c: 6 })), ...pernas(136, 0.76) };
const meioJoelho = { h: [0, 0.53, -0.04], hr: [-10, 0, 0], cr: [-16, 0, 0], nr: [-6, 0, 0], ...par(k => solta([k * 0.3, 0.62, -0.1], [k * 0.5, 0, -1], k * -60)), r: pe(-0.15, 0.42, { p: [-0.1, 0.3, 1] }), l: { ...pe(0.12, -0.42, { cal: 62 }), j: [0.12, 0.07, -0.08] } };
const sobeJoelho = { h: [0, 0.3, -0.24], hr: [16, 0, 0], cr: [26, 0, 0], nr: [6, 0, 0], ...frente(0.62, 0.42), r: pe(-0.15, 0.3, { p: [-0.2, 1, 0.6] }), l: { ...pe(0.12, -0.3, { cal: 60 }), p: [0.6, 0, 1] } };

// 21 Knee on belly: mão de apoio no centro, joelho de dentro no chão, a outra perna longa
const kMeio = { h: [0, 0.4, -0.38], hr: [62, 0, 0], cr: [76, 0, 0], nr: [44, 0, 0], ...par(k => chao(k * 0.2, 0.12, 0, [k * 0.7, 0, -1])), ...pes(k => ({ ...pe(k * 0.14, -0.62, { cal: 62 }), p: [k * 0.2, -0.6, 1] })), arco: { l: 0.06, r: 0.06 } };
const kLado = { h: [0.38, 0.42, -0.26], hr: [62, -52, 0], cr: [84, -52, 0], nr: [26, -54, 0], L: chao(0.14, 0.12, -40, [0.8, 0, -0.6]), R: solta([-0.12, 0.98, -0.34], [0.3, 0.6, -1], 40),
  r: { b: [0.16, 0.05, -0.42], f: [0.5, -0.5, -0.7], u: [0.3, -0.8, 0.5], p: [-1, -0.7, 0.6] }, l: pe(1.07, -0.7, { vira: -50, cal: 60, p: [-0.5, -0.5, 0.4] }) };

// 22 Pop-ups: de joelhos, salta para o agachamento e volta um joelho de cada vez
const pJoelhos = { h: [0, 0.27, -0.24], hr: [16, 0, 0], cr: [22, 0, 0], nr: [4, 0, 0], ...par(k => solta([k * 0.3, 0.34, -0.12], [k * 0.4, 0, -1], k * -60)), ...pes(k => peito(k * 0.13, -0.42, [k * 0.15, -0.3, 1])) };
const pErgue = { h: [0, 0.56, -0.04], hr: [2, 0, 0], cr: [0, 0, 0], nr: [0, 0, 0], ...par(k => solta([k * 0.16, 1.26, 0.3], [k, 0.1, 0.2], 0)), ...pes(k => peito(k * 0.13, -0.42, [k * 0.1, -0.5, 1])) };
const pVoa = { h: [0, 0.94, -0.06], hr: [18, 0, 0], cr: [8, 0, 0], nr: [6, 0, 0], ...par(k => solta([k * 0.15, 1.56, 0.26], [k, -0.1, 0.2], 0)), ...pes(k => pe(k * 0.2, -0.04, { y: 0.22, cal: 46, vira: k * 12, p: [k * 0.5, 0, 1] })) };
const pErgueBaixo = com(pErgue, { ...par(k => solta([k * 0.34, 0.62, 0.02], [k * 0.6, 0, -1], k * -60)), arco: { r: 0.08, l: 0.03 } });
const pBase = { ...agacha(0.26, 0.62, par(k => solta([k * 0.4, 0.66, 0.16], [k, 0, -0.6], k * -50))) };
const pUm = { h: [0.02, 0.55, -0.1], hr: [14, 0, 0], cr: [16, 0, 0], nr: [4, 0, 0], L: solta([0.36, 0.66, 0.06], [1, 0, -0.6], -50), R: solta([-0.36, 0.66, 0.2], [-1, 0, -0.6], 50), r: pe(-0.24, 0.26, { vira: -14, p: [-0.3, 0, 1] }), l: peito(0.14, -0.46, [0.1, -0.5, 1]), arco: { l: 0.08 } };

// 23 Belly inversions: de bruços, sobe o quadril sobre o ombro e as pernas dão a volta
const brucos = { h: [0, 0.12, -0.5], hr: [90, 0, 0], cr: [62, 0, 0], nr: [38, 0, 0], solo: 1, ...par(k => chao(k * 0.34, -0.06, k * 20, [k, 0.4, -0.7])), ...pes(k => ({ ref: 'quadril', b: [k * 0.12, -1.07, 0.02], f: [0, -1, 0.15], u: [0, -0.15, -1], p: [k * 0.4, 0, 1] })) };
const inverte = (d = 0) => ({ h: [0, 0.6, -0.1], hr: [150, 0, 0], cr: [184, 0, 0, d], nr: [232, 0, 0, d], solo: 1, ...par(k => ({ w: [k * 0.44, 0.05, 0.02], p: [k * 0.4, 0.8, -0.6], f: [k, 0, 0.3], n: [0, -1, 0] })), l: pe(0.14, -0.62, { cal: 68, p: [0.1, -0.2, 1] }), r: pe(-0.14, -0.74, { cal: 68, p: [-0.1, -0.2, 1] }) });

// 24 Half berimbolo: sentado, inverte sobre o ombro, gira e senta de costas
const bSenta = { h: [0, 0.15, -0.1], hr: [-22, 0, 0], cr: [14, 0, 0], nr: [6, 0, 0], solo: 1, ...junto(-0.02, 0.38, 0.3), ...pes(k => pe(k * 0.15, 0.42, { p: [k * 0.3, 1, 0.3] })) };
const bDeita = com(costas, { h: [0.04, 0.13, 0], hr: [-84, 10, 14], cr: [-72, 14, 18], nr: [-40, 10, 10] });
const bInv = com(alem, { h: [0, 0.4, 0.02], hr: [-152, 0, 0], cr: [-122, 0, 0], ...pernas(128, 0.72, 0.14) });

// 26 flexão lateral: x = lado
const flex = (x, baixo) => ({ h: [x, baixo ? 0.215 : 0.447, baixo ? -0.107 : -0.152], hr: [baixo ? 86 : 71, 0, 0], cr: [baixo ? 86 : 71, 0, 0], nr: [baixo ? 72 : 60, 0, 0], ...par(k => chao(x + k * 0.27, 0.24, 0, [k, 0.5, -0.8])), ...pes(k => pe(x + k * 0.1, -1.1, { cal: 74, p: [k, -0.2, 0.2] })) });
const flexPula = (x) => com(flex(x, 0), { h: [x, 0.54, -0.12], ...par(k => ({ ...chao(x + k * 0.2, 0.24, 0, [k * 0.6, 0, -1]), w: [x + k * 0.2, 0.15, 0.24] })), ...pes(k => pe(x + k * 0.1, -1.1, { y: 0.07, cal: 70, p: [0, -1, 0.2] })) });

// ---------- despertar em 5 minutos ----------
const largo = (x, o) => pes(k => pe(k * x, 0.1, { vira: k * 16, p: [k * 0.3, 0, 1], ...(o || {}) }));
// 27 balanço de braços: gira para a esquerda com os dois braços subindo
const bgMeio = { h: [0, 0.93, -0.02], hr: [6, 0, 0], cr: [10, 0, 0], nr: [6, 0, 0], ...par(k => solta([k * 0.34, 0.86, 0.2], [k * 0.4, 0, -1], k * -50)), ...largo(0.3) };
const bgVai = { h: [0.05, 0.945, 0], hr: [4, 29, 0], cr: [3, 46, 0], nr: [-1, 48, 0], L: solta([0.56, 1.24, 0.1], [0.4, -0.3, -1], 0), R: solta([0.14, 1.16, 0.52], [-0.4, -1, 0.3], 0), l: pe(0.31, 0.09, { vira: 36, p: [0.6, 0, 0.8] }), r: pe(-0.29, 0.12, { vira: 22, cal: 20, p: [0.3, 0, 0.8] }) };
const bgLado = { h: [0.1, 0.96, 0.02], hr: [2, 58, 0], cr: [-4, 92, 0], nr: [-8, 96, 0], L: solta([0.36, 1.72, -0.12], [0.4, -0.4, -1], 0), R: solta([0.44, 1.6, 0.16], [0.3, -1, 0.6], 0), l: pe(0.33, 0.08, { vira: 62, p: [1, 0, 0.5] }), r: pe(-0.28, 0.14, { vira: 58, cal: 44, p: [0.9, 0, 0.5] }) };

// 28 90/90 sentado com as mãos atrás
const maosAtras = () => par(k => ({ w: [k * 0.3, 0.06, -0.56], p: [k * 0.5, 0, -1], f: [k * 0.6, 0, -0.8], n: [0, -1, 0] }));
const m90Meio = { ...nCentro, hr: [-28, 0, 0], cr: [-30, 0, 0], nr: [0, 0, 0], h: [0, 0.17, -0.13], ...maosAtras() };
const m90Lado = { ...nLado, hr: [-24, 14, 0], cr: [-28, 22, 0], nr: [0, 36, 0], h: [0, 0.18, -0.13], ...maosAtras() };

// 29 ondas corporais
const oAlto = { h: [0, 1.0, 0.05], hr: [-6, 0, 0], cr: [-14, 0, 0], nr: [-16, 0, 0], ...par(k => solta([k * 0.15, 1.85, 0.06], [k, 0, 0.1], 0)), ...largo(0.2) };
const oMeio = { h: [0, 0.98, -0.03], hr: [10, 0, 0], cr: [12, 0, 0], nr: [22, 0, 0], ...par(k => solta([k * 0.3, 1.42, 0.52], [k, 0, 0], 0)), ...largo(0.2) };
const oVolta = { h: [0, 0.94, -0.02], hr: [16, 0, 0], cr: [30, 0, 0], nr: [46, 0, 0], ...par(k => solta([k * 0.27, 1.2, 0.56], [k, -0.2, 0], 0)), ...largo(0.2) };
const oDesce = { h: [0, 0.94, -0.12], hr: [38, 0, 0], cr: [62, 0, 0], nr: [84, 0, 0], ...par(k => solta([k * 0.34, 0.94, 0.46], [k, 0.2, -0.3], 0)), ...largo(0.2) };
const oBaixo = { h: [0, 0.93, -0.15], hr: [78, 0, 0], cr: [122, 0, 0], nr: [150, 0, 0], ...par(k => solta([k * 0.36, 0.74, -0.24], [k, 0.3, 0], k * -40)), ...largo(0.2) };
const oSobe = { h: [0, 0.9, -0.06], hr: [30, 0, 0], cr: [66, 0, 0], nr: [92, 0, 0], ...par(k => solta([k * 0.3, 0.72, 0.16], [k, 0, -0.5], k * -40)), ...largo(0.2) };

// 30 afundo na diagonal: perna direita à frente
const joelhoE = { ...pe(0.14, -0.5, { cal: 62 }), j: [0.14, 0.07, -0.12] };
const aFrente = { h: [-0.02, 0.44, 0.14], hr: [4, -14, 0], cr: [8, -24, 0], nr: [0, -26, 0], r: pe(-0.34, 0.66, { vira: -28, p: [-0.4, 0.8, 1] }), l: joelhoE, L: { w: [-0.16, 0.625, 0.5], p: [0.8, -0.4, 0], f: [-0.8, 0, 0.5], n: [0, -1, 0], c: 12 }, R: { w: [-0.31, 0.61, 0.46], p: [-1, -0.2, -0.2], f: [0.3, 0, 1], n: [0, -1, 0], c: 12 } };
const aAlonga = { ...aFrente, h: [0.05, 0.4, -0.24], hr: [44, -22, 0], cr: [66, -26, 0], nr: [58, -26, 0], r: { ...pe(-0.34, 0.6, { vira: -28, cal: -38, y: 0.1, p: [-0.2, 1, 0.3] }), t: undefined }, L: solta([-0.22, 0.24, 0.5], [0.6, 0.4, 0], 0), R: solta([-0.4, 0.24, 0.5], [-0.8, 0.4, 0], 0) };
delete aAlonga.r.t;

// 31 apoio dinâmico com rotação: do cachorro, a perna esquerda passa por baixo e o quadril desce
const cao = { h: [0, 0.73, -0.16], hr: [124, 0, 0], cr: [128, 0, 0], nr: [142, 0, 0], ...caoMaos(), ...pes(k => pe(k * 0.13, -0.66, { cal: 34, p: [k * 0.1, -0.5, 1] })) };
const passa = { ...cao, h: [0, 0.5, 0], hr: [82, 14, 0], cr: [80, 6, 0], nr: [60, 0, 0], l: { ...pe(-0.02, 0.02, { cal: 40, vira: -30, y: 0.1 }), p: [0.8, 0.2, 1] }, r: pe(-0.16, -0.66, { cal: 58, p: [-0.3, -0.5, 1] }) };
const giraBaixo = { ...cao, h: [0.05, 0.2, 0.18], hr: [26, 24, 0], cr: [32, 4, 0], nr: [-4, -8, 0], l: { b: [-0.1, 0.06, 0.4], f: [-0.9, 0, 0.3], u: [0.3, 0, 0.9], p: [1, 0.2, 0.1] }, r: { b: [-0.32, 0.05, -0.6], f: [-0.4, -0.2, -0.9], u: [-0.5, -0.8, 0.3], p: [-1, -0.3, 0.6] } };

// 32 rotação de tronco com braços soltos
const dGira = (v) => ({ h: [v * 0.02, 0.985, 0], hr: [2, v * 24, 0], cr: [3, v * 66, 0], nr: [2, v * 74, 0],
  L: v > 0 ? solta([0.2, 0.98, -0.24], [0.6, 0, -1], 0) : solta([-0.3, 1.04, 0.2], [0.6, -0.4, 1], 0), R: v > 0 ? solta([0.3, 1.04, 0.2], [-0.6, -0.4, 1], 0) : solta([-0.2, 0.98, -0.24], [-0.6, 0, -1], 0),
  l: pe(0.27, 0.1, { vira: v > 0 ? 26 : 8, cal: v < 0 ? 14 : 0, p: [0.3, 0, 1] }), r: pe(-0.27, 0.1, { vira: v < 0 ? -26 : -8, cal: v > 0 ? 14 : 0, p: [-0.3, 0, 1] }) });
const dMeio = { h: [0, 0.98, 0], hr: [2, 0, 0], cr: [3, 0, 0], nr: [2, 0, 0], ...par(k => solta([k * 0.52, 1.0, 0.14], [k * 0.3, 0, -1], k * -50)), ...largo(0.27) };

// 33 afundo com elevação dos braços: lateral baixo, gira e sobe os braços
const eLateral = { h: [0.2, 0.44, -0.12], hr: [22, -8, 0], cr: [30, -18, 14], nr: [8, -40, 0], L: solta([-0.2, 1.02, 0.42], [0.6, -0.6, 0.6], 0), R: solta([-0.56, 1.04, 0.24], [-0.3, -1, 0], 0), l: pe(0.34, 0.12, { vira: 30, p: [0.6, 0, 1] }), r: pe(-0.6, 0.1, { vira: -20, p: [-0.1, 1, 0.5] }) };
const eMeio = { h: [0.06, 0.62, -0.04], hr: [8, 40, 0], cr: [6, 36, 0], nr: [0, 30, 0], ...par(k => solta([k * 0.42 + 0.06, 1.42, 0.16], [k * 0.4, -1, 0], 0)), l: pe(0.36, 0.1, { vira: 62, p: [1, 0.2, 0.6] }), r: pe(-0.62, 0.04, { vira: 40, cal: 40, p: [0.4, 0, 1] }) };
const eAlto = { h: [-0.06, 0.52, 0], hr: [2, 78, 0], cr: [-8, 74, 0], nr: [-12, 74, 0], L: solta([0.04, 1.42, -0.1], [0.1, 0, -1], 0), R: solta([0.04, 1.42, 0.12], [0.1, 0, 1], 0), l: pe(0.38, 0.06, { vira: 76, p: [1, 0.2, 0.1] }), r: pe(-0.64, -0.02, { vira: 80, cal: 64, p: [0.5, -0.6, 0] }) };

// ---------- abdômen em casa ----------
// pé no ar: x, z e y do tornozelo; g = quanto a ponta do pé sobe
const noAr = (x, z, y, g, p = [0, 1, 0.3]) => { const S = s(g * G), C = c(g * G); return { b: [x, y + 0.13 * S - 0.09 * C, z + 0.13 * C + 0.09 * S], f: [0, S, C], u: [0, C, -S], p }; };
// 34 escaladores (perna esquerda à frente)
const escala = { h: [0, 0.5, -0.12], hr: [80, 0, 0], cr: [84, 0, 0], nr: [62, 0, 0], ...par(k => chao(k * 0.19, 0.31, 0, [k * 0.6, 0, -1])),
  l: pe(0.1, -0.26, { y: 0.07, cal: 56, p: [0.25, -0.1, 1] }), r: pe(-0.1, -1.05, { cal: 66, p: [-0.1, -0.8, 0.6] }) };
// 35 extensões em L
const eBase = { h: [0, 0.15, 0], hr: [-10, 0, 0], cr: [2, 0, 0], nr: [0, 0, 0], solo: 1, ...par(k => chao(k * 0.27, -0.03, k * 10, [k * 0.3, 0, -1])) };
const eLonga = { ...eBase, hr: [-14, 0, 0], cr: [-6, 0, 0], ...pes(k => noAr(k * 0.07, 0.83, 0.13, 62)) }, eCurta = { ...eBase, ...pes(k => noAr(k * 0.08, 0.36, 0.13, 24)) };
// 36 toque nos calcanhares (lado esquerdo)
const calcLado = { h: [0, 0.12, 0], hr: [-86, 0, 0], cr: [-70, 0, -24], nr: [-52, 0, -16], solo: 1, L: { w: [0.25, 0.09, 0.14], p: [1, 0, -0.4], f: [0, -0.1, 1], n: [-1, 0, 0], c: 4 }, R: { w: [-0.3, 0.14, -0.02], p: [-1, 0, -0.4], f: [0, 0, 1], n: [1, 0, 0], c: 6 }, ...pes(k => pe(k * 0.15, 0.44, { p: [k * 0.15, 1, 0.3] })) };
// 37 abdominal bicicleta (joelho esquerdo, cotovelo direito)
const bici = { h: [0, 0.12, 0], hr: [-84, 0, 0], cr: [-48, 0, 0, 38], nr: [-30, 0, 0, 26], solo: 1, ...orelhas(), l: perna(1, 112, 0.46), r: perna(-1, 16, 0.94) };
const biciMeio = { ...bici, cr: [-56, 0, 0], nr: [-38, 0, 0], ...pes(k => perna(k, 66, 0.72)) };
// 38 rotação russa (para a esquerda)
const russa = { h: [0, 0.15, 0], hr: [-34, 6, 0], cr: [-20, 56, 0], nr: [-6, 52, 0], solo: 1, L: solta([0.42, 0.13, -0.1], [0.6, 0.3, -1], 0), R: solta([0.34, 0.15, 0.06], [-0.3, -0.3, 1], 0), ...pes(k => pe(k * 0.11, 0.74, { p: [k * 0.1, 1, 0.3] })) };
const russaMeio = { ...russa, hr: [-34, 0, 0], cr: [-20, 0, 0], nr: [-6, 0, 0], ...par(k => solta([k * 0.06, 0.4, 0.2], [k, -0.5, 0], 0)) };
// 39 recolhimento de pernas
const rBase = { h: [0, 0.14, 0], solo: 1, ...par(k => ({ w: [k * 0.27, 0.06, -0.4], p: [k * 0.4, 0, -1], f: [k * 0.5, 0, 0.85], n: [0, -1, 0] })) };
const rLonga = { ...rBase, hr: [-42, 0, 0], cr: [-36, 0, 0], nr: [-12, 0, 0], ...pes(k => noAr(k * 0.07, 0.8, 0.16, 40)) }, rCurta = { ...rBase, hr: [-34, 0, 0], cr: [-12, 0, 0], nr: [0, 0, 0], ...pes(k => noAr(k * 0.08, 0.38, 0.3, 10)) };

// ---------- mobilidade da manhã ----------
// 40 caranguejo com alcance: apoia a mão direita, sobe o quadril e o braço esquerdo passa por cima
const cgBaixo = { ...caranguejo, h: [0, 0.2, 0.02], hr: [-30, 0, 0], cr: [-34, 0, 0], nr: [0, 0, 0] };
const cgMeio = { ...cgBaixo, h: [0, 0.44, 0.02], hr: [-58, 0, 0], cr: [-64, 0, 0, -24], nr: [-50, 0, 0, -30], L: solta([0.12, 1.02, -0.3], [0.7, 0, 0.6], 0) };
const cgAlto = { ...cgBaixo, h: [0, 0.62, 0.04], hr: [-82, 0, 0, -8], cr: [-94, 0, 0, -58], nr: [-112, 0, 0, -84], L: solta([-0.1, 0.74, -0.94], [0.5, 1, 0], 0) };
// 41 agachamento aberto que gira e senta sobre a perna de trás (para a esquerda)
const agAberto = { h: [0, 0.66, -0.08], hr: [18, 0, 0], cr: [22, 0, 0], nr: [6, 0, 0], ...par(k => solta([k * 0.52, 0.92, 0.22], [k * 0.4, -0.6, -1], k * -40)), ...pes(k => pe(k * 0.5, 0.06, { vira: k * 40, p: [k, 0, 0.8] })) };
const agGira = { h: [-0.2, 0.52, 0], hr: [18, 56, 0], cr: [30, 62, 0], nr: [22, 66, 0], L: solta([0.36, 0.5, -0.04], [0.4, 0.4, -1], 0), R: solta([0.2, 0.46, 0.33], [-0.4, 0, 1], 0), l: pe(0.52, 0.04, { vira: 74, p: [1, 0.6, 0.2] }), r: pe(-0.46, 0.04, { vira: 70, cal: 50, p: [1, -0.2, 0.4] }) };
const agSenta = { h: [-0.36, 0.33, 0], hr: [24, 82, 0], cr: [54, 82, 0], nr: [44, 82, 0], L: solta([0.14, 0.16, -0.25], [0.3, 0.6, -1], 0), R: solta([0.14, 0.16, 0.25], [0.3, 0.6, 1], 0),
  l: { b: [0.53, 0.145, -0.06], f: [0.5, 0.85, 0], u: [-0.85, 0.5, 0], p: [0.3, 1, 0] }, r: { ...pe(-0.4, 0.08, { vira: 86, cal: 62 }), j: [0.02, 0.07, 0.1] } };
// 42 dobra à frente e pernas em V
const vDobra = { h: [0, 0.14, 0], hr: [6, 0, 0], cr: [66, 0, 0], nr: [74, 0, 0], solo: 1, ...par(k => solta([k * 0.125, 0.225, 0.7], [k, 0.5, 0], 0)), ...pes(k => noAr(k * 0.08, 0.85, 0.07, 76)) };
const vSenta = { ...eBase, hr: [-12, 0, 0], cr: [6, 0, 0], ...par(k => chao(k * 0.27, 0.05, k * 14, [k * 0.5, 0, -1])), ...pes(k => noAr(k * 0.08, 0.85, 0.07, 70)) };
const vAlto = { ...vSenta, hr: [-34, 0, 0], cr: [4, 0, 0], nr: [6, 0, 0], ...pes(k => noAr(k * 0.07, 0.62, 0.62, 86)) };
// 43 do V invertido, saltinho e quadril desce abrindo o peito
const maos43 = () => par(k => chao(k * 0.2, 0.32, k * -4, [k, 0.2, 0]));
const invV = { h: [0, 0.86, -0.13], hr: [130, 0, 0], cr: [148, 0, 0], nr: [162, 0, 0], ...maos43(), ...pes(k => pe(k * 0.1, -0.42, { cal: 34, p: [k * 0.1, 0, 1] })) };
const invFunda = { ...invV, h: [0, 0.78, -0.24], hr: [134, 0, 0], cr: [150, 0, 0], ...pes(k => pe(k * 0.1, -0.42, { cal: 16, p: [k * 0.2, 0, 1] })) };
const invPula = { ...invV, h: [0, 0.88, 0.0], hr: [126, 0, 0], cr: [148, 0, 0], nr: [130, 0, 0], ...pes(k => pe(k * 0.1, -0.5, { y: 0.26, cal: 70, p: [k * 0.1, -0.3, 1] })) };
const invAbre = { h: [0, 0.19, 0.02], hr: [66, 0, 0], cr: [26, 0, 0], nr: [-24, 0, 0], ...maos43(), ...pes(k => peito(k * 0.12, -1.06, [k * 0.1, -0.2, 1])) };
// 44 ponte
const pontePes = (cal) => pes(k => pe(k * 0.17, 0.46, { cal, p: [k * 0.1, 1, 0.6] }));
const ponteMaos = () => par(k => ({ w: [k * 0.23, 0.06, -0.56], p: [k * 0.25, 1, -0.5], f: [k * 0.15, 0, 1], n: [0, -1, 0] }));
const ponteBaixo = { h: [0, 0.12, 0.02], hr: [-92, 0, 0], cr: [-88, 0, 0], nr: [-84, 0, 0], solo: 1, ...ponteMaos(), ...pontePes(0) };
const ponteMeio = { h: [0, 0.48, 0.02], hr: [-100, 0, 0], cr: [-112, 0, 0], nr: [-124, 0, 0], ...ponteMaos(), ...pontePes(8) };
const ponteAlto = { h: [0, 0.77, -0.02], hr: [-98, 0, 0], cr: [-140, 0, 0], nr: [-176, 0, 0], ...ponteMaos(), ...pontePes(36) };

// ---------- 4 minutos para as costas ----------
// 45 melhor alongamento do mundo: prancha, pé à frente por fora da mão, braço ao teto
const mPrancha = { ...alta, h: [0, 0.45, 0.05], ...par(k => chao(k * 0.17, 0.44, 0, [k * 0.6, 0, -1])), ...pes(k => pe(k * 0.1, -0.9, { cal: 72, p: [0, -1, 0.2] })), arco: { r: 0.12 } };
const mPasso = { ...lizBase, h: [0, 0.43, -0.07], hr: [66, 0, 0], cr: [80, 0, 0], nr: [66, 0, 0], L: chao(0.15, 0.44, 0, [1, 0, -0.6]), R: chao(-0.13, 0.46, 0, [-0.5, 0, -1]), arco: { r: 0.12 } };
const mAbre = { ...lizAbre, R: { ...lizAbre.R, w: [-0.12, 1.27, 0.3] } };
// 46 elevação de quadril a partir dos calcanhares
const joelhos = () => pes(k => ({ ...pe(k * 0.11, -0.36, { cal: 74 }), j: [k * 0.17, 0.07, 0.08] }));
const bracosF = () => par(k => ({ ref: 'peito', w: [k * 0.05, 0.06 + k * 0.015, 0.5], p: [k, -0.4, 0], f: [-k * 0.25, 0, 1], n: [0, -1, 0], c: 4 }));
const eqBaixo = { h: [0, 0.29, -0.28], hr: [-10, 0, 0], cr: [-14, 0, 0], nr: [0, 0, 0], ...bracosF(), ...joelhos() };
const eqAlto = { h: [0, 0.575, 0.1], hr: [-8, 0, 0], cr: [-6, 0, 0], nr: [0, 0, 0], ...bracosF(), ...joelhos() };
// 47 bebê feliz: r = puxa os pés para baixo e abre mais
const bebe = (r) => ({ h: [0, 0.13, 0.15], hr: [-86 - r * 5, 0, 0], cr: [-86, 0, 0], nr: [-84, 0, 0], solo: 1,
  ...par(k => ({ w: [k * (0.4 + r * 0.04), 0.62 - r * 0.05, -0.19 - r * 0.03], p: [k, -0.2, 0.3], f: [-k * 0.3, 0.6, -0.5], n: [-k, -0.2, 0], c: 55 })),
  ...pes(k => ({ b: [k * (0.32 + r * 0.04), 0.71 - r * 0.05, -0.27 - r * 0.03], f: [k * 0.15, 0, -1], u: [0, -1, 0], p: [k * 0.7, 0.1, -1] })) });
// 48 da ponta do pé ao calcanhar
const maosQ = () => par(k => ({ ref: 'quadril', w: [k * 0.222, 0.06, -0.02], p: [k, 0, -0.9], f: [-k * 0.2, -0.75, 0.6], n: [-k, 0, 0], c: 22 }));
const ptAlta = { h: [0, 1.095, 0.06], hr: [2, 0, 0], cr: [0, 0, 0], nr: [2, 0, 0], ...maosQ(), ...pes(k => pe(k * 0.09, 0.1, { cal: 38 })) };
const ptCalc = { h: [0, 1.02, -0.16], hr: [26, 0, 0], cr: [30, 0, 0], nr: [12, 0, 0], ...maosQ(), ...pes(k => ({ ...pe(k * 0.09, 0.1, { cal: -24, y: 0.055 }), t: undefined })) };

// ---------- flexões com joelhos no chão ----------
const peAtras = (x, z, jz) => ({ b: [x, 0.09, z], f: [0, -0.25, -0.97], u: [0, -0.97, 0.25], p: [0, -1, 0.2], j: [x * 1.1, 0.07, jz] });
const punho = (x, z, n, p) => ({ w: [x, 0.1, z], p, f: [0, -1, 0], n, c: 86 });
const fjPes = () => pes(k => peAtras(k * 0.11, -1.24, -0.64)), qaPes = () => pes(k => peAtras(k * 0.13, -0.86, -0.29));
// flexão de joelhos: alto e baixo com as mesmas mãos
const fj = (maos, dy = 0) => [
  { h: [0, 0.32 + dy, -0.21], hr: [61, 0, 0], cr: [57, 0, 0], nr: [44, 0, 0], ...par(maos), ...fjPes() },
  { h: [0, 0.165 + dy * 0.5, -0.155], hr: [84, 0, 0], cr: [84, 0, 0], nr: [60, 0, 0], ...par(maos), ...fjPes() }];
// quatro apoios: quadril alto, o tronco é que desce
const qa = (maos, alto, baixo) => [
  { h: [0, 0.56, -0.3], hr: [88, 0, 0], cr: [91, 0, 0], nr: [104, 0, 0], ...par(maos), ...qaPes(), ...alto },
  { h: [0, 0.55, -0.32], hr: [104, 0, 0], cr: [119, 0, 0], nr: [126, 0, 0], ...par(maos), ...qaPes(), ...baixo }];
const [f1a, f1b] = fj(k => chao(k * 0.25, 0.25, 0, [k * 0.8, 0, -0.8]));
const [f2a, f2b] = fj(k => chao(k * 0.25, 0.2, k * 82, [k * 0.5, 0, -1]));
const [f3a, f3b] = fj(k => chao(k * 0.075, 0.2, k * -28, [k, 0, -0.5]));
const [f4a, f4b] = qa(k => chao(k * 0.055, 0.38, k * -14, [k * 0.35, -1, -0.3]), { h: [0, 0.54, -0.27], hr: [92, 0, 0], cr: [99, 0, 0] });
const [f5a, f5b] = qa(k => punho(k * 0.36, 0.2, [0, 0, -1], [k, 0.5, 0.1]), { cr: [98, 0, 0], nr: [128, 0, 0] }, { cr: [122, 0, 0], nr: [158, 0, 0] });
const [f6a, f6b] = qa(k => punho(k * -0.075, 0.2 + k * 0.045, [k * 0.3, 0, -1], [k, -0.1, -0.2]), { cr: [94, 0, 0], nr: [116, 0, 0] }, { cr: [114, 0, 0], nr: [128, 0, 0] });
const [f7a, f7b] = fj(k => punho(k * 0.25, 0.23, [-k, 0, 0], [k * 0.5, 0, -1]), 0.03);
const [f8a, f8b] = fj(k => chao(k * 0.22, 0.27, 0, [k * 0.8, 0, -0.8]));
const f8c = { ...f8a, h: [0, 0.53, -0.55], hr: [100, 0, 0], cr: [112, 0, 0], nr: [122, 0, 0] };

// ---------- corpo todo em 21 minutos ----------
// 58 corrida parada, joelho alto (joelho esquerdo no alto)
const passo2 = (o = {}) => ({ h: [0, 0.985, 0], hr: [4, 0, 0], cr: [4, 0, 0], nr: [0, 0, 0], ...par(k => solta([k * 0.27, 1.12, 0.16], [k * 0.4, -0.6, -1], 0)), ...pes(k => pe(k * 0.1, 0.09, { cal: 26, p: [k * 0.1, 0, 1] })), ...o });
const corre = { h: [0, 1.03, 0], hr: [-4, 0, 0], cr: [2, -5, 0], nr: [0, 0, 0], R: solta([-0.2, 1.3, 0.32], [-0.5, -1, -0.3], 0), L: solta([0.3, 1.04, -0.08], [0.3, 0, -1], 0),
  l: { b: [0.11, 0.55, 0.3], f: [0, -0.4, 0.92], u: [0, 0.92, 0.4], p: [0.12, 0.6, 1] }, r: pe(-0.09, 0.08, { cal: 24, p: [-0.05, 0, 1] }) };
// 59 soldadinho: perna esquerda estendida à frente, braço direito acompanha
const soldado = { h: [0, 1.0, -0.05], hr: [-6, 6, 0], cr: [2, 14, 0], nr: [2, 0, 0], R: solta([-0.2, 1.16, 0.4], [-0.6, -1, -0.1], 0), L: solta([0.32, 1.02, -0.26], [0.3, 0, -1], -40),
  l: noAr(0.1, 0.52, 0.27, 42, [0, 0.5, 1]), r: pe(-0.1, 0.02, { cal: 16, p: [-0.05, 0, 1] }) };
const soldMeio = passo2({ h: [0, 1.0, -0.02], ...par(k => solta([k * 0.3, 0.95, 0.1], [k * 0.4, 0, -1], k * -40)) });
// 60 flexão completa: mãos e pés parados, corpo em uma linha só
const fx = (b) => ({ h: [0, b ? 0.21 : 0.447, b ? -0.107 : -0.152], hr: [b ? 86 : 71, 0, 0], cr: [b ? 86 : 71, 0, 0], nr: [b ? 74 : 62, 0, 0], ...par(k => chao(k * 0.27, 0.24, 0, [k, 0.5, -0.8])), ...pes(k => pe(k * 0.1, -1.11, { cal: b ? 80 : 72, p: [0, -1, 0.15] })) });
// 61 agachamento combate: base de avanço parada, perna direita à frente
const combate = (b) => ({ h: [0, b ? 0.49 : 0.87, b ? -0.03 : 0], hr: [b ? 4 : 2, 0, 0], cr: [b ? 8 : 4, 0, 0], nr: [2, 0, 0], ...orelhas(), r: pe(-0.13, 0.44, { vira: -6, p: [-0.1, 0.3, 1] }),
  l: b ? { ...pe(0.12, -0.42, { cal: 62 }), j: [0.12, 0.075, -0.04] } : pe(0.12, -0.42, { cal: 48, p: [0.05, -0.3, 1] }) });
// 62 prancha com chute lateral: apoia a mão esquerda, a perna esquerda passa por baixo e estica para a direita
const clBase = { h: [0, 0.5, -0.32], hr: [74, 0, 0], cr: [82, 0, 0], nr: [54, 0, 0], ...par(k => chao(k * 0.21, 0.26, 0, [k * 0.6, 0, -1])), ...pes(k => pe(k * 0.14, -0.5, { cal: 56, p: [k * 0.25, -0.3, 1] })) };
const clPassa = { h: [0.02, 0.44, -0.2], hr: [56, -30, 0], cr: [70, -26, 0], nr: [40, -30, 0], L: clBase.L, R: solta([-0.32, 0.62, 0.3], [-1, 0.2, -0.4], 0),
  l: { b: [-0.14, 0.18, -0.14], f: [-0.6, -0.2, 0.75], u: [-0.1, 0.97, 0.2], p: [-0.3, 0.5, 1] }, r: pe(-0.18, -0.46, { cal: 44, vira: -34, p: [-0.7, 0.1, 0.8] }) };
const clChuta = { h: [0.02, 0.36, -0.14], hr: [30, -62, 0], cr: [52, -54, 0], nr: [18, -62, 0], L: clBase.L, R: { ref: 'cabeca', w: [-0.2, 0.02, 0.0], p: [-1, -0.3, 0.2], f: [0.45, 0.85, -0.12], n: [0.85, -0.5, 0.1], c: 8 },
  l: { b: [-0.82, 0.4, 0.06], f: [-0.3, 0.95, 0], u: [0.95, 0.3, 0], p: [-0.3, 1, 0.2] }, r: pe(-0.24, -0.42, { cal: 26, vira: -58, p: [-1, 0.4, 0.4] }) };
// 64 agachamento sumô com polichinelo
const spMeio = { h: [0, 0.72, -0.08], hr: [18, 0, 0], cr: [16, 0, 0], nr: [6, 0, 0], ...par(k => solta([k * 0.7, 1.12, 0.2], [k * 0.3, -1, -0.3], 0)), ...sumo() };
const spAlto = { h: [0, 0.915, -0.03], hr: [2, 0, 0], cr: [-2, 0, 0], nr: [-4, 0, 0], ...par(k => solta([k * 0.155, 1.77, 0.08], [k, 0, 0.1], 0)), ...sumo() };
// 65 anjo inverso: de bruços, braços fazem meia volta sem encostar
const anjo = (w, f, p) => ({ h: [0, 0.12, -0.12], hr: [90, 0, 0], cr: [66, 0, 0], nr: [58, 0, 0], solo: 1, ...par(k => ({ w: [k * w[0], w[1], w[2]], p: [k * p[0], p[1], p[2]], f: [k * f[0], f[1], f[2]], n: [0, -1, 0], c: 2 })), ...pes(k => ({ ref: 'quadril', b: [k * 0.1, -1.0, -0.07], f: [0, -1, -0.1], u: [0, 0.1, -1], p: [k * 0.3, 0, 1] })) });
const anFrente = anjo([0.2, 0.36, 0.92], [0, 0.1, 1], [1, 0, 0]), anLado = anjo([0.76, 0.3, 0.32], [1, 0, 0], [0, 0.1, -1]), anTras = anjo([0.32, 0.23, -0.24], [0.1, 0, -1], [1, 0.1, 0]);
// 66 deslocamento lateral com toque no pé (para a esquerda, mão direita no pé esquerdo)
const dlToca = { h: [0.34, 0.47, -0.2], hr: [56, 12, 0], cr: [90, 24, 0], nr: [46, 14, 0], R: { w: [0.6, 0.2, 0.17], p: [-0.6, 0.5, 0], f: [0.4, -1, 0.1], n: [0.3, 0, -1], c: 4 }, L: solta([0.8, 0.56, -0.16], [0.6, 0.2, -1], -40),
  l: pe(0.68, 0.12, { vira: 22, p: [0.5, 0, 1] }), r: pe(-0.08, 0.08, { vira: -16, p: [-0.3, 0, 1] }) };
const dlMeio = { h: [0, 0.9, -0.05], hr: [14, 0, 0], cr: [16, 0, 0], nr: [4, 0, 0], ...par(k => solta([k * 0.32, 1.02, 0.22], [k, 0, -0.8], k * -30)), ...pes(k => pe(k * 0.17, 0.1, { vira: k * 12, cal: 12, p: [k * 0.2, 0, 1] })) };
// 67 meio burpee: agacha, prancha, flexão, volta e fica em pé
const mbPe = { h: [0, 0.99, 0], hr: [2, 0, 0], cr: [2, 0, 0], nr: [0, 0, 0], ...par(k => solta([k * 0.3, 0.88, 0.06], [k * 0.4, 0, -1], k * -70)), ...pes(k => pe(k * 0.13, 0.08, { vira: k * 8, p: [k * 0.1, 0, 1] })) };
const mbMaos = () => par(k => chao(k * 0.27, 0.24, 0, [k, 0.3, -0.8]));
const mbAgacha = { h: [0, 0.46, -0.24], hr: [62, 0, 0], cr: [84, 0, 0], nr: [54, 0, 0], ...mbMaos(), ...pes(k => pe(k * 0.13, 0.06, { cal: 36, vira: k * 8, p: [k * 0.1, 0.3, 1] })) };
const mbAlto = fx(0), mbVolta = mbAgacha;
// no ar: quadril alto, os dois joelhos recolhidos juntos
const mbSalto = { h: [0, 0.62, -0.24], hr: [90, 0, 0], cr: [94, 0, 0], nr: [66, 0, 0], ...mbMaos(), ...pes(k => pe(k * 0.12, -0.52, { y: 0.1, cal: 62, vira: k * 4, p: [k * 0.35, -0.35, 1] })) };

// ---------- mobilidade kalari ----------
const kBase = (o) => pes(k => pe(k * 0.52, 0.06, { vira: k * 46, p: [k, 0, 0.75], ...(o || {}) }));
// 68 cavalo com inclinação: base parada, o tronco tomba para o lado
const kvMeio = { h: [0, 0.52, -0.06], hr: [6, 0, 0], cr: [2, 0, 0], nr: [0, 0, 0], ...orelhas(), ...kBase() };
const kvLado = { h: [-0.05, 0.51, -0.06], hr: [6, 0, 17], cr: [6, 0, 64], nr: [4, 0, 80], ...orelhas(), ...kBase() };
// 69 agacha em guarda e chuta alto para o lado (perna direita chuta para a esquerda)
const guarda = (x = 0) => par(k => ({ ref: 'cabeca', w: [k * 0.13, -0.06, 0.19 + x], p: [k * 0.55, -1, 0.05], f: [-k * 0.15, 0.95, -0.2], n: [-k, 0, -0.35], c: 88 }));
const kcBaixo = { h: [0, 0.46, -0.12], hr: [26, 0, 0], cr: [28, 0, 0], nr: [4, 0, 0], ...guarda(), ...kBase() };
const kcSobe = { h: [0.3, 0.86, 0], hr: [6, 48, 0], cr: [6, 50, 0], nr: [2, 62, 0], ...guarda(0.04), l: pe(0.46, 0.06, { vira: 66, p: [0.7, 0, 0.7] }), r: { b: [0.02, 0.2, 0.04], f: [0.2, -0.95, 0.18], u: [0.7, 0.26, 0.62], p: [0.8, 0.2, 0.6] } };
const kcChuta = { h: [0.41, 0.985, 0], hr: [-20, 80, 0], cr: [-6, 72, 0], nr: [2, 82, 0], L: { ref: 'peito', w: [0.24, 0.12, 0.36], p: [1, -0.6, 0], f: [-0.2, 0.7, 0.6], n: [-1, 0, 0], c: 60 }, R: { ref: 'peito', w: [-0.46, -0.12, -0.02], p: [-0.4, 0, -1], f: [-0.7, -0.5, 0.2], n: [0, -0.5, 1], c: 30 },
  l: pe(0.46, 0.05, { vira: 82, p: [1, 0, 0.1] }), r: { b: [1.33, 1.36, -0.02], f: [0.38, 0.92, 0], u: [-0.92, 0.38, 0], p: [0.2, 1, 0] } };
// 70 serpente: vira de lado, mãos ao chão, mergulha rente e abre o peito
const deLado = p => rodar(p, 90, 0.12, 0.02);
const ksBaixo = { h: [0, 0.44, -0.14], hr: [32, 0, 0], cr: [32, 0, 0], nr: [6, 0, 0], ...par(k => ({ ref: 'cabeca', w: [k * 0.17, -0.1, 0.25], p: [k * 0.6, -1, 0.05], f: [k * 0.1, 1, 0], n: [-k * 0.35, 0, 1], c: 8 })), ...kBase() };
const ksMaos = deLado({ h: [0, 0.69, -0.07], hr: [106, 0, 0], cr: [122, 0, 0], nr: [92, 0, 0], ...caoMaos(), l: pe(0.17, 0.1, { cal: 18, vira: 8, p: [0.4, 0.2, 1] }), r: pe(-0.14, -0.56, { cal: 26, vira: -52, p: [-0.8, 0, 0.75] }) });
const ksAlto = deLado({ h: [0, 0.6, -0.1], hr: [112, 0, 0], cr: [112, 0, 0], nr: [104, 0, 0], ...caoMaos(), ...pes(k => pe(k * 0.12, -0.8, { cal: 48, p: [k * 0.1, -0.6, 1] })) });
const ksRente = deLado({ h: [0, 0.19, 0.19], hr: [88, 0, 0], cr: [84, 0, 0], nr: [58, 0, 0], ...caoMaos(), ...pes(k => pe(k * 0.12, -0.8, { cal: 82, p: [0, -1, 0.2] })) });
const ksCobra = deLado({ ...pBaixo, h: [0, 0.255, 0.22] });
// 71 grande círculo do tronco, base parada
const kgBase = () => pes(k => pe(k * 0.44, 0.04, { vira: k * 34, p: [k * 0.8, 0, 0.8] }));
const arco = (x, y, z, o = {}) => par(k => ({ ref: 'peito', w: [k * x, y, z], p: [k, 0.2, 0], f: [-k * 0.35, 0.9, 0.1], n: [0, 0, 1], c: 8, ...o }));
const kgPe = { h: [-0.08, 0.76, -0.12], hr: [60, 22, 0], cr: [118, 56, 0], nr: [138, 60, 0], ...arco(0.13, 0.66, 0.16, { p: [1, 0, 0] }), ...kgBase() };
kgPe.L = { ...kgPe.L, p: [1, 0.1, 0] }; kgPe.R = { ...kgPe.R, p: [-1, 0.1, 0] };
const kgFrente = { h: [0, 0.78, -0.18], hr: [60, 0, 0], cr: [118, 0, 0], nr: [134, 0, 0], ...arco(0.2, 0.64, 0.16), ...kgBase() };
const kgLado = { h: [-0.07, 0.83, -0.02], hr: [8, 0, 14], cr: [12, 0, 58], nr: [6, 0, 72], ...arco(0.2, 0.62, 0.12), ...kgBase() };
const kgTopo = { h: [0, 0.84, 0.05], hr: [-10, 0, 0], cr: [-26, 0, 0], nr: [-42, 0, 0], ...arco(0.33, 0.44, 0.1), ...kgBase() };

const q = (pose, d, e) => ({ pose, d, e });
const E = espelhar;
const pausa = (pose, d) => ({ pose, d, e: 'reto' });

const flexao = (a, b) => [q(b, 0.7), pausa(b, 0.08), q(a, 0.6), pausa(a, 0.12)];
export const MOVIMENTOS = [
  { id: 'bounces', capa: 0, nome: 'Bounces', dica: 'Pulinhos leves e contínuos. Joelhos moles, braços soltos.', lados: 1, vista: [0.75, 0.22, 1], q: [q(bAlto, 0.21, 'sobe'), q(bBaixo, 0.21, 'desce')] },
  { id: 'twist', capa: 1, nome: 'Twist', dica: 'Salte girando o quadril para um lado e os braços para o outro.', lados: 1, vista: [0.45, 0.28, 1], q: [q(tw(0, 1), 0.2, 'sobe'), q(tw(50, 0), 0.22, 'desce'), q(tw(0, 1), 0.2, 'sobe'), q(tw(-50, 0), 0.22, 'desce')] },
  { id: 'calcanhar', capa: 0, nome: 'Sentado sobre o calcanhar', dica: 'Peito do pé no chão, quadril apoiado nos calcanhares. Fique e respire.', lados: 1, parado: true, vista: [1, 0.28, 0.7], q: [q(seiza(1), 2.2), q(seiza(0), 2.8)] },
  { id: 'dog', capa: 0, nome: 'Dog Calf Walk', dica: 'Quadril alto. Dobre um joelho enquanto o outro calcanhar desce.', lados: 1, vista: [1, 0.25, 0.35], q: [q(dog(1), 0.7), pausa(dog(1), 0.25), q(dog(-1), 0.7), pausa(dog(-1), 0.25)] },
  { id: 'pump', capa: 2, nome: 'Pump Stretch', dica: 'Do cachorro, avance e desça o quadril abrindo o peito. Volte.', lados: 1, vista: [1, 0.22, 0.3], q: [pausa(pAlto, 0.7), q(pMeio, 0.7, 'desce'), q(pBaixo, 0.7, 'sobe'), pausa(pBaixo, 0.8), q(pMeio, 0.7, 'desce'), q(pAlto, 0.7, 'sobe')] },
  { id: 'lizard', capa: 1, nome: 'Lizard Twist', dica: 'Cotovelo desce perto do pé, depois o braço abre até o teto. Olhe para a mão.', lados: 2, frente: ['Pé direito à frente', 'Pé esquerdo à frente'], vista: [-0.35, 0.25, 1], q: [q(lizLado, 0.8, 'desce'), q(lizAbre, 0.8, 'sobe'), pausa(lizAbre, 0.8), q(lizLado, 0.7, 'desce'), q(lizFecha, 0.8, 'sobe'), pausa(lizFecha, 0.5)] },
  { id: 'crianca', capa: 0, nome: 'Posição da criança', dica: 'Quadril nos calcanhares, braços longos à frente. Solte o peso.', lados: 1, parado: true, vista: [1, 0.3, 0.45], q: [q(crianca(1), 2.2), q(crianca(0), 2.8)] },
  { id: 'pigeon', capa: 0, nome: 'Pigeon Pose', dica: 'Uma perna dobrada à frente, a outra longa atrás. Peito aberto.', lados: 2, parado: true, frente: ['Perna direita à frente', 'Perna esquerda à frente'], vista: [0.8, 0.35, 0.9], q: [q(pombo(1), 2.2), q(pombo(0), 2.8)] },
  { id: '9090', capa: 2, nome: '90/90 com elevação', dica: 'Joelhos caem para um lado, o quadril sobe e desce. Troque de lado.', lados: 1, vista: [0.15, 0.4, 1], q: [nCentro, E(nCentro)].flatMap((_, i) => { const L = i ? E : x => x; return [q(L(nLado), 0.9), q(L(nMeio), 0.5, 'desce'), q(L(nSobe), 0.5, 'sobe'), pausa(L(nSobe), 0.5), q(L(nMeio), 0.5, 'desce'), q(L(nLado), 0.5, 'sobe'), q(nCentro, 0.8)]; }) },
  { id: 'chute-joelho', capa: 1, nome: 'Agachamento com chute e joelho', dica: 'Agache e chute alto, tocando com a mão oposta. Depois, joelho ao cotovelo oposto.', reps: 4, vista: [0.35, 0.15, 1], q: [cChute, E(cChute), cJoelho, E(cJoelho)].flatMap(x => [q(cAgacha, 0.5), q(x, 0.5, 'sobe'), q(cPe, 0.33, 'desce')]) },
  { id: 'agacha-twist', capa: 1, nome: 'Agachamento twist', dica: 'Mãos na cabeça. Agache, suba girando sobre os pés e alterne o lado.', reps: 2, vista: [0.3, 0.15, 1], q: [gira, E(gira)].flatMap(x => [q(cAgacha, 0.6), q(x, 0.55), pausa(x, 0.1)]) },
  { id: 'prancha-joelho', capa: 0, nome: 'Prancha com joelho lateral', dica: 'Antebraços no chão, corpo firme. Traga um joelho por fora e alterne.', reps: 2, vista: [0.75, 0.42, 0.9], q: [pJoelho, E(pJoelho)].flatMap(x => [q(x, 0.5), pausa(x, 0.1), q(prancha, 0.5)]) },
  { id: 'agacha-panturrilha', capa: 0, nome: 'Agachamento com insistência', dica: 'Agache, insista uma vez embaixo e suba até a ponta dos pés.', reps: 1, vista: [0.6, 0.14, 1], q: [q(iBaixo, 0.45), q(iPulso, 0.22), q(iBaixo, 0.22), q(iPonta, 0.5), pausa(iPonta, 0.25)] },
  { id: 'avanco-toque', capa: 0, nome: 'Avanço com toque no chão', dica: 'Passo à frente e a mão oposta toca o chão. Volte e troque a perna.', reps: 2, vista: [0.9, 0.18, 0.8], q: [q(aFundo, 0.95), pausa(aFundo, 0.15), q(aVolta, 0.95), pausa(aPe, 0.2), q({ ...E(aFundo), arco: { r: 0.1 } }, 0.95), pausa(E(aFundo), 0.15), q(aVoltaD, 0.95), pausa(aPe, 0.2)] },
  { id: 'sumo-toque', capa: 0, nome: 'Agachamento sumô com toque', dica: 'Pés bem abertos. Desça até as mãos tocarem o chão e suba.', reps: 1, vista: [0.35, 0.16, 1], q: [q(sBaixo, 0.65), pausa(sBaixo, 0.08), q(sAlto, 0.6)] },
  { id: 'prancha-sobe', capa: 1, nome: 'Prancha sobe e desce', dica: 'Do antebraço para as mãos, um braço de cada vez. Desça do mesmo jeito.', reps: 1, vista: [1, 0.25, 0.75], q: [q(meia, 0.5), q(altaE, 0.5), pausa(alta, 0.2), q(meiaD, 0.5), q(baixaE, 0.5), pausa(baixaP, 0.15)] },
  { id: 'gorilla', capa: 2, nome: 'Gorilla Switch Jump Squat', dica: 'Mãos no chão, pernas dão meia volta no ar. Agache e salte. Volte pelo mesmo caminho.', reps: 2, vista: [0.35, 0.3, 1],
    q: [1, -1].flatMap(v => [q(rodar(gAgacha, -90 * v), 0.3), q(rodar(gVoa, -45 * v), 0.24, 'sobe'), q(rodar(v > 0 ? gVoa : E(gVoa), 30 * v), 0.24, 'reto'), q(rodar(gAgacha, 90 * v), 0.26, 'desce'), q(rodar(gSalto, 90 * v), 0.4, 'sobe'), q(rodar(gPousa, 90 * v), 0.32, 'desce')]) },
  { id: 'monkey', capa: 1, nome: 'Side Monkey Switch', dica: 'Quatro apoios, um saltinho com o quadril alto e gire sobre uma mão até ficar de barriga para cima. Volte pelo outro lado.', reps: 2, vista: [0.9, 0.35, 0.8],
    q: [E, x => x].flatMap(L => { const A = rodar(apoioD, 90, -0.22, -0.27), B = rodar(caranguejo, 180, -0.47, -0.27), m1 = L(contorna(urso, A, 45, ...MAO1)), m2 = L(contorna(A, B, 135, ...MAO2));
      return [q(urso, 0.26), q(ursoAlto, 0.28, 'sobe'), q(urso, 0.28, 'desce'), q(m1, 0.24), q(L(A), 0.24), q(m2, 0.24), q(L(B), 0.24), pausa(L(B), 0.15), q(m2, 0.24), q(L(A), 0.24), q(m1, 0.22)]; }) },
  { id: 'kickout', capa: 1, nome: 'Kick Out Front Roll', dica: 'Passe a perna por baixo e estique para o lado. Volte, encolha a cabeça e role para a frente.', reps: 2, vista: [1, 0.35, 0.5],
    q: [0, 1].flatMap(v => { const R = p => v ? rodar(E(p), 180, 0, 0.85) : p, fim = rodar(E(urso), 180, 0, 0.85), u0 = v ? fim : urso; return [
      q(R(chuta), 0.45), pausa(R(chuta), 0.25), q(u0, 0.45), q(R(gruda), 0.4), q(R(rodar(vira, 0, 0.1)), 0.32, 'reto'), q(R(rodar(cai, 0, 0.18)), 0.3, 'reto'), q(R(rodar(senta, 0, 0.25)), 0.35, 'sobe'), q(volta360(R(rodar(sentaMao, 0, 0.25))), 0.25), { pose: R(rodar(sentaMao, 0, 0.25)), d: 0 },
      q(R(contorna(rodar(sentaMao, 0, 0.25), rodar(apoioD, -90, 0, 1.12), -45, ...MAO2)), 0.24), q(R(rodar(apoioD, -90, 0, 1.12)), 0.24), q(R(contorna(rodar(apoioD, -90, 0, 1.12), rodar(urso, -180, 0, 0.85), -135, ...MAO1)), 0.24)].concat(v ? [q(rodar(E(urso), 360, 0, 0), 0.28), { pose: urso, d: 0 }] : [q(rodar(urso, -180, 0, 0.85), 0.28), { pose: fim, d: 0 }]); }) },
  { id: 'backroll', capa: 4, nome: 'Back Roll Hip Thrust', dica: 'Role para trás com as pernas além da cabeça. Volte direto para um joelho no chão e empurre o quadril à frente.', reps: 2, vista: [1, 0.2, 0.35],
    q: [x => x, E].flatMap(L => [q(sentado, 0.4), q(costas, 0.32, 'reto'), q(alem, 0.4, 'sobe'), q(costas, 0.38, 'desce'), q(sentado, 0.32, 'reto'), q(L(sobeJoelho), 0.32), q(L(meioJoelho), 0.35, 'sobe'), pausa(L(meioJoelho), 0.25), q(L(sobeJoelho), 0.3)]) },
  { id: 'kneebelly', capa: 0, nome: 'Knee on Belly Switch', dica: 'Mão firme no chão, um joelho apoiado e a outra perna longa. Troque de lado passando baixo.', reps: 2, vista: [-0.15, 0.4, 1],
    q: [kLado, E(kLado)].flatMap(x => [q(x, 0.5), pausa(x, 0.3), q(kMeio, 0.45)]) },
  { id: 'popups', capa: 2, nome: 'Pop-ups', dica: 'De joelhos, jogue os braços para cima e salte direto para o agachamento. Volte um joelho de cada vez.', reps: 2, vista: [0.7, 0.18, 1],
    q: [x => x, E].flatMap(L => [q(pErgue, 0.24, 'desce'), q(pVoa, 0.2, 'sobe'), q(pBase, 0.22, 'desce'), pausa(pBase, 0.45), q(L(pUm), 0.35), q(pErgueBaixo, 0.3), q(pJoelhos, 0.35), pausa(pJoelhos, 0.15)]) },
  { id: 'belly', capa: 1, nome: 'Belly Inversions', dica: 'De bruços, suba o quadril e apoie no ombro. As pernas dão a volta e você desce de bruços do outro lado.', reps: 2, vista: [0.8, 0.4, 0.9],
    q: [0, 1].flatMap(v => { const R = (p, g) => rodar(p, g + v * 180); return [q(R(inverte(), 0), 0.9), q(R(inverte(), 60), 0.45, 'reto'), q(R(inverte(), 120), 0.45, 'reto'), q(R(inverte(), 180), 0.45, 'reto'), q(R(brucos, 180), 0.8), pausa(R(brucos, 180), 0.3), ...(v ? [{ pose: brucos, d: 0 }] : [])]; }) },
  { id: 'berimbolo', capa: 2, nome: 'Half Berimbolo', dica: 'Sentado, role sobre o ombro e leve o quadril por cima. Gire invertido e termine sentado de costas para onde começou.', reps: 2, vista: [0.8, 0.4, 0.9],
    q: [0, 1].flatMap(v => { const R = (p, g) => rodar(p, g + v * 180); return [q(R(bDeita, 0), 0.5), q(R(bInv, 0), 0.5), q(R(bInv, 60), 0.35, 'reto'), q(R(bInv, 120), 0.35, 'reto'), q(R(bInv, 180), 0.35, 'reto'), q(R(E(bDeita), 180), 0.5), q(R(bSenta, 180), 0.5), pausa(R(bSenta, 180), 0.35), ...(v ? [{ pose: bSenta, d: 0 }] : [])]; }) },
  { id: 'deck', capa: 2, nome: 'Deck Squat', dica: 'Agache, sente, role para trás com as pernas além da cabeça e use o embalo para voltar em pé.', reps: 1, vista: [1, 0.18, 0.35],
    q: [q(fundo, 0.45), q(sentado, 0.25), q(costas, 0.28, 'reto'), q(alem, 0.32, 'sobe'), q(costas, 0.36, 'desce'), q(sentado, 0.26, 'reto'), q(fundo, 0.28), q(dePe, 0.5), pausa(dePe, 0.2)] },
  { id: 'flexao-lateral', capa: 0, nome: 'Lateral Push-ups', dica: 'Uma flexão, um saltinho de mãos e pés para o lado, outra flexão. Volte.', reps: 2, vista: [0.55, 0.3, 1],
    q: [0.17, -0.17].flatMap(x => [q(flex(x, 1), 0.42), pausa(flex(x, 1), 0.08), q(flex(x, 0), 0.4), q(flexPula(0), 0.17, 'sobe'), q(flex(-x, 0), 0.17, 'desce')]) },
  { id: 'balanco', capa: 0, nome: 'Balanço de braços', dica: 'Gire para o lado e deixe os braços subirem soltos. O pé de trás acompanha.', vista: [0.2, 0.15, 1], q: [x => x, E].flatMap(L => [q(L(bgVai), 0.22), q(L(bgLado), 0.3), pausa(L(bgLado), 0.12), q(L(bgVai), 0.24), q(bgMeio, 0.18)]) },
  { id: 'm9090', capa: 0, nome: 'Mobilidade 90/90', dica: 'Mãos apoiadas atrás. Deixe os dois joelhos caírem para um lado, depois para o outro.', vista: [0.35, 0.35, 1], q: [m90Lado, E(m90Lado)].flatMap(x => [q(x, 0.8), pausa(x, 0.35), q(m90Meio, 0.7)]) },
  { id: 'ondas', capa: 1, nome: 'Ondas corporais', dica: 'Braços ao alto, desça enrolando a coluna e suba desenrolando, da lombar até a cabeça.', vista: [1, 0.12, 0.6], q: [q(oVolta, 0.32), q(oAlto, 0.36), pausa(oAlto, 0.4), q(oMeio, 0.3), q(oDesce, 0.3), q(oBaixo, 0.45, 'sobe'), pausa(oBaixo, 0.2), q(oSobe, 0.5, 'desce')] },
  { id: 'afundo-diag', capa: 0, nome: 'Afundo na diagonal', dica: 'Empurre o quadril à frente com as mãos no joelho. Depois sente para trás e estique a perna.', lados: 2, frente: ['Perna direita à frente', 'Perna esquerda à frente'], vista: [-1, 0.2, 0.75], q: [q(aFrente, 1.1), pausa(aFrente, 0.7), q(aAlonga, 1.1), pausa(aAlonga, 0.7)] },
  { id: 'apoio-giro', capa: 2, nome: 'Apoio dinâmico com rotação', dica: 'Quadril alto. Passe uma perna por baixo do corpo, desça o quadril e gire o tronco. Alterne.', vista: [0.9, 0.3, 0.8], q: [x => x, E].flatMap(L => [q(cao, 0.55, 'sobe'), pausa(cao, 0.25), q(L(passa), 0.45, 'desce'), q(L(giraBaixo), 0.5, 'sobe'), pausa(L(giraBaixo), 0.4), q(L(passa), 0.45, 'desce')]) },
  { id: 'deadarms', capa: 0, nome: 'Rotação de tronco (Dead Arms)', dica: 'Gire o tronco e deixe os braços pesados, batendo soltos no corpo.', vista: [0.15, 0.15, 1], q: [q(dGira(1), 0.38, 'sobe'), pausa(dGira(1), 0.06), q(dMeio, 0.34, 'desce'), q(dGira(-1), 0.38, 'sobe'), pausa(dGira(-1), 0.06), q(dMeio, 0.34, 'desce')] },
  { id: 'saida-quadril', capa: 1, nome: 'Saída de quadril', dica: 'Em quatro apoios, tire uma mão e passe a perna por baixo para o lado oposto. Volte e alterne.', vista: [0.35, 0.3, 1], q: [chuta, E(chuta)].flatMap(x => [q(urso, 0.5), q(x, 0.5), pausa(x, 0.35)]) },
  { id: 'afundo-bracos', capa: 2, nome: 'Afundo com elevação dos braços', dica: 'Desça de lado, gire o quadril e termine no afundo com os braços ao alto.', lados: 2, frente: ['Para a esquerda', 'Para a direita'], vista: [0.15, 0.15, 1], q: [q(eLateral, 1), pausa(eLateral, 0.25), q(eMeio, 0.5, 'desce'), q(eAlto, 0.6, 'sobe'), pausa(eAlto, 0.9), q(eMeio, 0.6, 'desce')] },
  { id: 'escaladores', capa: 0, reps: 2, nome: 'Escaladores', dica: 'Mãos firmes no chão. Traga um joelho ao peito e troque rápido, sem subir o quadril.', vista: [0.95, 0.25, 0.6], q: [q(escala, 0.3), q(E(escala), 0.3)] },
  { id: 'extensao-l', capa: 0, nome: 'Extensões em L', dica: 'Sentado, mãos ao lado do quadril. Estique as pernas sem encostar no chão e recolha.', vista: [0.9, 0.25, 0.8], q: [q(eLonga, 0.4), pausa(eLonga, 0.08), q(eCurta, 0.4), pausa(eCurta, 0.06)] },
  { id: 'calcanhares', capa: 0, nome: 'Toque nos calcanhares', dica: 'Ombros fora do chão. Incline o tronco e alcance um calcanhar de cada vez.', vista: [0.95, 0.6, 0.4], q: [q(calcLado, 0.45), pausa(calcLado, 0.06), q(E(calcLado), 0.45), pausa(E(calcLado), 0.06)] },
  { id: 'bicicleta', capa: 0, nome: 'Abdominal bicicleta', dica: 'Cotovelo encontra o joelho oposto enquanto a outra perna estica. Movimento controlado.', vista: [1, 0.35, 0.45], q: [bici, E(bici)].flatMap(x => [q(x, 0.35, 'sobe'), pausa(x, 0.08), q(biciMeio, 0.25, 'desce')]) },
  { id: 'russa', capa: 0, nome: 'Rotação russa', dica: 'Tronco inclinado para trás. Gire o tronco todo e leve as mãos ao chão de cada lado.', vista: [0.75, 0.25, 0.9], q: [russa, E(russa)].flatMap(x => [q(x, 0.3, 'sobe'), pausa(x, 0.05), q(russaMeio, 0.24, 'desce')]) },
  { id: 'recolhimento', capa: 1, nome: 'Recolhimento de pernas', dica: 'Mãos atrás, tronco inclinado. Traga os joelhos ao peito e estique sem apoiar os pés.', vista: [1, 0.22, 0.6], q: [q(rLonga, 0.5), pausa(rLonga, 0.06), { ...q(rCurta, 0.5) }, pausa(rCurta, 0.12)] },
  { id: 'caranguejo-alcance', capa: 1, nome: 'Caranguejo com alcance', dica: 'Suba o quadril e passe um braço por cima da cabeça, abrindo o peito. Desça e troque.', vista: [1, 0.25, 0.35], q: [x => x, E].flatMap(L => [q(L(cgMeio), 0.45, 'desce'), q(L(cgAlto), 0.45, 'sobe'), pausa(L(cgAlto), 0.4), q(L(cgMeio), 0.4, 'desce'), q(cgBaixo, 0.4, 'sobe'), pausa(cgBaixo, 0.15)]) },
  { id: 'aberto-gira', capa: 1, nome: 'Agachamento aberto com giro', dica: 'Do agachamento aberto, gire e sente sobre a perna de trás, esticando a da frente. Suba e troque.', vista: [0.1, 0.25, 1], q: [x => x, E].flatMap(L => [q(L(agGira), 0.5, 'desce'), q(L(agSenta), 0.5, 'sobe'), pausa(L(agSenta), 0.3), q(L(agGira), 0.45, 'desce'), q(agAberto, 0.45, 'sobe'), pausa(agAberto, 0.12)]) },
  { id: 'dobra-v', capa: 2, nome: 'Dobra à frente e pernas em V', dica: 'Alcance os pés com as pernas longas. Volte, apoie as mãos e eleve as duas pernas.', vista: [1, 0.25, 0.55], q: [q(vDobra, 0.6), pausa(vDobra, 0.2), q(vSenta, 0.5), q(vAlto, 0.45, 'sobe'), pausa(vAlto, 0.15), q(vSenta, 0.4, 'desce')] },
  { id: 'v-abre', capa: 3, nome: 'V invertido para peito aberto', dica: 'Quadril alto. Dê um saltinho, estenda as pernas para trás e desça o quadril abrindo o peito.', vista: [1, 0.22, 0.45], q: [q(invFunda, 0.5), pausa(invFunda, 0.2), q(invPula, 0.45, 'sobe'), q(invAbre, 0.5, 'desce'), pausa(invAbre, 0.6), q(invV, 0.6)] },
  { id: 'ponte', capa: 1, nome: 'Ponte', dica: 'Mãos ao lado da cabeça. Empurre o chão e suba o quadril até onde der. Desça com controle.', vista: [1, 0.2, 0.25], q: [q(ponteMeio, 0.45, 'desce'), q(ponteAlto, 0.5, 'sobe'), pausa(ponteAlto, 0.5), q(ponteMeio, 0.5, 'desce'), q(ponteBaixo, 0.45, 'sobe'), pausa(ponteBaixo, 0.4)] },
  { id: 'melhor-alongamento', capa: 3, nome: 'Melhor alongamento do mundo', dica: 'Da prancha, leve o pé por fora da mão e abra o braço até o teto. Olhe para a mão e volte.', lados: 2, reps: 1, frente: ['Pé esquerdo à frente', 'Pé direito à frente'], vista: [0.75, 0.25, 0.9], q: [q(E(mPrancha), 0.6), q(E(mPasso), 0.7), q(E(lizLado), 0.45, 'desce'), q(E(mAbre), 0.55, 'sobe'), pausa(E(mAbre), 0.9), q(E(lizLado), 0.45, 'desce'), q(E(mPasso), 0.45, 'sobe')] },
  { id: 'quadril-calcanhar', capa: 1, nome: 'Elevação de quadril no calcanhar', dica: 'Sente nos calcanhares com os braços à frente. Suba o quadril, aperte o glúteo e desça devagar.', reps: 1, vista: [0.9, 0.22, 0.7], q: [q(eqBaixo, 0.9), pausa(eqBaixo, 0.25), q(eqAlto, 0.9), pausa(eqAlto, 0.75)] },
  { id: 'bebe-feliz', capa: 0, nome: 'Bebê feliz', dica: 'Segure os pés por fora e leve os joelhos em direção às axilas. Lombar no chão, respire.', parado: true, vista: [1, 0.4, -0.12], q: [q(bebe(0), 1.8), q(bebe(1), 2.2)] },
  { id: 'ponta-pe', capa: 2, nome: 'Ponta do pé e calcanhar', dica: 'Suba na ponta dos pés. Depois leve o quadril para trás e tire as pontas do chão.', reps: 1, vista: [0.95, 0.12, 0.6], q: [q(ptCalc, 0.65), pausa(ptCalc, 0.22), q(ptAlta, 0.65), pausa(ptAlta, 0.22)] },
  { id: 'fj-frente', capa: 0, nome: 'Flexão de joelhos', dica: 'Mãos na largura dos ombros, dedos para a frente. Desça o peito reto até perto do chão.', vista: [0.75, 0.3, 0.85], q: flexao(f1a, f1b) },
  { id: 'fj-fora', capa: 0, nome: 'Flexão com mãos para fora', dica: 'Mesma flexão, com os dedos apontando para os lados. Desça controlando os punhos.', vista: [0.75, 0.3, 0.85], q: flexao(f2a, f2b) },
  { id: 'fj-juntas', capa: 0, nome: 'Flexão com mãos juntas', dica: 'Mãos quase encostadas, embaixo do peito. Cotovelos abrem na descida.', vista: [0.75, 0.3, 0.85], q: flexao(f3a, f3b) },
  { id: 'fj-cotovelos', capa: 0, nome: 'Cotovelos ao chão', dica: 'Em quatro apoios, mãos juntas à frente. Desça os cotovelos até o chão e empurre de volta.', vista: [0.75, 0.3, 0.85], q: flexao(f4a, f4b) },
  { id: 'fj-punhos-abertos', capa: 0, nome: 'Punhos afastados, cabeça desce', dica: 'Em quatro apoios, punhos bem abertos. Dobre os cotovelos para fora e leve a cabeça na direção do chão.', vista: [0.75, 0.3, 0.85], q: flexao(f5a, f5b) },
  { id: 'fj-punhos-cruzados', capa: 0, nome: 'Punhos cruzados', dica: 'Em quatro apoios, cruze os antebraços e apoie os punhos. Dobre os cotovelos e empurre.', vista: [0.75, 0.3, 0.85], q: flexao(f6a, f6b) },
  { id: 'fj-punhos', capa: 0, nome: 'Flexão com punhos fechados', dica: 'Flexão de joelhos sobre os punhos, com as palmas viradas uma para a outra.', vista: [0.75, 0.3, 0.85], q: flexao(f7a, f7b) },
  { id: 'fj-recua', capa: 4, nome: 'Flexão com recuo', dica: 'Faça a flexão, suba e leve o quadril para trás até alongar os braços. Volte e repita.', vista: [0.75, 0.3, 0.85], q: [q(f8b, 0.65), pausa(f8b, 0.08), q(f8a, 0.55), q(f8c, 0.65), pausa(f8c, 0.2), q(f8a, 0.55)] },
  { id: 'corrida', capa: 0, nome: 'Corrida parada', dica: 'Joelhos na altura do quadril, um de cada vez. Aterrisse na ponta dos pés, com os braços no ritmo.', reps: 2, vista: [0.6, 0.15, 1], q: [q(corre, 0.22, 'sobe'), q(passo2(), 0.17, 'desce'), q(E(corre), 0.22, 'sobe'), q(passo2(), 0.17, 'desce')] },
  { id: 'soldadinho', capa: 0, nome: 'Soldadinho', dica: 'Chute a perna quase esticada à frente e troque com um saltinho. O braço contrário acompanha.', reps: 2, vista: [1, 0.15, 0.55], q: [q(soldado, 0.25, 'sobe'), q(soldMeio, 0.19, 'desce'), q(E(soldado), 0.25, 'sobe'), q(soldMeio, 0.19, 'desce')] },
  { id: 'flexao', capa: 0, nome: 'Flexão', dica: 'Mãos um pouco além dos ombros. Desça o corpo inteiro em uma linha só e empurre o chão.', reps: 1, vista: [0.75, 0.3, 0.85], q: flexao(fx(0), fx(1)) },
  { id: 'combate', capa: 0, nome: 'Agachamento combate', dica: 'Pés parados, um à frente do outro. Desça até o joelho de trás quase tocar o chão e suba.', lados: 2, reps: 1, frente: ['Perna direita à frente', 'Perna esquerda à frente'], vista: [-0.85, 0.16, 0.8], q: [q(combate(1), 0.6), pausa(combate(1), 0.08), q(combate(0), 0.55), pausa(combate(0), 0.1)] },
  { id: 'chute-lateral', capa: 2, nome: 'Prancha com chute lateral', dica: 'Quatro apoios, joelhos no ar. Tire uma mão, passe a perna por baixo e estique para o lado. Volte e troque.', reps: 2, vista: [0.12, 0.32, 1], q: [x => x, E].flatMap(L => [q(L(clBase), 0.32), q(L(clPassa), 0.3), q(L(clChuta), 0.34), pausa(L(clChuta), 0.12), q(L(clPassa), 0.32), q(L(clBase), 0.3), pausa(L(clBase), 0.06)]) },
  { id: 'joelho-cotovelo', capa: 1, nome: 'Joelho no cotovelo', dica: 'Mãos na cabeça. Agache e, na subida, leve o joelho ao cotovelo do outro lado. Alterne.', reps: 2, vista: [0.35, 0.15, 1], q: [cJoelho, E(cJoelho)].flatMap(x => [q(cAgacha, 0.5), q(x, 0.55, 'sobe'), pausa(x, 0.08), q(cPe, 0.33, 'desce')]) },
  { id: 'sumo-polichinelo', capa: 3, nome: 'Agachamento sumô com polichinelo', dica: 'Pernas abertas. Desça com as mãos ao chão, suba e abra os braços por fora até o alto.', reps: 1, vista: [0.25, 0.15, 1], q: [q(spMeio, 0.38), q(sBaixo, 0.38), q(spMeio, 0.38), q(spAlto, 0.4), pausa(spAlto, 0.08)] },
  { id: 'anjo', capa: 0, nome: 'Anjo inverso', dica: 'De bruços, peito e pés fora do chão. Leve os braços da frente até o quadril, por fora, sem encostar.', reps: 1, vista: [0.8, 0.5, 0.9], q: [q(anFrente, 0.55), pausa(anFrente, 0.1), q(anLado, 0.55), q(anTras, 0.55), pausa(anTras, 0.1), q(anLado, 0.55)] },
  { id: 'desloca-toque', capa: 0, nome: 'Deslocamento com toque no pé', dica: 'Passo largo para o lado, agache e toque o pé com a mão contrária. Suba, deslize e troque.', reps: 2, vista: [0.12, 0.2, 1], q: [x => x, E].flatMap(L => [q(L(dlToca), 0.55), pausa(L(dlToca), 0.1), q(dlMeio, 0.5)]) },
  { id: 'meio-burpee', capa: 2, nome: 'Meio burpee', dica: 'Mãos ao chão, pule para a prancha e faça uma flexão. Pule de volta e fique em pé, sem saltar.', reps: 1, vista: [0.95, 0.24, 0.7], q: [q(mbAgacha, 0.6), q(mbSalto, 0.24), q(mbAlto, 0.24), q(fx(1), 0.45), pausa(fx(1), 0.06), q(fx(0), 0.45), q(mbSalto, 0.24), q(mbVolta, 0.24), q(mbPe, 0.6), pausa(mbPe, 0.15)] },
  { id: 'cavalo-inclina', capa: 1, nome: 'Cavalo com inclinação', dica: 'Base bem aberta, coxas baixas, mãos atrás da cabeça. Leve o cotovelo na direção da coxa, volte ao centro e troque.', reps: 2, vista: [0.2, 0.12, 1], q: [q(kvMeio, 0.7), q(kvLado, 0.8), pausa(kvLado, 0.25), q(kvMeio, 0.7), q(E(kvLado), 0.8), pausa(E(kvLado), 0.25)] },
  { id: 'guarda-chute', capa: 3, nome: 'Guarda baixa com chute alto', dica: 'Agache com a guarda no rosto. Suba girando e chute alto para o lado, com a perna esticada. Volte à base e troque.', reps: 2, vista: [0.15, 0.14, 1], q: [x => x, E].flatMap(L => [q(L(kcBaixo), 0.5), pausa(L(kcBaixo), 0.1), q(L(kcSobe), 0.42), q(L(kcChuta), 0.4, 'sobe'), pausa(L(kcChuta), 0.06), q(L(kcSobe), 0.42)]) },
  { id: 'serpente', capa: 5, nome: 'Mergulho da serpente', dica: 'Do agachamento, vire de lado e ponha as mãos no chão. Desça rente, abra o peito para a frente e volte. Troque o lado.', reps: 2, vista: [0.25, 0.2, 1], q: [x => x, E].flatMap(L => [q(L(ksBaixo), 0.6), pausa(L(ksBaixo), 0.12), q(L(ksMaos), 0.55), q(L(ksAlto), 0.45), q(L(ksRente), 0.6), q(L(ksCobra), 0.65), pausa(L(ksCobra), 0.2), q(L(ksAlto), 0.6), q(L(ksMaos), 0.45)]) },
  { id: 'grande-circulo', capa: 3, nome: 'Grande círculo do tronco', dica: 'Pés parados e bem abertos. Desenhe um círculo grande com o tronco, do pé até o alto, e volte pelo outro lado.', reps: 2, vista: [0.15, 0.12, 1], q: [x => x, E].flatMap(L => [q(L(kgPe), 0.5), pausa(L(kgPe), 0.15), q(L(kgFrente), 0.42), q(L(E(kgLado)), 0.55), q(L(kgTopo), 0.5), q(L(kgLado), 0.5), q(L(kgFrente), 0.5)]) }
];
// ritmo: alguns trechos do vídeo eram rápidos demais para acompanhar. Multiplica a duração de cada trecho.
const RITMO = {
  'gorilla': [1, 1, 1, 1.18, 1.2, 1, 1, 1.13, 1, 1.22, 1.31, 1],
  'monkey': [1.2, 1, 1, 1.2, 1.2, 1.15, 1.15, 1, 1.15, 1.15, 1.2, 1.2, 1, 1, 1.2, 1.2, 1.15, 1.15, 1, 1.15, 1.15, 1.2],
  'kickout': [1, 1, 1, 1, 1, 1, 1.11, 1, 1, 1.25, 1.25, 1.25, 1.25, 1, 1, 1, 1, 1, 1, 1, 1.05, 1, 1, 1.25, 1.25, 1.25, 1.69, 1],
  'backroll': [1.3, 1.3, 1.18, 1.3, 1.3, 1.3, 1.11, 1.0, 1.13, 1.3, 1.0, 1.22, 1.27, 1.3, 1.3, 1.13, 1.0, 1.09],
  'kneebelly': [1.3, 1.0, 1.3, 1.15, 1.0, 1.3],
  'popups': [1.42, 1.02, 1.27, 1, 1, 1, 1, 1, 1.45, 1.22, 1.33, 1, 1, 1, 1, 1],
  'belly': [1.18, 1, 1, 1, 1.18, 1, 1.16, 1, 1, 1, 1.2, 1, 1],
  'chute-joelho': [1.0, 1.0, 1.4, 1.0, 1.0, 1.4, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0],
  'deck': [1.0, 1.35, 1.33, 1.35, 1.29, 1.22, 1.35, 1.0, 1.0],
  'aberto-gira': [1.22, 1.45, 1.0, 1.45, 1.33, 1.0, 1.25, 1.45, 1.0, 1.45, 1.36, 1.0],
  'ondas': [1.75, 1.5, 1, 1.1, 1.1, 1.05, 1, 1],
  'melhor-alongamento': [1.53, 1.36, 1, 1, 1, 1, 1],
  'caranguejo-alcance': [1.35, 1, 1, 1, 1.38, 1, 1.27, 1, 1, 1, 1.45, 1],
  'v-abre': [1, 1, 1, 1.25, 1, 1]
};
for (const m of MOVIMENTOS) {
  m.q = m.q.map((k, i) => ({ ...k, d: k.d * (RITMO[m.id]?.[i] || 1) }));
  if (!['9090', 'm9090'].includes(m.id)) passos(m.q); // no 90/90 os pés giram apoiados
}
