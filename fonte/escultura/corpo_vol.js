const fs=require('fs'),z=require('zlib'),D=__dirname+'/../corpo_livre/anny/anny/data/mpfb2/',[,,sexo='male',musc='0.45',saida='corpo_novo.glb']=process.argv,X=JSON.parse(fs.readFileSync(__dirname+'/../corpo_livre/juntas.json'));
let V=[],F=[],FT=[],VT=[],g='';for(const l of fs.readFileSync(D+'3dobjs/base.obj','utf8').split('\n')){const t=l.trim().split(/\s+/);if(t[0]=='v')V.push([+t[1],+t[2],+t[3]]);else if(t[0]=='vt')VT.push([+t[1],+t[2]]);else if(t[0]=='g')g=t[1];else if(t[0]=='f'&&g=='body'){F.push(t.slice(1).map(x=>parseInt(x)-1));FT.push(t.slice(1).map(x=>VT[x.split('/')[1]-1]))}}
const alvo=(f,w)=>{for(const l of z.gunzipSync(fs.readFileSync(D+'targets/'+(f.includes('/')?'':'macrodetails/')+f+'.target.gz')).toString().split('\n')){const t=l.trim().split(/\s+/);if(t.length==4&&!l.startsWith('#')){const v=V[+t[0]];for(let k=0;k<3;k++)v[k]+=w*t[k+1]}}};
for(const e of ['caucasian','african','asian'])alvo(`${e}-${sexo}-young`,1/3);alvo(`universal-${sexo}-young-averagemuscle-averageweight`,1-musc);alvo(`universal-${sexo}-young-maxmuscle-averageweight`,+musc);
if(sexo=='male')alvo('torso/torso-muscle-pectoral-decr',.9);
const R=JSON.parse(fs.readFileSync(D+'rigs/standard/rig.mixamo.json')).bones,W=JSON.parse(fs.readFileSync(D+'rigs/standard/weights.mixamo.json')).weights,lim=n=>n.replace('mixamorig:','');
const GV=JSON.parse(fs.readFileSync(D+'mesh_metadata/basemesh_vertex_groups.json')),ponta=x=>{const l=x.strategy=='CUBE'?GV[x.cube_name].flatMap(([a,b])=>Array.from({length:b-a+1},(_,i)=>a+i)):x.vertex_indices;return l.reduce((a,i)=>a.map((q,k)=>q+V[i][k]/l.length),[0,0,0])};
const M={};for(const n in R)M[lim(n)]={h:ponta(R[n].head),t:ponta(R[n].tail)};
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),nor=a=>{const l=len(a)||1;return a.map(x=>x/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const FILHO={Hips:'Spine',Spine:'Spine1',Spine1:'Spine2',Spine2:'Neck',Neck:'Head',Head:'HeadTop_End'};for(const l of ['Left','Right']){Object.assign(FILHO,{[l+'Shoulder']:l+'Arm',[l+'Arm']:l+'ForeArm',[l+'ForeArm']:l+'Hand',[l+'Hand']:l+'HandMiddle1',[l+'UpLeg']:l+'Leg',[l+'Leg']:l+'Foot',[l+'Foot']:l+'ToeBase',[l+'ToeBase']:l+'Toe_End'});for(const f of ['Thumb','Index','Middle','Ring','Pinky'])for(let j=1;j<4;j++)FILHO[l+'Hand'+f+j]=l+'Hand'+f+(j+1)}
const legM=len(sub(M.LeftUpLeg.h,M.LeftLeg.h))+len(sub(M.LeftLeg.h,M.LeftFoot.h)),legX=len(sub(X.LeftUpLeg.p,X.LeftLeg.p))+len(sub(X.LeftLeg.p,X.LeftFoot.p)),G=legX/legM;console.log('escala',G.toFixed(4));
if(process.env.V)for(const n of ['Hips','Spine','Spine1','Spine2','Neck','Head','LeftShoulder','LeftArm','LeftForeArm','LeftUpLeg','LeftLeg','LeftFoot'])console.log(n,'alvo',X[n].p.map(x=>x.toFixed(3)).join(),'corpo',M[n].h.map((x,i)=>((x-M.Hips.h[i])*G+X.Hips.p[i]).toFixed(3)).join());
// tronco com proporção natural: todas as partes usam a mesma transformação
const H0=M.Hips.h,HX=X.Hips.p.slice(),sy=G*.94,sz=.045/.43,TT=p=>{const v=sub(p,H0);return[v[0]*G*.95,HX[1]+v[1]*sy,HX[2]+v[2]*G-Math.max(-.1,v[1]*G)*sz]};
for(const n of ['Spine','Spine1','Spine2','Neck','Head'])X[n].p=TT(M[n].h).map((q,i)=>i?q:0);
for(const l of ['Left','Right']){X[l+'Shoulder'].p=TT(M[l+'Shoulder'].h);const d=sub(TT(M[l+'Arm'].h),X[l+'Arm'].p);for(const n in X)if(n.startsWith(l)&&/Arm|Hand/.test(n))X[n].p=X[n].p.map((q,i)=>q+d[i]);const e=l=='Left'?.016:-.016;for(const n in X)if(n.startsWith(l)&&/Leg|Foot|Toe/.test(n))X[n].p[0]+=e}
X.HeadTop_End.p=[0,X.Head.p[1]+.2,X.Head.p[2]+.01];for(const e of ['LeftEye','RightEye'])if(X[e])X[e].p=[X[e].p[0],X.Head.p[1]+.09,X.Head.p[2]+.08];
const nomes=Object.keys(X),idx=Object.fromEntries(nomes.map((n,i)=>[n,i])),T={};
for(const n in M){if(!X[n])continue;const f=FILHO[n],a=M[n].h,fim=M[f]?M[f].h:M[n].t,d=sub(fim,a),u=nor(d),e=X[f]?sub(X[f].p,X[n].p):d.map(x=>x*G),w=nor(e);let s=len(e)/len(d);if(n=='Head')s=G; if(/ToeBase/.test(n))s=G;
const ax=cr(u,w),c=dot(u,w),k=1/(1+c);const rot=v=>{const x=cr(ax,v),y=cr(ax,x);return v.map((q,i)=>q+x[i]+y[i]*k)};const usa=['Head','LeftFoot','RightFoot','LeftToeBase','RightToeBase'].includes(n)?v=>v:rot;
const eixo=/^(Hips|Spine|Neck)/.test(n)?1:/Shoulder/.test(n)?0:-1;
if(eixo>=0)T[n]=TT;else if(0){const f1=sub(M[f].h,a),e1=sub(X[f].p,X[n].p),r=e1[eixo]/f1[eixo];T[n]=p=>{const v=sub(p,a),k=v[eixo]/f1[eixo];return v.map((q,i)=>X[n].p[i]+(i==eixo?q*r:q*G+(eixo==1?k*(e1[i]-f1[i]*G):k*(e1[i]-f1[i]*G)*.5)))}}
else if(/Foot|ToeBase/.test(n)){const l=n.replace(/Foot|ToeBase/,''),A=M[l+'Foot'].h,B=X[l+'Foot'].p,rz=(X[l+'ToeBase'].p[2]-B[2])/(M[l+'ToeBase'].h[2]-A[2]),chao=V.slice(0,13380).reduce((m,v)=>Math.min(m,v[1]),9),ry=(B[1]+.012)/(A[1]-chao);T[n]=p=>[B[0]+(p[0]-A[0])*G,B[1]+(p[1]-A[1])*ry,B[2]+(p[2]-A[2])*rz]}
else if(n=='Head')T[n]=p=>sub(p,a).map((q,i)=>q*G*1.01+X[n].p[i]);
else T[n]=p=>{const v=sub(p,a),al=dot(v,u),r=v.map((q,i)=>q*G+u[i]*al*(s-G));return usa(r).map((q,i)=>q+X[n].p[i])}}
// pesos por vértice
const P=V.map(()=>({}));for(const n in W)for(const [i,w] of W[n])if(w>0&&T[lim(n)])P[i][lim(n)]=(P[i][lim(n)]||0)+w;
for(const f of F)if(f.some(i=>!Object.keys(P[i]).length))for(const i of f)if(!Object.keys(P[i]).length)P[i]={Head:1};
for(const p of P){let t=0;for(const n in p)t+=p[n];if(t)for(const n in p)p[n]/=t}
{const viz=V.map(()=>new Set());for(const f of F)f.forEach((a,k)=>{const b=f[(k+1)%f.length];viz[a].add(b);viz[b].add(a)});const fixo=/Head$|Hand|Toe|Foot/;
const mole=P.map(p=>{let m=0;for(const n in p)if(!fixo.test(n))m+=p[n];return m});const y=v=>(v[1]-M.LeftFoot.h[1])*G;
for(let r=0;r<+(process.env.VOLTAS||14);r++){const N=P.map((p,i)=>{if(mole[i]<(P[i].Head>.02?.05:.98)||!viz[i].size)return p;const o={},k=viz[i].size;for(const n in p)o[n]=p[n]*.4;for(const j of viz[i])for(const n in P[j])o[n]=(o[n]||0)+P[j][n]*.6/k;return o});for(let i=0;i<P.length;i++)P[i]=N[i]}}
// peças presas à cabeça: olhos, sobrancelhas, cílios e cabelo
const PC=JSON.parse(fs.readFileSync(__dirname+'/../corpo_livre/pecas.json')),peca=(n,so,ren=1)=>{const c=PC[n],e=['x_scale','y_scale','z_scale'].map((k,i)=>Math.abs(V[c[k][0]][i]-V[c[k][1]][i])/c[k][2]);
return{v:c.verts.map(l=>[0,1,2].map(k=>V[l[0]][k]*l[3]+V[l[1]][k]*l[4]+V[l[2]][k]*l[5]+l[6+k]*e[k]*ren)),p:c.verts.map(l=>{if(so)return{Head:1};const o={};[0,1,2].forEach(j=>{for(const b in P[l[j]])o[b]=(o[b]||0)+P[l[j]][b]*Math.max(0,l[3+j])});return o}),f:c.f,t:c.fu.map(q=>q.map(i=>c.uv[i]))}};
const EXTRA={olhos:peca('olhos',1),sobr:peca('sobr',1),cilio:peca('cilio',1),cabelo:peca(process.env.CAB||'cab2',0,.78)};
// uma volta de Catmull-Clark
{const ed=new Map(),mix=(l)=>{const o={};for(const [p,w] of l)for(const n in p)o[n]=(o[n]||0)+p[n]*w;return o},med=l=>l.reduce((a,v)=>a.map((q,k)=>q+v[k]/l.length),[0,0,0]),usoF=new Map(),usoE=new Map(),nv=V.length,V0=V.map(v=>v.slice());
const fp=F.map(f=>{const q=med(f.map(i=>V0[i]));V.push(q);P.push(mix(f.map(i=>[P[i],1/f.length])));return V.length-1});
F.forEach((f,j)=>f.forEach((a,k)=>{const b=f[(k+1)%f.length],c=a<b?a+'_'+b:b+'_'+a;if(!ed.has(c))ed.set(c,{a,b,f:[]});ed.get(c).f.push(j);if(!usoF.has(a))usoF.set(a,[]);usoF.get(a).push(j)}));
for(const e of ed.values()){const m=med([V0[e.a],V0[e.b]]);e.m=m;V.push(e.f.length==2?med([V0[e.a],V0[e.b],V[fp[e.f[0]]],V[fp[e.f[1]]]]):m);P.push(mix([[P[e.a],.5],[P[e.b],.5]]));e.i=V.length-1;for(const q of [e.a,e.b]){if(!usoE.has(q))usoE.set(q,[]);usoE.get(q).push(e)}}
for(const [i,fs_] of usoF){const es=usoE.get(i),n=es.length,bor=es.filter(e=>e.f.length<2);if(bor.length){const m=med(bor.map(e=>e.m));V[i]=V0[i].map((q,k)=>q*.5+m[k]*.5);continue}const q=med(fs_.map(j=>V[fp[j]])),r=med(es.map(e=>e.m));V[i]=V0[i].map((s,k)=>(q[k]+2*r[k]+(n-3)*s)/n)}
const N=[],NT=[],mu=(...l)=>[0,1].map(k=>l.reduce((a,q)=>a+q[k]/l.length,0));F.forEach((f,j)=>f.forEach((a,k)=>{const t=FT[j],L=f.length;NT.push([t[k],mu(t[k],t[(k+1)%L]),mu(...t),mu(t[(k+L-1)%L],t[k])]);const E=(x,y)=>ed.get(x<y?x+'_'+y:y+'_'+x).i,b=f[(k+1)%f.length],p=f[(k+f.length-1)%f.length];N.push([a,E(a,b),fp[j],E(p,a)])}));F=N;FT=NT}
// ---------- malhas finais: corpo (só o que aparece), roupa, cabelo, pelos do rosto, olhos ----------
const rest=(v,p)=>{const o=[0,0,0];let s=0;for(const n in p){const q=T[n](v);s+=p[n];for(let k=0;k<3;k++)o[k]+=q[k]*p[n]}return o.map(x=>x/s)};
const RP=V.map((v,i)=>Object.keys(P[i]).length?rest(v,P[i]):[0,-9,0]);
const normais=(v,tr)=>{const N=v.map(()=>[0,0,0]);for(const t of tr){const m=cr(sub(v[t[1]],v[t[0]]),sub(v[t[2]],v[t[0]]));for(const i of t)for(let c=0;c<3;c++)N[i][c]+=m[c]}return N.map(nor)};
const TR=[],TT_=[];F.forEach((q,j)=>{const t=FT[j];TR.push([q[0],q[1],q[2]],[q[0],q[2],q[3]]);TT_.push([t[0],t[1],t[2]],[t[0],t[2],t[3]])});
const NV=normais(V,TR);
const ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)},mist=(a,b,k)=>a+(b-a)*k;

const os=nomes;const pw=P.map(p=>Object.entries(p).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([n,w])=>[idx[n],+w.toFixed(4)]));
fs.writeFileSync(__dirname+'/../prop/'+saida,JSON.stringify({nomes:os,X,V:RP.map(v=>v.map(q=>+q.toFixed(5))),T:TR,W:pw}));
