// Corpo humano articulado. Recebe uma pose (alvos de quadril, tronco, mãos e pés, em metros)
// e resolve joelhos e cotovelos. Eixos: Y para cima, corpo olhando para +Z, esquerda do corpo em +X.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { lm, lv, lerp } from './poses.js';

const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const RAD = Math.PI / 180;
const I = new THREE.Quaternion();
// [inclina à frente, vira para a esquerda, tomba para a direita, torce em torno da própria coluna]
const euler = (e) => new THREE.Quaternion().setFromEuler(new THREE.Euler(e[0] * RAD, e[1] * RAD, e[2] * RAD, 'YXZ'))
  .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (e[3] || 0) * RAD));
function base(d, h) { // base ortonormal: d direção, h eixo da dobradiça
  const x = d.clone().normalize();
  const y = h.clone().addScaledVector(x, -h.dot(x)).normalize();
  return new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y));
}
function giro(d0, h0, d1, h1) {
  return new THREE.Quaternion().setFromRotationMatrix(base(d1, h1).multiply(base(d0, h0).transpose()));
}

export async function criarBoneco(url, progresso) {
  const gltf = await new GLTFLoader().loadAsync(url, progresso);
  const root = gltf.scene, B = {}, rq = {}, rp = {};
  root.updateMatrixWorld(true);
  root.traverse(o => {
    if (o.isBone) { const n = o.name.replace(/^mixamorig:?/, ''); B[n] = o; rq[n] = o.getWorldQuaternion(new THREE.Quaternion()); rp[n] = o.getWorldPosition(new THREE.Vector3()); }
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; }
  });
  // pontos da pele que podem encostar no chão num rolamento (costas, cabeça, quadril, coxas, joelhos)
  const PISO = -0.018, PEGADA = ['Left', 'Right'].flatMap(l => ['Foot', 'ToeBase', 'Hand', ...['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'].flatMap(f => [2, 3].map(j => 'Hand' + f + j))].map(n => l + n));
  const CORPO = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg'], pele = {};
  {
    const dirs = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) if (a || b || c) dirs.push(new THREE.Vector3(a, b, c).normalize());
    const v = new THREE.Vector3(), melhor = {};
    root.traverse(m => {
      if (!m.isSkinnedMesh) return;
      const at = m.geometry.attributes, si = at.skinIndex, sw = at.skinWeight;
      for (let i = 0; i < at.position.count; i++) {
        let bi = 0; for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, bi)) bi = j;
        const n = m.skeleton.bones[si.getComponent(i, bi)].name.replace(/^mixamorig:?/, ''); if (!CORPO.includes(n) && !PEGADA.includes(n)) continue;
        m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld).sub(rp[n]);
        const l = melhor[n] ??= dirs.map(() => [-9]);
        dirs.forEach((d, k) => { const x = v.dot(d); if (x > l[k][0]) l[k] = [x, v.clone()]; });
      }
    });
    for (const n of [...CORPO, ...PEGADA]) pele[n] = (melhor[n] || []).map(x => x[1]);
  }
  const pq = new THREE.Quaternion();
  const D = {}; // giro de cada osso em relação ao repouso
  function gira(n, d) {
    const b = B[n]; D[n] = d.clone();
    b.parent.getWorldQuaternion(pq).invert();
    b.quaternion.copy(pq.multiply(d.clone().multiply(rq[n])));
    b.updateWorldMatrix(false, false);
  }
  const pos = n => { B[n].updateWorldMatrix(false, false); return new THREE.Vector3().setFromMatrixPosition(B[n].matrixWorld); };
  const dist = (a, b) => rp[a].distanceTo(rp[b]);
  const aviso = {}, tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), tmp3 = new THREE.Vector3(), Z0 = new THREE.Vector3(0, 0, 1);
  const maisBaixo = () => { let y = 9; for (const n of CORPO) { const o = pos(n).y; for (const q of pele[n]) y = Math.min(y, o + tmp.copy(q).applyQuaternion(D[n]).y); } return y; };

  const baixo = l => { let y = 9; for (const n of l) { const o = pos(n).y; for (const q of pele[n]) y = Math.min(y, o + tmp.copy(q).applyQuaternion(D[n]).y); } return y; };
  // memória do quadro anterior: joelho, cotovelo, mão e pé nunca viram de uma vez, e a ponta do membro continua no alvo
  let ANT = null, NOVO = {}, passo = 0;
  const limitaDir = (id, p, v) => { const a = ANT?.[id]; if (a && passo) { const w = a.clone().addScaledVector(v, -a.dot(v)); if (w.lengthSq() > 0.02) { w.normalize(); const g = w.angleTo(p), mx = 6.5 * passo; if (g > mx) p.copy(w.applyQuaternion(new THREE.Quaternion().slerpQuaternions(I, new THREE.Quaternion().setFromAxisAngle(w.clone().cross(p).lengthSq() > 1e-6 ? w.clone().cross(p).normalize() : v, g), mx / g))); } } NOVO[id] = p.clone(); return p; };
  const limitaGiro = (id, q) => { const a = ANT?.[id]; if (a && passo) q = a.clone().rotateTowards(q, 9 * passo); NOVO[id] = q.clone(); return q; };
  const suaviza = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // quanto subir ou descer para encostar no chão: atravessou, sobe tudo; quase encostou, desce o que falta
  const contato = (y, a = 0.012, b = 0.032) => { const d = PISO - y; return d > 0 ? d : d * (1 - suaviza(a, b, -d)); };

  // dois ossos: raiz, meio, ponta. polo = para onde aponta o joelho/cotovelo
  const EIXO = {}, eixo = (a, b) => EIXO[a] ||= rp[b].clone().sub(rp[a]).normalize();
  function membro(n1, n2, n3, alvo, polo, d0, h0, id) {
    const s = pos(n1), a = dist(n1, n2), b = dist(n2, n3);
    const v = alvo.clone().sub(s); let L = v.length();
    aviso[id] = +(L / (a + b)).toFixed(3);
    L = Math.min(Math.max(L, Math.abs(a - b) + 0.02), (a + b) * 0.9995); v.normalize();
    const p = polo.clone().addScaledVector(v, -polo.dot(v)).normalize();
    const c = (a * a + L * L - b * b) / (2 * a * L), sn = Math.sqrt(Math.max(0, 1 - c * c));
    // joelho e cotovelo não atravessam o chão: giram para fora até caber
    { const cy = s.y + v.y * a * c, min = PISO + (id === 'L' || id === 'R' ? 0.047 : 0.06), r = a * sn; if (r > 0.02 && cy + p.y * r < min) { const U = new THREE.Vector3(0, 1, 0).addScaledVector(v, -v.y), uy = U.length(); if (uy > 0.05) { U.divideScalar(uy); const W = p.clone().addScaledVector(U, -p.dot(U)); if (W.lengthSq() < 1e-6) W.crossVectors(v, U); W.normalize(); const k = Math.min(1, Math.max(-1, (min - cy) / r / uy)); p.copy(U).multiplyScalar(k).addScaledVector(W, Math.sqrt(1 - k * k)); } } }
    limitaDir(id, p, v);
    const d1 = v.clone().multiplyScalar(c).addScaledVector(p, sn);
    const meio = s.clone().addScaledVector(d1, a), fim = s.clone().addScaledVector(v, L);
    const d2 = fim.sub(meio).normalize(), h = v.clone().cross(p.clone().negate()).normalize();
    // a direção de repouso é a do próprio osso (nenhum é perfeitamente reto), senão a mão e o pé param fora do ponto
    gira(n1, giro(eixo(n1, n2), h0, d1, h)); gira(n2, giro(eixo(n2, n3), h0, d2, h));
    return { d2, h, sobra: Math.max(0, alvo.distanceTo(s) - (a + b) * 0.9995), v };
  }
  // quanto um ponto do braço entra no tronco ou nas pernas (metros)
  const LEGS = ['Left', 'Right'].flatMap(l => [[l + 'UpLeg', l + 'Leg', 0.076, 0.05], [l + 'Leg', l + 'Foot', 0.05, 0.034]]), TRONCO = [['Spine2', 0.15, 0.105, -0.06, 0.1, 0.065], ['Spine1', 0.128, 0.1, -0.12, 0.1, 0.012], ['Hips', 0.15, 0.105, -0.08, 0.1, 0.012]];
  function solidos() {
    return { c: LEGS.map(([a, b, ra, rb]) => { const A = pos(a), e = pos(b).sub(A); return [A, e, e.lengthSq(), ra, rb]; }), t: TRONCO.map(([n, ...x]) => [pos(n), D[n].clone().invert(), ...x]) };
  }
  function dentro(q, r, S) {
    let f = 0; for (const [A, e, L2, ra, rb] of S.c) { const u = Math.min(1, Math.max(0, tmp.copy(q).sub(A).dot(e) / L2)); f = Math.max(f, ra + (rb - ra) * u + r - tmp.copy(A).addScaledVector(e, u).distanceTo(q)); }
    for (const [o, g, rx, rz, y0, y1, z0] of S.t) { tmp.copy(q).sub(o).applyQuaternion(g); const bo = Math.min(tmp.y - y0, y1 - tmp.y); if (bo > 0) f = Math.max(f, Math.min(1, bo / 0.03) * ((1 - Math.hypot(tmp.x / rx, (tmp.z - z0) / rz)) * rz + r)); }
    return f;
  }
  // gira o cotovelo em volta do eixo ombro-mão até o braço ficar livre, o mais perto possível do planejado
  function desvia(lado, alvo, polo, S) {
    const s = pos(lado + 'Arm'), a = dist(lado + 'Arm', lado + 'ForeArm'), b = dist(lado + 'ForeArm', lado + 'Hand'), v = alvo.clone().sub(s), L = Math.min(Math.max(v.length(), 0.03), (a + b) * 0.9995); v.normalize();
    const p = polo.clone().addScaledVector(v, -polo.dot(v)).normalize(), c = (a * a + L * L - b * b) / (2 * a * L), sn = Math.sqrt(Math.max(0, 1 - c * c)), fim = s.clone().addScaledVector(v, L), P = new THREE.Vector3(), E = new THREE.Vector3(), M = new THREE.Vector3(), W = v.clone().cross(p);
    let melhor = 1e9, g0 = 0; const custo = g => { P.copy(p).multiplyScalar(Math.cos(g)).addScaledVector(W, Math.sin(g)); E.copy(s).addScaledVector(v, a * c).addScaledVector(P, a * sn); let f = dentro(E, 0.034, S) ** 2; for (const k of [0.3, 0.6]) f += dentro(M.copy(E).lerp(fim, k), 0.03, S) ** 2; if (E.y < PISO + 0.05) f += (PISO + 0.05 - E.y) ** 2; return f * 900 + g * g * 0.12; };
    for (let i = -14; i <= 14; i++) { const g = i * 0.14, f = custo(g); if (f < melhor - 1e-9) { melhor = f; g0 = g; } }
    if (g0) for (const h of [0.07, 0.035, 0.017]) for (const d of [-h, h]) { const f = custo(g0 + d); if (f < melhor) { melhor = f; g0 += d; } }
    return p.multiplyScalar(Math.cos(g0)).addScaledVector(W, Math.sin(g0));
  }
  const torce = (q, e, g) => new THREE.Quaternion().setFromAxisAngle(e, g).multiply(q);

  // mão com ref 'cabeca' ou 'peito' é dada em relação a essa parte do corpo
  function mundo(m) {
    if (m.de) { const o = lm(mundo(m.de), mundo(m.para), m.k), q = o.w ? 'w' : 'b'; if (m.alto) o[q][1] += m.alto; return o; }
    if (!m.ref) return m;
    const n = { cabeca: 'Head', peito: 'Spine2', quadril: 'Hips' }[m.ref], o = { ...m }, q = m.w ? 'w' : 'b';
    o[q] = V(m[q]).applyQuaternion(D[n]).add(pos(n)).toArray();
    for (const k of ['p', 'f', 'n', 'u']) if (m[k]) o[k] = V(m[k]).applyQuaternion(D[n]).toArray();
    delete o.ref; return o;
  }
  function posar(p, vez = 0) {
    const qh = euler(p.hr), qc = euler(p.cr), qn = euler(p.nr);
    { const g = qh.angleTo(qc) / RAD; if (g > 62) qh.slerp(qc, (g - 62) / g); const a = qc.angleTo(qn) / RAD; if (a > 62) qn.slerp(qc, (a - 62) / a); } // coluna e pescoço só torcem até onde um corpo torce
    const falta = new THREE.Vector3(); // o que mãos e pés apoiados não alcançam
    B.Hips.position.copy(B.Hips.parent.worldToLocal(V(p.h)));
    gira('Hips', qh);
    gira('Spine', qh.clone().slerp(qc, 0.3)); gira('Spine1', qh.clone().slerp(qc, 0.65)); gira('Spine2', qc);
    gira('Neck', qc.clone().slerp(qn, 0.45)); gira('Head', qn);

    // pernas primeiro: a mão precisa saber onde estão coxa e canela para não entrar nelas
    for (const [lado, k] of [['Left', 'l'], ['Right', 'r']]) {
      const m = mundo(p[k]), d0 = new THREE.Vector3(0, -1, 0), h0 = new THREE.Vector3(1, 0, 0);
      const f = V(m.f), u = V(m.u);
      const Z = new THREE.Vector3(0, 0, 1), Y = new THREE.Vector3(0, 1, 0), polo = m.j ? V(m.j).sub(pos(lado + 'UpLeg')) : V(m.p);
      let q0 = giro(Z, Y, f, u), qt = m.t ? giro(Z, Y, V(m.t), Y) : null, tornozelo, df, dt_;
      for (let volta = 0; volta < 3; volta++) {
        df = volta < 2 && passo ? limitaGiro('p' + k, q0.clone()) : limitaGiro('p' + k, q0); dt_ = qt ? limitaGiro('d' + k, qt.clone()) : df;
        const calc = rp[lado + 'ToeBase'].clone().sub(rp[lado + 'Foot']).applyQuaternion(df); tornozelo = V(m.b).sub(calc);
        let y = 9; for (const q of pele[lado + 'Foot']) y = Math.min(y, tornozelo.y + tmp.copy(q).applyQuaternion(df).y); const yb = tornozelo.y + calc.y; for (const q of pele[lado + 'ToeBase']) y = Math.min(y, yb + tmp.copy(q).applyQuaternion(dt_).y); tornozelo.y += contato(y, 0.034, 0.062);
        const { d2, sobra, v } = membro(lado + 'UpLeg', lado + 'Leg', lado + 'Foot', tornozelo, polo, d0, h0, k); // m.j = ponto onde o joelho fica
        // joelho e pé olham para o mesmo lado: além de 30 graus de torção, o pé (ou o joelho, com a perna deitada) acompanha
        const kn = Z.clone().applyQuaternion(D[lado + 'Leg']), pf = Z.clone().applyQuaternion(df), pp = pf.clone().addScaledVector(d2, -pf.dot(d2)), peso = suaviza(0.3, 0.6, pp.length());
        const g = Math.atan2(tmp.copy(pp).cross(kn).dot(d2), pp.dot(kn)), exc = Math.sign(g) * Math.max(0, Math.abs(g) - 30 * RAD) * peso * (1 - suaviza(120, 175, Math.abs(g) / RAD)), noChao = V(m.b).y < 0.06;
        if (volta === 2 || Math.abs(exc) < 0.02) { if (sobra > 0.004 && noChao) falta.addScaledVector(v, sobra); break; }
        if (noChao && Math.abs(d2.y) < 0.6) { if (volta) break; polo.copy(kn).applyAxisAngle(v, Math.min(0.7, Math.max(-0.7, -exc))); }
        else { const e = noChao ? new THREE.Vector3(0, Math.sign(d2.y), 0) : d2; q0 = torce(q0, e, exc); if (qt) qt = torce(qt, noChao ? e : d2, exc); }
      }
      gira(lado + 'Foot', df);
      gira(lado + 'ToeBase', dt_);
    }
    const S = solidos();
    for (const [lado, k, sx] of [['Left', 'L', 1], ['Right', 'R', -1]]) {
      const m = mundo(p[k]), alvo = V(m.w);
      for (let volta = 0; volta < 3; volta++) {
      // clavícula acompanha um pouco o braço
      gira(lado + 'Shoulder', qc);
      const s = pos(lado + 'Arm'), dir = alvo.clone().sub(s).normalize();
      const local = dir.clone().applyQuaternion(qc.clone().invert());
      const sobe = Math.max(0, local.y) * 24 + Math.max(0, local.z) * 0, frente = local.z * 14;
      gira(lado + 'Shoulder', qc.clone().multiply(euler([0, -sx * frente, sx * sobe])));
      const d0 = new THREE.Vector3(sx, 0, 0), h0 = new THREE.Vector3(0, -sx, 0);
      const { d2, sobra, v: vb } = membro(lado + 'Arm', lado + 'ForeArm', lado + 'Hand', alvo, desvia(lado, alvo, V(m.p), S), d0, h0, k);
      // mão: f = direção dos dedos, n = para onde olha a palma
      let dh;
      if (m.f) {
        let q0 = giro(d0, new THREE.Vector3(0, -1, 0), V(m.f), V(m.n)); const fd = V(m.f).normalize(), an = fd.angleTo(d2) / RAD;
        if (an > 86) { // punho dobra até perto de 90 graus: apoiada, a mão gira no chão; solta, acompanha o antebraço
          const exc = (an - 86) * RAD; if (V(m.n).normalize().y < -0.8 && alvo.y < 0.12) { const g = Math.atan2(fd.z * d2.x - fd.x * d2.z, fd.x * d2.x + fd.z * d2.z), ho = Math.hypot(d2.x, d2.z); q0 = torce(q0, new THREE.Vector3(0, 1, 0), Math.sign(g) * Math.min(Math.abs(g), exc * suaviza(0.05, 0.4, ho) * 1.6)); }
          else { const e = fd.clone().cross(d2); if (e.lengthSq() > 1e-4) q0 = torce(q0, e.normalize(), exc); } }
        { // punho: dobra e inclina só até onde um punho vai; o excesso gira a mão
          const chaoM = V(m.n).normalize().y < -0.8 && alvo.y < 0.12, e = d2.clone().applyQuaternion(q0.clone().invert()), lado_ = Math.atan2(e.z, Math.max(0.15, sx * e.x)), lim = (chaoM ? 40 : 26) * RAD, ex = Math.sign(lado_) * Math.max(0, Math.abs(lado_) - lim);
          if (ex) q0.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -sx * ex));
          if (!chaoM) { const g = d2.clone().applyQuaternion(q0.clone().invert()), dob = Math.atan2(g.y, Math.max(0.05, sx * g.x)), fx = Math.sign(dob) * Math.max(0, Math.abs(dob) - 72 * RAD); if (fx) q0.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), sx * fx)); }
        }
        dh = limitaGiro('m' + k, q0);
        const rel = D[lado + 'ForeArm'].clone().invert().multiply(dh);
        const tw = new THREE.Quaternion(rel.x, 0, 0, rel.w).normalize();
        gira(lado + 'ForeArm', D[lado + 'ForeArm'].clone().multiply(I.clone().slerp(tw, 0.85)));
      } else dh = D[lado + 'ForeArm'].clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), (m.t || 0) * RAD));
      gira(lado + 'Hand', dh);
      // dedos: curvam mais do indicador para o mínimo e se juntam quando a mão está solta; na palma apoiada ficam abertos
      const apoio = m.n && m.n[1] < -0.8 && alvo.y < 0.12 ? 1 : 0, cu = (m.c || 0) * RAD, punho = suaviza(40, 70, m.c || 0);
      ['Index', 'Middle', 'Ring', 'Pinky'].forEach((f, n) => {
        const solto = (1 - apoio) * (1 - punho), abre = (n - 1.4) * (solto ? 3.2 : -1.5) * RAD; let q = dh.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -sx * abre));
        for (let j = 1; j < 4; j++) { const a = cu * (1 + solto * (n * 0.16 - 0.1)) + solto * [7, 11, 7][j - 1] * RAD; q = q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, -sx), a)); gira(lado + 'Hand' + f + j, q); }
      });
      const pol = (1 - apoio) * (10 + 26 * punho) * RAD; let tq = dh.clone();
      for (let j = 1; j < 4; j++) { tq = tq.clone().multiply(new THREE.Quaternion().setFromEuler(apoio ? new THREE.Euler(0, 0, sx * (j === 1 ? 24 : j === 2 ? 2 : -4) * RAD) : new THREE.Euler(0, sx * pol * (j === 1 ? 1 : 0.55), -sx * pol * 0.45))); gira(lado + 'HandThumb' + j, tq); }
      // a mão encosta na cabeça e no tronco, mas não entra neles
      const fora = new THREE.Vector3(), idf = 'f' + k; if (volta === 0 && !apoio) {
        const w = pos(lado + 'Hand'), palma = tmp2.set(sx * 0.085, 0, 0).applyQuaternion(dh).add(w), cab = tmp3.set(0, 0.112, 0.006).applyQuaternion(qn).add(pos('Head')), qi = qn.clone().invert(), dedos = new THREE.Vector3(sx * 0.155, -0.012, 0).applyQuaternion(dh).add(w), polegar = new THREE.Vector3(sx * 0.085, -0.05, 0.062).applyQuaternion(dh).add(w);
        for (const q of [palma, dedos, polegar, w, palma, dedos, polegar]) { const e = q.clone().add(fora).sub(cab).applyQuaternion(qi), g = Math.hypot(e.x / 0.094, e.y / 0.122, e.z / 0.115); if (g < 1 && g > 0.05) fora.add(e.multiplyScalar(1 / g - 1).applyQuaternion(qn)); }
        const giroT = D.Spine1, oT = pos('Spine1'); for (const q of [palma, w]) { const e = q.clone().sub(oT).applyQuaternion(giroT.clone().invert()); if (e.y < -0.24 || e.y > 0.25) continue; const k = Math.hypot(e.x / 0.195, (e.z + 0.005) / 0.142), borda = Math.min(1, (0.25 - Math.abs(e.y)) / 0.05); if (k < 1 && k > 0.05) fora.add(new THREE.Vector3(e.x, 0, e.z).multiplyScalar((1 / k - 1) * Math.max(0, borda)).applyQuaternion(giroT)); }
        // coxa, canela e pé também são sólidos para a mão
        const ponta = new THREE.Vector3(sx * 0.15, 0, 0).applyQuaternion(dh).add(w), rad = [0.022, 0.026, 0.012];
        for (let g = 0; g < 2; g++) for (const l of ['Left', 'Right']) for (const [a, b, ra, rb] of [['UpLeg', 'Leg', 0.08, 0.052], ['Leg', 'Foot', 0.052, 0.034], ['Foot', 'ToeBase', 0.034, 0.032]]) {
          const A = pos(l + a), e = pos(l + b).sub(A), L2 = e.lengthSq();
          [palma, w, ponta].forEach((q0_, i) => { const q = q0_.clone().add(fora), u = Math.min(1, Math.max(0, q.clone().sub(A).dot(e) / L2)), n = q.sub(A.clone().addScaledVector(e, u)), f = ra + (rb - ra) * u + rad[i] - n.length(); if (f > 0) fora.addScaledVector(n.lengthSq() > 1e-6 ? n.normalize() : Z0, f); });
        }
        if (fora.length() > 0.16) fora.setLength(0.16);
      }
      if (volta === 0) { const a = ANT?.[idf]; if (a && passo) { const e = fora.clone().sub(a); if (e.length() > 1.4 * passo) fora.copy(a).add(e.setLength(1.4 * passo)); } NOVO[idf] = fora.clone(); alvo.add(fora); }
      const y = baixo(PEGADA.filter(n => n.startsWith(lado + 'Hand'))), sobeMao = apoio ? Math.max(PISO - y, volta ? 0 : PISO + alvo.y - y - 0.06) : Math.max(0, PISO - y);
      if ((Math.abs(sobeMao) < 0.002 && fora.lengthSq() < 1e-5) || volta === 2) { if (sobra > 0.004 && alvo.y < 0.13) falta.addScaledVector(vb, sobra); break; } alvo.y += sobeMao;
      }
    }

    // mão ou pé apoiado que não chega: o quadril se aproxima, em vez de o apoio escorregar
    if (falta.lengthSq() > 2e-5 && vez < 7) return posar({ ...p, h: [p.h[0] + falta.x * 0.8, p.h[1] + falta.y * 0.8, p.h[2] + falta.z * 0.8] }, vez + 1);
    // solo: o corpo encosta no chão com a parte que estiver mais baixa
    if (p.solo && vez < 8) {
      const y = maisBaixo() - PISO;
      if (Math.abs(y) > 0.003) return posar({ ...p, h: [p.h[0], p.h[1] - y * (p.solo > 0.999 ? 1 : p.solo), p.h[2]], solo: p.solo > 0.999 ? 1 : 0 }, vez + 1);
    }
    // joelho apoiado nunca atravessa o chão: o quadril sobe o que faltar
    if (vez < 6 && (p.l.j || p.r.j)) {
      const falta = 0.066 - Math.min(pos('LeftLeg').y, pos('RightLeg').y);
      if (falta > 0.002) return posar({ ...p, h: [p.h[0], p.h[1] + falta * 0.7, p.h[2]] }, vez + 1);
    }
    if (!p.solo && vez < 6) { const y = PISO - maisBaixo(); if (y > 0.003) return posar({ ...p, h: [p.h[0], p.h[1] + y, p.h[2]] }, vez + 1); }
    root.updateMatrixWorld(true);
  }
  // anima a partir do quadro anterior; dt nulo recomeça
  function mover(p, dt) { if (dt == null) ANT = null; passo = dt || 0; NOVO = {}; posar(p); ANT = NOVO; passo = 0; }
  const parado = p => { ANT = null; passo = 0; posar(p); };
  return { root, B, rp, posar: parado, mover, pos, aviso, D, baixo, PISO };
}

export * from './poses.js';
