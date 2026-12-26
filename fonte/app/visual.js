// Aparência do boneco: placas, juntas, rosto liso e músculos que acendem. O corpo tem um tom claro e um escuro.
import * as THREE from 'three';
const C = k => new THREE.Color(k), REG = ['', 'pesc', 'peito', 'omb', 'brac', 'pun', 'cost', 'lomb', 'abd', 'flex', 'glut', 'adut', 'coxaf', 'coxat', 'pant', 'pes', 'canela'];
export const TONS = { claro: ['#f1ece2', '#1f4a50', '#d5d4cc'], escuro: ['#2f5b62', '#10292f', '#1c3f47'], escuroNoite: ['#4f868d', '#142f36', '#2d5960'] };
export async function vestir(root) {
  let m; root.updateMatrixWorld(true); root.traverse(o => { if (o.isSkinnedMesh) m = o; });
  const U = { uB: { value: C('#fff') }, uJ: { value: C('#fff') }, uV: { value: C('#fff') }, uF: { value: C('#ff4a28') }, uM: { value: C('#ffb930') } };
  const tom = n => { const t = TONS[n]; U.uB.value.set(t[0]); U.uJ.value.set(t[1]); U.uV.value.set(t[2]); };
  tom('claro');
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0, side: THREE.DoubleSide });
  mat.onBeforeCompile = h => {
    for (const k in U) h.uniforms[k] = U[k];
    h.vertexShader = 'attribute vec4 _info;attribute vec2 ac;varying vec4 vI;varying vec2 vA;\n' + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvI=_info;vA=ac;')
      // o fundo escuro fica sempre atrás das placas, mesmo quando a dobra aproxima as duas camadas
      .replace('#include <project_vertex>', '#include <project_vertex>\nif(_info.y>2.5){vec4 q=projectionMatrix*vec4(mvPosition.xy,mvPosition.z-.022,1.);gl_Position.z=q.z/q.w*gl_Position.w;}');
    h.fragmentShader = 'varying vec4 vI;varying vec2 vA;uniform vec3 uB,uJ,uV,uF,uM;\n' + h.fragmentShader.replace('#include <color_fragment>', `
      { float z=step(2.5,vI.y)*(1.-step(3.5,vI.y)),k4=step(3.5,vI.y),j=step(.5,vI.y)*(1.-step(1.5,vI.y))+z,r=step(1.5,vI.y)-z-k4,oc=vI.z/255.;
        vec3 t=mix(uB,uJ,j); t=mix(t,uV,r);
        float a=smoothstep(.42,.58,vA.x)*(1.-j),b=smoothstep(.42,.58,vA.y)*(1.-j); t=mix(t,uM,b); t=mix(t,uF,a);
        diffuseColor.rgb=t*mix(.62,1.,oc); }`)
      .replace('#include <opaque_fragment>', '{ float fr=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.); outgoingLight+=diffuseColor.rgb*fr*.28; }\n#include <opaque_fragment>');
  };
  m.material = mat; m.frustumCulled = false; m.castShadow = m.receiveShadow = true;
  const g = m.geometry, n = g.attributes.position.count, rep = new Float32Array(n * 3), ac = new Float32Array(n * 2), v = new THREE.Vector3(), info = g.attributes._info;
  for (let i = 0; i < n; i++) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld).toArray(rep, i * 3); }
  g.setAttribute('ac', new THREE.BufferAttribute(ac, 2));
  const p = { m, n, rep, ac };
  p.R = {}; for (let i = 0; i < n; i++) { const r = REG[info.getX(i)]; if (r) (p.R[r] ??= new Float32Array(n))[i] = 1; }
  return { tom, partes: [p] };
}
