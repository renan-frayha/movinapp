// Palco 3D: um corpo só, reaproveitado em todas as telas. O corpo acende as regiões que o movimento trabalha.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { criarBoneco, poseEm } from './boneco.js';
import { vestir } from './visual.js';

const VISTAS = [['Melhor ângulo', null], ['De frente', [0, 0.18, 1]], ['De lado', [1, 0.14, 0.001]], ['De cima', [0.001, 1, 0.12]]];
const OSSOS = ['HeadTop_End', 'LeftHandMiddle4', 'RightHandMiddle4', 'LeftToe_End', 'RightToe_End', 'LeftFoot', 'RightFoot', 'LeftLeg', 'RightLeg', 'LeftForeArm', 'RightForeArm', 'Hips'];
const sobe = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// quanto cada ponto da pele pertence a cada região (corpo em repouso, braços abertos)
function mapear(malha, rp, rep) {
  const at = malha.geometry.attributes, n = at.position.count, nn = V3(), v = V3(), R = {}, osso = malha.skeleton.bones.map(b => b.name.replace(/^mixamorig:?/, ''));
  const por = (r, i, x) => { if (x > 0.01) (R[r] ??= new Float32Array(n))[i] = Math.min(1, (R[r][i] || 0) + x); };
  for (let i = 0; i < n; i++) {
    v.fromArray(rep, i * 3); nn.fromBufferAttribute(at.normal, i).normalize(); // o tronco e as pernas quase não giram entre a malha e o repouso
    const f = sobe(-0.1, 0.4, nn.z), t = sobe(-0.1, 0.4, -nn.z); let tr = 0;
    for (let j = 0; j < 4; j++) {
      const w = at.skinWeight.getComponent(i, j); if (w < 0.02) continue;
      const o = osso[at.skinIndex.getComponent(i, j)], l = o.startsWith('Left') ? 1 : -1, p = o.replace(/^(Left|Right)/, '');
      if (/^(Hips|Spine|Shoulder)/.test(p)) tr += w;
      else if (p === 'Neck') por('pesc', i, w);
      else if (p === 'Arm') { const k = (v.x * l - rp.LeftArm.x) / (rp.LeftForeArm.x - rp.LeftArm.x); por('omb', i, w * (1 - sobe(0.28, 0.5, k))); por('brac', i, w * sobe(0.28, 0.5, k)); }
      else if (p === 'ForeArm' || p.startsWith('Hand')) { const k = p === 'ForeArm' ? (v.x * l - rp.LeftForeArm.x) / (rp.LeftHand.x - rp.LeftForeArm.x) : 1; por('pun', i, w * sobe(0.3, 0.7, k)); por('brac', i, w * (1 - sobe(0, 0.3, k)) * 0.6); }
      else if (p === 'UpLeg') { const k = (rp.LeftUpLeg.y - v.y) / (rp.LeftUpLeg.y - rp.LeftLeg.y), topo = 1 - sobe(0.12, 0.34, k), fim = 1 - sobe(0.88, 0.98, k); por('coxaf', i, w * f * sobe(0.1, 0.3, k) * fim); por('coxat', i, w * t * sobe(0.25, 0.42, k) * fim); por('flex', i, w * f * topo); por('glut', i, w * t * topo); por('adut', i, w * sobe(0.15, 0.7, -nn.x * l) * fim); }
      else if (p === 'Leg') { const k = (rp.LeftLeg.y - v.y) / (rp.LeftLeg.y - rp.LeftFoot.y); por('pant', i, w * t * sobe(0.05, 0.18, k) * (1 - sobe(0.6, 0.85, k))); por('pes', i, w * sobe(0.82, 0.98, k)); }
      else if (p === 'Foot' || p.startsWith('Toe')) por('pes', i, w);
    }
    if (tr > 0.02) { // tronco por altura
      const y = v.y, lado = Math.abs(v.x); por('omb', i, tr * sobe(0.15, 0.19, lado) * sobe(1.38, 1.43, y));
      por('peito', i, tr * f * sobe(1.29, 1.33, y) * (1 - sobe(1.45, 1.49, y))); por('abd', i, tr * sobe(-0.5, 0.05, nn.z) * sobe(1.02, 1.06, y) * (1 - sobe(1.27, 1.31, y)));
      por('cost', i, tr * t * sobe(1.21, 1.26, y)); por('lomb', i, tr * t * sobe(1.05, 1.09, y) * (1 - sobe(1.2, 1.25, y)));
      por('glut', i, tr * t * (1 - sobe(1.03, 1.08, y))); por('flex', i, tr * f * (1 - sobe(1.0, 1.05, y))); por('pesc', i, tr * sobe(1.49, 1.53, y) * (1 - sobe(0.08, 0.12, lado)));
    }
  }
  return R;
}

export async function criarCena(progresso, foto, arq) {
  const cv = document.createElement('canvas'); cv.id = 'cv'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Corpo em 3D demonstrando o movimento. Arraste para girar.');
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: !!foto });
  let dpr = Math.min(2, devicePixelRatio || 1); renderer.setPixelRatio(dpr);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 0.1, 40);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.5;
  const LUZ = V3(1.5, 4.6, 1.9), sol = new THREE.DirectionalLight(0xfff4e6, 2.5); sol.castShadow = true;
  sol.shadow.mapSize.set(foto ? 2048 : 1024, foto ? 2048 : 1024); sol.shadow.radius = foto ? 7 : 5; sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.03;
  Object.assign(sol.shadow.camera, { left: -1.5, right: 1.5, top: 1.5, bottom: -1.5, near: 0.5, far: 9 });
  const contra = new THREE.DirectionalLight(0xe3f1ff, 1.3); contra.position.set(-2, 2, -3); scene.add(sol, sol.target, contra);
  // tapete redondo: dá chão e mostra o deslocamento quando a câmera acompanha
  const tapete = new THREE.Mesh(new THREE.CircleGeometry(1, 96), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.38, toneMapped: false })); tapete.rotation.x = -Math.PI / 2; tapete.position.y = -0.021; tapete.visible = !foto;
  const chao = new THREE.Mesh(new THREE.CircleGeometry(6, 48), new THREE.ShadowMaterial({ color: 0x0b2a33, opacity: 0.26 })); chao.rotation.x = -Math.PI / 2; chao.position.y = -0.018; chao.receiveShadow = true; scene.add(tapete, chao);
  const orb = new OrbitControls(camera, cv); orb.enableDamping = true; orb.enablePan = false; orb.enableZoom = false; orb.maxPolarAngle = Math.PI * 0.49;

  const bon = await criarBoneco(arq || 'corpo-humano.glb', progresso), { U, partes } = await vestir(bon.root), v0 = V3();
  for (const p of partes) p.R = mapear(p.m, bon.rp, p.rep);
  scene.add(bon.root);
  let sel = [];
  function pintar(reg = [], apoio = []) {
    for (const { m: malha, n, ac, R } of partes) {
      for (let i = 0; i < n; i++) { let f = 0, m = 0; for (const r of reg) f = Math.max(f, R[r]?.[i] || 0); for (const r of apoio) m = Math.max(m, R[r]?.[i] || 0); ac[i * 2] = f; ac[i * 2 + 1] = m * (1 - f); }
      malha.geometry.attributes.ac.needsUpdate = true;
    }
    // pontos candidatos para as legendas
    sel = reg.slice(0, 2).map(r => { const c = []; for (const { m, n, R } of partes) { const a = R[r] || []; for (let i = 0; i < n; i += 5) if (a[i] > 0.9) c.push([m, i]); } const p = Math.max(1, Math.floor(c.length / 24)); return { r, c: c.filter((_, i) => i % p === 0), lado: 0 }; });
  }
  pintar();

  let novoQ = true, q = null, vista = [0, 0, 1], modo = 0, alvo = null, Q = [], T = 1, cs = [], segue = false, t = 0, last = 0, vivo = false, tempo = null, legenda = null, lim = [0.86, 0.84, -0.84], resp = 0, lento = 0, cada = [], zs = [1], zAnt = 1;
  const cAnt = V3(), cAg = V3(), tmp = V3();
  orb.addEventListener('start', () => { alvo = null; });
  function amostrar(quadros) {
    T = quadros.reduce((s, k) => s + k.d, 0); const N = quadros.length === 1 ? 1 : Math.min(48, Math.max(12, Math.round(T * 8))); Q = [];
    for (let i = 0; i < N; i++) { const pose = N === 1 ? quadros[0].pose : poseEm(quadros, T * i / N); bon.posar(pose); const r = OSSOS.map(o => bon.pos(o).clone()); if (pose.solo || bon.pos('Hips').y < 0.35) for (const [x, z] of [[0, -0.2], [0, 0.2], [0.18, 0], [-0.18, 0]]) r.push(bon.pos('Hips').clone().add(V3(x, 0, z))); Q.push(r); }
    const cen = Q.map(p => new THREE.Box3().setFromPoints(p).getCenter(V3())), s = Math.max(1, N / T * 0.45); // centro do corpo, suavizado no tempo
    cs = cen.map((_, i) => { const c = V3(); let w = 0; for (let j = 0; j < N; j++) { let d = Math.abs(i - j); d = Math.min(d, N - d); const g = Math.exp(-d * d / (2 * s * s)); c.addScaledVector(cen[j], g); w += g; } return c.multiplyScalar(1 / w); });
  }
  const centro = (t, out) => { if (!segue) return out.copy(cs.fixo); const x = (t / T % 1) * cs.length, i = Math.floor(x), k = x - i; return out.copy(cs[i % cs.length]).lerp(cs[(i + 1) % cs.length], k); };
  const perto = t => { const x = (t / T % 1) * zs.length, i = Math.floor(x); return zs[i % zs.length] + (zs[(i + 1) % zs.length] - zs[i % zs.length]) * (x - i); };
  function raio(dir, cent) { // distância mínima para tudo caber
    const d = V3(...dir).normalize(), x = V3(0, 1, 0).cross(d).normalize(), y = d.clone().cross(x), ty = Math.tan(camera.fov * Math.PI / 360), tx = ty * camera.aspect; let R = 0.9; cada = [];
    Q.forEach((ps, i) => { let r = 0.9; for (const p of ps) { tmp.copy(p).sub(cent(i)); const X = Math.abs(tmp.dot(x)) + 0.05, Y = tmp.dot(y), Z = tmp.dot(d); r = Math.max(r, X / (tx * lim[0]) + Z, (Y > 0 ? (Y + 0.05) / (ty * lim[1]) : (0.04 - Y) / (ty * -lim[2])) + Z); } cada.push(r); R = Math.max(R, r); });
    return R;
  }
  function enquadrar(dir, seco) {
    cs.fixo = new THREE.Box3().setFromPoints(Q.flat()).getCenter(V3()); const fixo = raio(dir, () => cs.fixo), anda = raio(dir, i => cs[i]); segue = fixo > anda * 1.14; if (!segue) raio(dir, () => cs.fixo);
    { // corpo recolhido: a câmera chega mais perto, devagar
      const N = cada.length, R = Math.max(...cada), jan = Math.ceil(N / T * 0.9), m = cada.map((_, i) => { let x = 0; for (let j = -jan; j <= jan; j++) x = Math.max(x, cada[(i + j + N * 9) % N]); return Math.max(0.72, x / R); }), sg = Math.max(1, N / T * 0.6);
      zs = m.map((_, i) => { let a = 0, w = 0; for (let j = 0; j < N; j++) { let d = Math.abs(i - j); d = Math.min(d, N - d); const g = Math.exp(-d * d / (2 * sg * sg)); a += m[j] * g; w += g; } return a / w; }); }
    tapete.position.x = cs.fixo.x; tapete.position.z = cs.fixo.z; tapete.scale.setScalar(segue ? 1.5 : 1);
    alvo = { d: V3(...dir).normalize(), r: segue ? anda : fixo }; centro(t, cAg);
    if (seco) { cAnt.copy(cAg); zAnt = perto(t); camera.position.copy(cAg).addScaledVector(alvo.d, alvo.r * zAnt); orb.target.copy(cAg); alvo = null; orb.update(); }
  }
  const dirAtual = () => VISTAS[modo][1] || vista;
  function medida() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (q) enquadrar(dirAtual(), true); }
  if (!foto) new ResizeObserver(medida).observe(cv);
  function legendas() { // ponto de cada região mais perto da câmera
    const w = cv.clientWidth, h = cv.clientHeight; legenda(sel.map((s, k) => { // cada nome fica com o ponto do seu lado da tela
      const d = k || sel.length === 1 ? 1 : -1, b = V3(), onde = c => { c[0].getVertexPosition(c[1], v0); return v0.applyMatrix4(c[0].matrixWorld); }; let nm = -1e9, melhor = null;
      for (const c of s.c) { onde(c); const z = v0.distanceTo(camera.position); tmp.copy(v0).project(camera); const nota = d * tmp.x * camera.aspect * 1.2 - z * 1.6 + (c === s.at ? 0.14 : 0); if (nota > nm) { nm = nota; melhor = c; } }
      if (!melhor) return null; b.copy(onde(melhor)); // o ponto fica preso na pele; ao trocar de lugar, desliza até o novo
      if (s.at && s.at !== melhor) s.des = onde(s.at).clone().add(s.des || V3()).sub(b); s.at = melhor; if (s.des) { s.des.multiplyScalar(0.8); b.add(s.des); }
      tmp.copy(b).project(camera); return { r: s.r, d, x: (tmp.x + 1) / 2 * w, y: (1 - tmp.y) / 2 * h }; }).filter(Boolean), w, h);
  }
  function quadro(ts) {
    if (!cv.isConnected) { vivo = false; return; }
    requestAnimationFrame(quadro); if (!tempo && cv.getBoundingClientRect().bottom < 0) { last = 0; return; } // fora da tela não gasta bateria
    const bruto = last ? (ts - last) / 1000 : 0, dt = Math.min(0.1, bruto); last = ts;
    const novo = tempo?.(dt); if (!q) return;
    lento = lento * 0.95 + (bruto < 0.5 ? bruto : 0) * 0.05; if (lento > 0.034 && dpr > 1) { dpr = Math.max(1, dpr - 0.5); lento = 0.016; renderer.setPixelRatio(dpr); medida(); } // aparelho mais lento: menos pontos, mesma fluidez
    t = novo ?? t + dt; resp += dt; U.uR.value = 0.0055 * (1 + Math.sin(resp * 1.55)); bon.mover(poseEm(q, t), novoQ ? null : dt); novoQ = false;
    centro(t, cAg); tmp.copy(cAg).sub(cAnt); if (tmp.length() < 0.5) { camera.position.add(tmp); orb.target.add(tmp); } cAnt.copy(cAg);
    { const z = perto(t); if (!alvo) camera.position.sub(orb.target).multiplyScalar(z / zAnt).add(orb.target); zAnt = z; }
    if (alvo) { const k = 1 - Math.exp(-dt * 7); tmp.copy(cAg).addScaledVector(alvo.d, alvo.r * zAnt); camera.position.lerp(tmp, k); orb.target.lerp(cAg, k); if (camera.position.distanceTo(tmp) < 0.01) alvo = null; }
    sol.position.copy(cAg).add(LUZ); sol.target.position.copy(cAg); orb.update(); renderer.render(scene, camera); if (legenda) legendas();
  }
  return {
    cv, bon, _t: foto && { bon, scene, camera, renderer },
    // coloca o palco em uma tela; aoPasso(dt) pode devolver o tempo do movimento
    montar(el, aoPasso, leg) { el.append(cv); tempo = aoPasso || null; legenda = leg || null; q = null; modo = 0; medida(); if (!vivo) { vivo = true; last = 0; requestAnimationFrame(quadro); } },
    mostrar(quadros, dir, reg, apoio) { amostrar(quadros); q = quadros; novoQ = true; vista = dir; t = 0; pintar(reg, apoio); enquadrar(dirAtual(), true); },
    acender(dir, reg) { vista = dir; pintar(reg); enquadrar(dir); },
    toque(v) { cv.style.touchAction = v; }, margem(l) { lim = l; },
    noite(on) { tapete.material.opacity = on ? 0.09 : 0.38; chao.material.opacity = on ? 0.42 : 0.26; },
    virar() { modo = (modo + 1) % VISTAS.length; if (q) enquadrar(dirAtual()); return VISTAS[modo][0]; },
    foto(pose, dir, reg, apoio, w, h) { renderer.setPixelRatio(1); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); lim = [0.86, 0.9, -0.82]; amostrar([{ d: 1, pose }]); pintar(reg, apoio); t = 0; enquadrar(dir, true); bon.posar(pose); sol.position.copy(cAg).add(LUZ); sol.target.position.copy(cAg); renderer.render(scene, camera); return cv.toDataURL('image/webp', 0.86); }
  };
}
