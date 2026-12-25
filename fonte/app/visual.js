// Aparência do boneco: pele, roupa, cabelo, olhos e os músculos que acendem.
import * as THREE from 'three';
const COR = k => new THREE.Color(k), N = '\n';
const tex = (f, cor = true) => new Promise(ok => new THREE.TextureLoader().load('t/' + f, t => { t.flipY = false; if (cor) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; ok(t); }, undefined, () => ok(null)));

// atributos por ponto: rep = posição de repouso, ac = quanto está aceso (principal, apoio)
export async function vestir(root) {
  const U = { uT: { value: COR('#2b8580') }, uS: { value: COR('#17404a') }, uF: { value: COR('#ff4f2e') }, uM: { value: COR('#ffc04a') }, uR: { value: 0 } };
  const [tp, tc, tl, to] = await Promise.all(['pele.webp', globalThis.CAB || 'cabelo.webp', 'pelos.webp', 'olhos.webp'].map(f => tex(f))), M = {}, v = new THREE.Vector3();
  root.updateMatrixWorld(true); root.traverse(o => { if (o.isSkinnedMesh) M[o.name] = o; });
  const VERT = `#include <skinning_vertex>
    vR=rep;vA=ac;float peito=smoothstep(1.06,1.3,rep.y)*(1.-smoothstep(1.4,1.5,rep.y))*(1.-smoothstep(.15,.2,abs(rep.x)));transformed+=normalize(objectNormal)*uR*peito;`;
  // borda do corpo levemente iluminada: separa braço de tronco e dá maciez à pele
  // dobras e trama do tecido, sem imagem: relevo calculado na posição de repouso
  const PANO = `#include <normal_fragment_maps>
    { float hz=dobra(vR); vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition); vec3 r1=cross(dy,normal),r2=cross(normal,dx); float det=dot(dx,r1); vec3 g=sign(det)*(dFdx(hz)*r1+dFdy(hz)*r2); normal=normalize(abs(det)*normal+g*faceDirection); }`;
  const RUIDO = `float hs(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
    float rd(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float dobra(vec3 p){vec3 q=p+.03*rd(p*9.);float solto=1.-smoothstep(1.2,1.38,p.y)*.75;return (.0052*rd(vec3(q.x*20.+q.y*9.,q.y*11.,q.z*20.))+.0026*rd(vec3(q.x*44.,q.y*24.+q.x*18.,q.z*44.)))*solto;}
  `;
  const BORDA = (c, f) => `{ float fr=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.); outgoingLight+=${c}*fr*${f}; }
    #include <opaque_fragment>`;
  const ACESO = `diffuseColor.rgb=mix(diffuseColor.rgb,uM,smoothstep(.25,.62,vA.y)*FORCA*.94);diffuseColor.rgb=mix(diffuseColor.rgb,uF,smoothstep(.25,.62,vA.x)*FORCA);`;
  const liga = (mat, frag, borda) => { mat.onBeforeCompile = h => {
    Object.assign(h.uniforms, U);
    h.vertexShader = 'attribute vec3 rep;attribute vec2 ac;uniform float uR;varying vec3 vR;varying vec2 vA;' + N + h.vertexShader.replace('#include <skinning_vertex>', VERT);
    h.fragmentShader = 'varying vec3 vR;varying vec2 vA;uniform vec3 uT,uS,uF,uM;' + N + (mat.pano ? RUIDO : '') + h.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>' + N + frag).replace('#include <opaque_fragment>', borda).replace('#include <normal_fragment_maps>', mat.pano ? PANO : '#include <normal_fragment_maps>');
  }; return mat; };
  M.Corpo.material = liga(new THREE.MeshStandardMaterial({ map: tp, color: tp ? 0xffffff : 0xdcae8e, roughness: 0.56 }), ACESO.replaceAll('FORCA', '.86'), BORDA('vec3(1.,.55,.4)', '.11'));
  M.Roupa.material = liga(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, envMapIntensity: 0.75, side: THREE.DoubleSide }), `
    { float d=vMapUv.x*.3,s=step(.5,vMapUv.y),px=fwidth(d)+1e-5; vec3 t=mix(uT,uS,s);
      float barra=1.-smoothstep(.0135-px,.0135+px,d); t=mix(t,mix(uT*.62,uS*1.5,s),barra*.75);
      float fio=1.-smoothstep(.0006,.0006+px*1.4,abs(d-.0155)); t=mix(t,t*.62,fio*.7);
      float faixa=s*(1.-smoothstep(.007-px,.007+px,abs(abs(vR.z+.012)-.0))); t=mix(t,uT*1.15,faixa*step(.128,abs(vR.x)));
      if(!gl_FrontFacing&&d>.01)t*=.45; diffuseColor.rgb=t; }
    ` + ACESO.replaceAll('FORCA', '.95'), BORDA('diffuseColor.rgb', '.22'));
  M.Roupa.material.pano = true; M.Roupa.material.defines = { ...M.Roupa.material.defines, USE_MAP: '', MAP_UV: 'uv' }; // usa as coordenadas de costura, sem imagem
  M.Cabelo.material = new THREE.MeshStandardMaterial({ map: tc, color: 0xb9a08e, roughness: 0.78, envMapIntensity: 0.55, side: THREE.DoubleSide, transparent: true, alphaTest: 0.12 });
  M.Cabelo.material.onBeforeCompile = h => { h.fragmentShader = h.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>' + N + 'diffuseColor.a=smoothstep(.08,.45,diffuseColor.a);'); };
  M.Pelos.material = new THREE.MeshStandardMaterial({ map: tl, color: 0x9a8070, roughness: 0.8, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  M.Olhos.material = new THREE.MeshStandardMaterial({ map: to, color: 0xf2ece6, roughness: 0.12 });
  for (const k in M) { M[k].frustumCulled = false; M[k].receiveShadow = true; M[k].castShadow = k !== 'Pelos' && k !== 'Olhos'; }
  const partes = [M.Corpo, M.Roupa].map(m => {
    const n = m.geometry.attributes.position.count, rep = new Float32Array(n * 3), ac = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld).toArray(rep, i * 3); }
    m.geometry.setAttribute('rep', new THREE.BufferAttribute(rep, 3)); m.geometry.setAttribute('ac', new THREE.BufferAttribute(ac, 2));
    return { m, n, rep, ac };
  });
  return { U, partes, M };
}
