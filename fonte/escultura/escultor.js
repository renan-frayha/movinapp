// esculpe o boneco em peças: volume do corpo + regiões por fibras musculares + juntas
const fs=require('fs'),P=__dirname+'/../';const [,,tipo,origem,saida]=process.argv;
const d=JSON.parse(fs.readFileSync(P+'prop/'+origem)),X=d.X,nomes=d.nomes,idx=Object.fromEntries(nomes.map((n,i)=>[n,i]));
const len=Math.hypot,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k/4},smax=(a,b,k)=>-smin(-a,-b,k);
const dono=d.W.map(w=>w.length?nomes[w[0][0]]:''),dir=dono.map(n=>/^Right(UpLeg|Leg|Foot|Toe)/.test(n));
let YC=9;d.V.forEach((v,i)=>{if(dono[i]=='Hips'&&Math.abs(v[0])<.02&&v[1]>.5)YC=Math.min(YC,v[1])});YC-=.004;console.log('entrepernas',YC.toFixed(3));
// abaixo do entrepernas só existe a coxa esquerda, inteira; acima, o tronco é espelhado

// ---- volume do corpo (metade esquerda) ----
const H=.004,O=[-.06,-.06,-.17],N=[212,416,90],BD=.02;let G=null;
function volume(borra){const [nx,ny,nz]=N,g=new Float32Array(nx*ny*nz).fill(BD),cru=Array.from({length:nx*ny},()=>null),V=d.V;
 for(const t of d.T){const so=dir[t[0]]||dir[t[1]]||dir[t[2]];const a=V[t[0]],b=V[t[1]],c=V[t[2]];if(Math.max(a[0],b[0],c[0])<O[0]-.03||a[1]<-1)continue;
  const lo=[0,1,2].map(k=>Math.max(0,Math.floor((Math.min(a[k],b[k],c[k])-BD-O[k])/H))),hi=[0,1,2].map(k=>Math.min(N[k]-1,Math.ceil((Math.max(a[k],b[k],c[k])+BD-O[k])/H)));
  const e0=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e1=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],A=e0[0]**2+e0[1]**2+e0[2]**2,B=e0[0]*e1[0]+e0[1]*e1[1]+e0[2]*e1[2],C=e1[0]**2+e1[1]**2+e1[2]**2,det=A*C-B*B;if(det<1e-18)continue;
  for(let i=lo[0];i<=hi[0];i++)for(let j=so?Math.max(lo[1],Math.ceil((YC-O[1])/H)):lo[1];j<=hi[1];j++)for(let k=lo[2];k<=hi[2];k++){const px=O[0]+i*H-a[0],py=O[1]+j*H-a[1],pz=O[2]+k*H-a[2],D=px*e0[0]+py*e0[1]+pz*e0[2],E=px*e1[0]+py*e1[1]+pz*e1[2];let u=(C*D-B*E)/det,v=(A*E-B*D)/det;
   if(u<0||v<0||u+v>1){let m=9;const seg=(s,t0,t1)=>{};const c1=cl(D/A,0,1),c2=cl(E/C,0,1);const f=(U,W)=>{const q=len(px-U*e0[0]-W*e1[0],py-U*e0[1]-W*e1[1],pz-U*e0[2]-W*e1[2]);if(q<m){m=q;u=U;v=W}};f(c1,0);f(0,c2);const w=cl((A-B-D+E)/(A-2*B+C),0,1);f(1-w,w)}
   const q=len(px-u*e0[0]-v*e1[0],py-u*e0[1]-v*e1[1],pz-u*e0[2]-v*e1[2]),I=(i*ny+j)*nz+k;if(q<g[I])g[I]=q}
  // cruzamentos em z para saber dentro/fora
  const J=1e-5,x0=Math.max(0,Math.ceil((Math.min(a[0],b[0],c[0])-O[0]-J)/H)),x1=Math.min(nx-1,Math.floor((Math.max(a[0],b[0],c[0])-O[0]-J)/H)),y0=Math.max(0,Math.ceil((Math.min(a[1],b[1],c[1])-O[1]-J)/H)),y1=Math.min(ny-1,Math.floor((Math.max(a[1],b[1],c[1])-O[1]-J)/H)),ar=e0[0]*e1[1]-e0[1]*e1[0];if(Math.abs(ar)<1e-14)continue;
  for(let i=x0;i<=x1;i++)for(let j=so?Math.max(y0,Math.ceil((YC-O[1])/H)):y0;j<=y1;j++){const px=O[0]+i*H+J-a[0],py=O[1]+j*H+J*.7-a[1],u=(px*e1[1]-py*e1[0])/ar,v=(e0[0]*py-e0[1]*px)/ar;if(u<0||v<0||u+v>1)continue;(cru[i*ny+j]??=[]).push([a[2]+u*e0[2]+v*e1[2],ar>0?1:-1])}}
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const l=cru[i*ny+j];if(!l)continue;l.sort((p,q)=>p[0]-q[0]);let w=0,m=0;for(let k=0;k<nz;k++){const z=O[2]+k*H;while(m<l.length&&l[m][0]<z)w-=l[m++][1];if(w>0)g[(i*ny+j)*nz+k]*=-1}}
 let s=g;for(let r=0;r<borra;r++)for(const st of [ny*nz,nz,1]){const o=new Float32Array(s);for(let i=st;i<s.length-st;i++)o[i]=s[i]*.5+(s[i-st]+s[i+st])*.25;s=o}
 G=s}
const corpo=(x,y,z)=>{const a=cl((x-O[0])/H,0,N[0]-1.01),b=cl((y-O[1])/H,0,N[1]-1.01),c=cl((z-O[2])/H,0,N[2]-1.01),i=a|0,j=b|0,k=c|0,u=a-i,v=b-j,w=c-k,q=(i*N[1]+j)*N[2]+k,sx=N[1]*N[2],sy=N[2],L=(p,q,t)=>p+(q-p)*t;return L(L(L(G[q],G[q+1],w),L(G[q+sy],G[q+sy+1],w),v),L(L(G[q+sx],G[q+sx+1],w),L(G[q+sx+sy],G[q+sx+sy+1],w),v),u)};
const pelve=p=>{const c=corpo(p[0],p[1],p[2]);return p[1]>YC+.05||p[0]>.05?c:smax(c,-p[0]-.0012-.09*ss(YC-.004,YC+.05,p[1]),.014)};
// ---- formas ----
const seg=(p,a,b)=>{const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=[p[0]-a[0],p[1]-a[1],p[2]-a[2]],t=cl((q[0]*e[0]+q[1]*e[1]+q[2]*e[2])/((e[0]**2+e[1]**2+e[2]**2)||1),0,1);return[len(q[0]-t*e[0],q[1]-t*e[1],q[2]-t*e[2]),t]};
const cone=(a,ra,b,rb,bar=0)=>p=>{const[s,t]=seg(p,a,b);return s-(ra+(rb-ra)*t+bar*Math.sin(Math.PI*Math.pow(t,.7)))};
const bola=(c,r)=>p=>len(p[0]-c[0],p[1]-c[1],p[2]-c[2])-r;
const elip=(c,r)=>p=>{const a=(p[0]-c[0])/r[0],b=(p[1]-c[1])/r[1],e=(p[2]-c[2])/r[2],k0=len(a,b,e),k1=len(a/r[0],b/r[1],e/r[2]);return k1<1e-9?-r[0]:k0*(k0-1)/k1};
const une=(k,...f)=>p=>f.reduce((m,g)=>smin(m,g(p),k),9),corta=(f,g,k=.006)=>p=>smax(f(p),-g(p),k),dentro=(f,g,k=.006)=>p=>smax(f(p),g(p),k);
// ---- músculos: [nome, região, osso rígido, fibras] ----
const M=[
['peitoral','peito','Spine2',[[[.15,1.405,.06],[.035,1.44,.075]],[[.15,1.395,.06],[.035,1.335,.115]]]],
['abd1','abd','Spine1',[[[.034,1.255,.12],[.045,1.255,.115]]]],['abd2','abd','Spine1',[[[.034,1.188,.125],[.045,1.188,.12]]]],['abd3','abd','Spine',[[[.034,1.12,.135],[.045,1.12,.13]]]],['abd4','abd','Hips',[[[.036,1.115,.135],[.025,1.03,.14]]]],
['obliquo','abd','Spine1',[[[.115,1.23,.055],[.125,1.10,.065]],[[.15,1.3,.03],[.125,1.23,.02]]]],
['dorsal','cost','Spine2',[[[.165,1.36,-.06],[.085,1.2,-.07]]]],
['trapezio','pesc','Spine2',[[[.03,1.53,-.06],[.12,1.5,-.045]]]],['trapmeio','cost','Spine2',[[[.025,1.47,-.11],[.025,1.31,-.11]]]],['escapula','cost','Spine2',[[[.09,1.44,-.115],[.15,1.41,-.09]]]],
['lombar','lomb','Spine',[[[.035,1.235,-.095],[.04,1.08,-.06]]]],
['gluteo','glut','Hips',[[[.05,1.02,-.07],[.1,.91,-.06]],[[.13,1.04,-.02],[.145,.98,-.01]]]],
['flexor','flex','Hips',[[[.12,1.06,.1],[.075,.95,.125]]]],
['delt1','omb','LeftArm',[[[.195,1.445,.045],[.285,1.45,.02]]]],['delt2','omb','LeftArm',[[[.185,1.495,-.012],[.29,1.485,-.015]]]],['delt3','omb','LeftArm',[[[.195,1.455,-.08],[.285,1.45,-.065]]]],
['biceps','brac','LeftArm',[[[.31,1.44,.03],[.45,1.44,.035]]]],['triceps','brac','LeftArm',[[[.31,1.45,-.07],[.45,1.45,-.045]]]],
['extensor','pun','LeftForeArm',[[[.49,1.485,-.005],[.72,1.465,-.017]]]],['flexorp','pun','LeftForeArm',[[[.49,1.41,-.005],[.72,1.43,-.017]]]],
['reto','coxaf','LeftUpLeg',[[[.095,.86,.128],[.1,.64,.09]]]],['vastol','coxaf','LeftUpLeg',[[[.158,.87,.05],[.152,.62,.035]]]],['vastom','coxaf','LeftUpLeg',[[[.055,.73,.1],[.055,.585,.06]]]],
['pelve','','Hips',[[[0,.90,.085],[0,.866,.03]],[[0,.866,.03],[0,.872,-.03]]]],
['adutor','adut','LeftUpLeg',[[[.025,.89,.05],[.03,.70,.01]]]],['isql','coxat','LeftUpLeg',[[[.125,.84,-.05],[.135,.57,-.05]]]],['isqm','coxat','LeftUpLeg',[[[.07,.83,-.05],[.065,.57,-.05]]]],
['gemm','pant','LeftLeg',[[[.07,.47,-.07],[.07,.33,-.06]]]],['geml','pant','LeftLeg',[[[.13,.47,-.075],[.13,.35,-.06]]]],['soleo','pant','LeftLeg',[[[.1,.27,-.06],[.1,.12,-.05]]]],['tibial','canela','LeftLeg',[[[.1,.48,.035],[.105,.12,.01]]]],
];
const GRUPO={abd1:'a1',abd2:'a1',abd3:'a2',abd4:'a2',trapmeio:'ca',escapula:'ca',dorsal:'ca',delt1:'d',delt2:'d',delt3:'d',reto:'q',vastol:'q',vastom:'q',isql:'i',isqm:'i',gemm:'g',geml:'g',soleo:'g'};
const df=(p,f)=>{let m=9;for(const[a,b]of f)m=Math.min(m,seg(p,a,b)[0]);return m};
const margem=(g,junto)=>p=>{let a=9,b=9;for(const m of M){const meu=g===(junto&&GRUPO[m[0]]||m[0]);const q=df(p,m[3]);if(meu)a=Math.min(a,q);else b=Math.min(b,q);{const pr=[-p[0],p[1],p[2]],r=meu&&g=='pelve'?9:df(pr,m[3]);if(!(junto==='meio'&&meu))b=Math.min(b,r+.12*(1-ss(YC-.012,YC+.02,p[1])))}}return(b-a)/2}; // >0 dentro
// ---- malha (redes de superfície) ----
function malhar(f,lo,hi,h=H){const n=[0,1,2].map(k=>Math.ceil((hi[k]-lo[k])/h)+1),[a,b,c]=n,g=new Float32Array(a*b*c),id=(i,j,k)=>(i*b+j)*c+k;for(let i=0;i<a;i++)for(let j=0;j<b;j++)for(let k=0;k<c;k++)g[id(i,j,k)]=f([lo[0]+i*h,lo[1]+j*h,lo[2]+k*h]);
 const vi=new Int32Array(a*b*c).fill(-1),v=[],T=[];const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 for(let i=0;i<a-1;i++)for(let j=0;j<b-1;j++)for(let k=0;k<c-1;k++){const q=[];let s=0;for(let m=0;m<8;m++){q[m]=g[id(i+(m>>2),j+(m>>1&1),k+(m&1))];if(q[m]<0)s++}if(!s||s==8)continue;let x=0,y=0,z=0,w=0;for(const[u,r]of E)if((q[u]<0)!=(q[r]<0)){const t=q[u]/(q[u]-q[r]);x+=(u>>2)+((r>>2)-(u>>2))*t;y+=(u>>1&1)+((r>>1&1)-(u>>1&1))*t;z+=(u&1)+((r&1)-(u&1))*t;w++}vi[id(i,j,k)]=v.length;v.push([lo[0]+(i+x/w)*h,lo[1]+(j+y/w)*h,lo[2]+(k+z/w)*h])}
 const quad=(p,q,r,s,fl)=>{if(p<0||q<0||r<0||s<0)return;fl?T.push(p,q,r,p,r,s):T.push(p,r,q,p,s,r)};
 for(let i=1;i<a-1;i++)for(let j=1;j<b-1;j++)for(let k=1;k<c-1;k++){const o=g[id(i,j,k)]<0;if(o!=(g[id(i+1,j,k)]<0))quad(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],o);if(o!=(g[id(i,j+1,k)]<0))quad(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],o);if(o!=(g[id(i,j,k+1)]<0))quad(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],o)}
 const e=.0015,nr=v.map(p=>{const q=[0,1,2].map(k=>{const r=p.slice(),s=p.slice();r[k]+=e;s[k]-=e;return f(r)-f(s)}),l=len(...q)||1;return q.map(x=>x/l)});
 // aproxima da superfície exata
 for(let i=0;i<v.length;i++){const s=cl(f(v[i]),-h*.6,h*.6);for(let k=0;k<3;k++)v[i][k]-=nr[i][k]*s*.8}
 return{v,n:nr,t:T}}
// pesos: rígido, corrente de ossos ou os do corpo
const cel=new Map(),ck=(x,y,z)=>x*73856093^y*19349663^z*83492791;
const preparar=()=>{const us=new Set(d.T.flat());for(const i of us){const v=d.V[i];if(v[1]<-1||v[0]<-.05)continue;const k=ck(...v.map(q=>Math.floor(q/.02)));if(!cel.has(k))cel.set(k,[]);cel.get(k).push(i)}};
const trocaB=nomes.map(n=>idx[n.replace(/^(Left|Right)/,l=>l=='Left'?'Right':'Left')]);
// no meio do corpo os dois lados têm o mesmo peso, para as metades nunca se separarem
const doCorpo=p=>{const neg=p[0]<0&&p[1]>YC,a=pesoL(neg?[-p[0],p[1],p[2]]:p),o={},t=Object.values(a).reduce((x,y)=>x+y,0)||1,k=(1-ss(.0,.06,Math.abs(p[0])))*ss(YC-.03,YC+.012,p[1])*(1-ss(1.04,1.12,p[1]));for(const b in a){const e=neg?trocaB[b]:+b,L=/Leg/.test(nomes[e]),w=a[b]/t,h=L?w*k*.5:0,m=L?w*k*.25:0;o[e]=(o[e]||0)+w-h-m;if(L)o[trocaB[e]]=(o[trocaB[e]]||0)+m;o[idx.Hips]=(o[idx.Hips]||0)+h}return o};
// placas da coxa: seguem o osso da coxa, com transição só no topo
const pesoCoxa=p=>{const a=pesoL(p),t=Object.values(a).reduce((x,y)=>x+y,0)||1,o={},k=1-ss(.90,1.0,p[1]);for(const b in a){const w=a[b]/t,h=/Hips|Spine|Right/.test(nomes[b])?k:0;o[b]=(o[b]||0)+w*(1-h);o[idx.LeftUpLeg]=(o[idx.LeftUpLeg]||0)+w*h}return o};
const pesoL=p=>{const c=p.map(q=>Math.floor(q/.02)),l=[];for(let R=1;R<4&&l.length<4;R++){l.length=0;for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++)for(let k=-R;k<=R;k++)for(const q of cel.get(ck(c[0]+i,c[1]+j,c[2]+k))||[]){const v=d.V[q];if(dir[q])continue;l.push([len(v[0]-p[0],v[1]-p[1],v[2]-p[2]),q])}}l.sort((a,b)=>a[0]-b[0]);const o={};for(const[s,q]of l.slice(0,8))for(const[b,w]of d.W[q])o[b]=(o[b]||0)+w/(s+.004);return o};
const corrente=l=>p=>{const o={};for(const[b,a,c]of l){const s=seg(p,a,c)[0];o[idx[b]]=(o[idx[b]]||0)+Math.exp(-s/.0035)+1e-9}return o};
const J=n=>X['Left'+n].p,pecas=[];const REG=['','pesc','peito','omb','brac','pun','cost','lomb','abd','flex','glut','adut','coxaf','coxat','pant','pes','canela'];
// tipo de peça: 0 casca, 1 junta/fundo, 2 rosto
let nPeca=0;const PT=process.env.PT?process.env.PT.split('/').map(Number):null;const poe=(nome,f,lo,hi,o)=>{if(PT&&nPeca++%PT[1]!=PT[0])return;const m=malhar(f,lo,hi,o.h);if(o.fora){const t=[];for(let i=0;i<m.t.length;i+=3)if([0,1,2].some(k=>o.fora(m.v[m.t[i+k]])>-(.0125)))t.push(m.t[i],m.t[i+1],m.t[i+2]);m.t=t}if(!m.t.length)return console.log('vazia',nome);pecas.push({nome,...m,reg:REG.indexOf(o.reg||''),tipo:o.tipo||0,pesos:o.osso?()=>({[idx[o.osso]]:1}):o.pesos||doCorpo,ocl:o.ocl||(()=>1),meio:o.meio,alvo:o.alvo||.25,err:o.err})};
const cx=(c,r)=>[c.map((q,i)=>q-(r[i]??r)),c.map((q,i)=>q+(r[i]??r))];
const caixa=(c,h,r)=>p=>{const q=[0,1,2].map(k=>Math.abs(p[k]-c[k])-h[k]+r);return len(...q.map(x=>Math.max(x,0)))+Math.min(Math.max(...q),0)-r};
function mao(){const f=[],l=[],h=J('Hand');for(const n of ['Index','Middle','Ring','Pinky','Thumb']){const p=[1,2,3,4].map(j=>J('Hand'+n+j)),r=n=='Thumb'?.0112:n=='Pinky'?.0078:.0091;f.push(p.slice(0,3).map((a,j)=>cone(a,r*(1.05-.07*j),p[j+1],r*(.98-.08*j))));for(let j=0;j<3;j++)l.push(['LeftHand'+n+(j+1),p[j],p[j+1]]);l.push(['LeftHand',[h[0],h[1],n=='Thumb'?0:p[0][2]*.8],n=='Thumb'?[p[0][0]-.008,p[0][1],p[0][2]-.004]:[p[0][0]-.01,p[0][1],p[0][2]]])}
 const largo=p=>{const t=ss(.75,.80,p[0]);return[p[0],p[1],-.0195+(p[2]+.0195)/(.7+.3*t)]},cx1=caixa([.796,1.4465,-.0195],[.051,.0135,.0445],.0125),th=J('HandThumb1'),dedos=f.map(d=>une(.004,...d));
 const palma=une(.014,p=>cx1(largo(p))*.8,cone([.768,1.4425,-.004],.0135,th,.0125),elip([.775,1.440,-.048],[.026,.0115,.014]));
 poe('mao',p=>{let m=9;for(const d of dedos)m=smin(m,d(p),.0025);return smin(palma(p),m,.008)},[h[0]-.02,1.39,-.09],[1.0,1.49,.075],{h:.0025,pesos:corrente(l),reg:'pun',alvo:.22})}
function pe(){const s=une(.03,cone([.098,.062,-.024],.033,[.098,.024,-.045],.036),cone([.098,.05,-.01],.032,[.1,.016,.085],.034),cone([.098,.014,-.03],.032,[.088,.01,.08],.03),cone([.112,.01,.0],.026,[.118,.008,.08],.026),cone([.09,.01,.085],.03,[.092,.006,.142],.024),cone([.118,.006,.08],.025,[.116,.003,.122],.02));
 poe('pe',p=>smax(s(p),-.014-p[1],.012),[.03,-.04,-.11],[.17,.12,.19],{pesos:corrente([['LeftFoot',[.1,.05,-.04],[.1,.02,.075]],['LeftToeBase',[.1,.0,.097],[.1,0,.17]]]),reg:'pes',alvo:.3})}
function cabeca(baixo){const c=une(.05,elip([0,1.712,-.004],[.077,.092,.097]),elip([0,1.655,.028],[.054,.07,.068])),ex=[[-.1,1.55,-.13],[.1,1.83,.13]],linha=p=>{const w=ss(1.76,1.6,p[1]);return p[2]-(.045-.0*w)-1.6*Math.pow(Math.abs(p[0])/.08,2.4)*.03-.9*Math.max(0,p[1]-1.74)};
 poe('cabeca',p=>smax(c(p),linha(p)+.0016,.005),...ex,{osso:'Head',meio:1,alvo:.3});poe('rosto',p=>smax(c(p)+.0025,-linha(p)+.0016,.005),...ex,{osso:'Head',tipo:2,meio:1,alvo:.3})}

if(tipo=='junta'){for(let i=0;i<4;i++)pecas.push(...JSON.parse(fs.readFileSync(P+'prop/parte'+i+'.json')))}else if(tipo=='A'){ // manequim: volumes simples e bolas nas juntas
 cabeca();mao(1.05);pe();const g=.004,q=J('UpLeg'),jl=J('Leg'),a=J('Arm'),ca=J('ForeArm'),h=J('Hand');
 const bO=bola([a[0]+.004,a[1],a[2]],.05),bQ=bola([q[0],q[1]-.01,q[2]+.012],.074),fol=(b)=>p=>b(p)-g;
 const tor=une(.05,elip([0,1.4,-.012],[.166,.12,.108]),elip([0,1.305,.0],[.138,.08,.105]),cone([.10,1.462,-.022],.05,[-.10,1.462,-.022],.05),elip([.07,1.39,.04],[.085,.065,.058]),elip([-.07,1.39,.04],[.085,.065,.058]));
 poe('torax',corta(corta(tor,fol(bO)),p=>elip([0,1.2,.012],[.122,.112,.096])(p)-g),[-.24,1.22,-.15],[.24,1.55,.13],{osso:'Spine2',meio:2,alvo:.2});
 poe('barriga',elip([0,1.2,.012],[.122,.112,.096]),[-.16,1.07,-.11],[.16,1.34,.14],{osso:'Spine1',meio:1,alvo:.2});
 const bac=une(.04,elip([0,1.04,.014],[.158,.08,.108]),elip([0,1.09,.012],[.14,.06,.104]),elip([.055,.985,-.022],[.085,.07,.078]),elip([-.055,.985,-.022],[.085,.07,.078]),elip([0,.95,.02],[.045,.07,.06]));
 poe('bacia',corta(corta(bac,fol(bQ)),p=>elip([0,1.2,.012],[.122,.112,.096])(p)-g),[-.2,.85,-.13],[.2,1.16,.14],{osso:'Hips',meio:2,alvo:.2});
 poe('pescoco',cone([0,1.5,-.035],.05,[0,1.64,-.02],.043),[-.08,1.44,-.11],[.08,1.7,.05],{osso:'Neck',meio:1,alvo:.2});
 poe('jq',bQ,...cx([q[0],q[1]-.01,q[2]+.012],.085),{osso:'LeftUpLeg',tipo:1,alvo:.15});poe('jo',bO,...cx(a,.065),{osso:'LeftArm',tipo:1,alvo:.15});
 const bJ=bola([jl[0],jl[1],jl[2]+.012],.05),bC=bola(ca,.0365),bP=bola([h[0]-.002,h[1],h[2]],.024),bT=bola([.098,.086,-.022],.036);
 poe('coxa',corta(dentro(cone([.1,.93,.02],.083,[.098,.56,.016],.053,.004),p=>p[1]-.925+.35*(p[0]-.1)),fol(bJ)),[-.02,.48,-.12],[.22,1.0,.14],{osso:'LeftUpLeg',alvo:.2});
 poe('joelho',bJ,...cx([jl[0],jl[1],jl[2]+.012],.06),{osso:'LeftLeg',tipo:1,alvo:.15});
 poe('canela',corta(corta(une(.03,cone([.098,.49,.004],.05,[.098,.13,-.018],.033),elip([.098,.39,-.028],[.05,.1,.046])),fol(bJ)),fol(bT)),[.02,.07,-.12],[.18,.56,.09],{osso:'LeftLeg',alvo:.2});
 poe('tornozelo',bT,...cx([.098,.086,-.022],.045),{osso:'LeftLeg',tipo:1,alvo:.2});
 poe('braco',corta(corta(cone([.245,1.448,-.017],.05,[.44,1.448,-.017],.037,.003),fol(bO)),fol(bC)),[.17,1.37,-.1],[.52,1.53,.07],{osso:'LeftArm',alvo:.2});
 poe('cotovelo',bC,...cx(ca,.046),{osso:'LeftForeArm',tipo:1,alvo:.2});
 poe('antebraco',corta(corta(cone([.495,1.448,-.017],.039,[.735,1.448,-.017],.025,.004),fol(bC)),fol(bP)),[.44,1.38,-.08],[.79,1.51,.05],{osso:'LeftForeArm',alvo:.2});
 poe('punho',bP,...cx(h,.034),{osso:'LeftHand',tipo:1,alvo:.3});
}else{
 const B=tipo=='B';volume(B?7:3);preparar();
 cabeca();mao(B?1.1:1);pe();
 const juntas=B?[[J('ForeArm'),.0405,'LeftForeArm',.4],[[.1,.529,-.008],.0585,'LeftLeg',.3],[[.747,1.448,-.017],.028,'LeftHand',.3],[[.1,.095,-.026],.0415,'LeftLeg',.3]]:[];
 const lim=p=>smax(smax(p[1]-1.558,.088-p[1],.02),p[0]-.742,.004),falta=.009;
 const clar=B?[[[.465,1.448,-.017,0],.034],[[.1,.529,-.008,1],.044],[[.747,1.448,-.017,0],.02],[[.1,.095,-.028,1],.03]]:[];
 // fundo escuro contínuo, por baixo das placas
 poe('fundo',p=>smax(pelve(p)+falta-.0095*(1-ss(.02,.06,Math.abs(p[0])))*ss(.72,.78,p[1])*(1-ss(YC+.03,YC+.075,p[1])),smax(lim(p),.104-p[1],.004),.004),[-.05,.07,-.16],[.77,1.63,.16],{tipo:1,h:.004,alvo:.3,meio:3});
 for(const[c,r,o,al]of juntas)poe('junta',B?p=>{const e=o=='LeftLeg'||o=='LeftHand'?0:1;return smax(bola(c,r)(p),0-9,.004)}:0,...cx(c,r+.012),{osso:o,tipo:1,alvo:al,reg:''});
 poe('pescoco',cone([0,1.52,-.034],.05,[0,1.65,-.018],.047),[-.09,1.44,-.12],[.09,1.72,.06],{osso:'Neck',meio:1,reg:'pesc',alvo:.1});const feitos=new Set();for(const m of M){if(m[0]=='pelve')continue;const g=B&&GRUPO[m[0]]||m[0];if(feitos.has(g))continue;feitos.add(g);const mg=margem(g,B),ms=M.filter(k=>(B&&GRUPO[k[0]]||k[0])==g),pts=ms.flatMap(k=>k[3].flat()),cent=g=='pelve';
  const lo=[0,1,2].map(k=>Math.min(...pts.map(p=>p[k]))-.12),hi=[0,1,2].map(k=>Math.max(...pts.map(p=>p[k]))+.12);if(cent)lo[0]=-.14;else lo[0]=Math.max(lo[0],-.05);
  const gap=B?.0022:.0011,alt=B?.0035:.0085;
  const f=p=>{const c=cent?corpo(Math.abs(p[0]),p[1],p[2]):pelve(p);if(c>.016)return c;const k0=mg(p);let k=k0;if(Math.abs(k0)<.02&&c<.006&&c>-.02){const e=.002,g=len(mg([p[0]+e,p[1],p[2]])-k0,mg([p[0],p[1]+e,p[2]])-k0,mg([p[0],p[1],p[2]+e])-k0)/e;k=k0/cl(g,.2,1)}let s=smax(c-alt*ss(0,B?.012:.03,k)+(B?0:.003),gap-k,B?.007:.006);s=smax(s,-(c+falta+.005),.002);if(cent)s=smax(s,Math.abs(p[0])-.034-.5*Math.max(0,p[1]-.9),.01);if(/adut|coxa/.test(m[1]))s=smax(s,.034-Math.hypot(p[0],(p[1]-YC-.014)*.9),.008);s=smax(s,lim(p),.005);for(const[o,r]of clar)s=smax(s,r-Math.abs(p[o[3]]-o[o[3]])-(o[4]||0)*(p[2]-o[2]),.006);return s};
  poe(g,f,lo,hi,{h:.003,fora:cent?p=>corpo(Math.abs(p[0]),p[1],p[2]):pelve,reg:m[1],meio:cent?1:0,ocl:p=>ss(0,B?.006:.011,mg(p)-gap),alvo:B?.22:.3})}
}
// ---- simplifica, espelha e grava ----
if(PT){fs.writeFileSync(P+'prop/parte'+PT[0]+'.json',JSON.stringify(pecas.map(p=>({nome:p.nome,v:p.v,n:p.n,t:p.t,reg:p.reg,tipo:p.tipo,meio:p.meio,alvo:p.alvo,w:p.v.map(p.pesos),oc:p.v.map(p.ocl)}))));process.exit()}
(async()=>{const{MeshoptSimplifier:S}=await import(P+'npm/node_modules/meshoptimizer/meshopt_simplifier.js');await S.ready;
 const POS=[],NOR=[],JI=[],WE=[],INF=[],IND=[];const troca=nomes.map(n=>idx[n.replace(/^(Left|Right)/,(l)=>l=='Left'?'Right':'Left')]);
 for(const p of pecas){const pos=new Float32Array(p.v.flat()),nor=new Float32Array(p.n.flat());let[ix]=S.simplifyWithAttributes(new Uint32Array(p.t),pos,3,nor,3,[.12,.12,.12],null,Math.floor(p.t.length/3*p.alvo*(tipo=='A'?1:.5))*3,p.err||.05);
  const mapa=new Map(),us=[];for(const i of ix)if(!mapa.has(i)){mapa.set(i,us.length);us.push(i)}
  const W=us.map(i=>{const l=Object.entries(p.w[i]).sort((a,b)=>b[1]-a[1]).slice(0,4),t=l.reduce((a,x)=>a+x[1],0)||1;return l.map(([b,w])=>[+b,w/t])}),oc=us.map(i=>p.oc[i]);
  for(const lado of p.meio==1||p.meio==2?[1]:[1,-1]){const b0=POS.length/3;us.forEach((i,k)=>{const v=p.v[i],n=p.n[i];POS.push(v[0]*lado,v[1],v[2]);NOR.push(n[0]*lado,n[1],n[2]);const l=W[k],j=[0,0,0,0],w=[0,0,0,0];let r=255;l.forEach(([b,x],q)=>{j[q]=lado>0?b:troca[b];r-=w[q]=Math.round(x*255)});w[0]+=r;JI.push(...j);WE.push(...w);INF.push(p.reg,p.nome=='fundo'?(Math.hypot(v[0]/.115,(v[1]-.85)/.1)<1?4:3):p.tipo,Math.round(oc[k]*255),p.meio==1||p.meio==2?(v[0]>0?1:0):lado>0?1:0)});
   for(let i=0;i<ix.length;i+=3)lado>0?IND.push(b0+mapa.get(ix[i]),b0+mapa.get(ix[i+1]),b0+mapa.get(ix[i+2])):IND.push(b0+mapa.get(ix[i]),b0+mapa.get(ix[i+2]),b0+mapa.get(ix[i+1]))}
  if(process.env.V)console.log(p.nome,p.t.length/3,'->',ix.length/3)}
 const n=POS.length/3,K=2/32767,bv=[],ac=[],pz=[];let off=0;const pv=(a,alvo,st)=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength),pad=(4-b.length%4)%4;bv.push({buffer:0,byteOffset:off,byteLength:b.length,...(alvo&&{target:alvo}),...(st&&{byteStride:st})});pz.push(b,Buffer.alloc(pad));off+=b.length+pad;return bv.length-1},A=o=>ac.push(o)-1;
 const qp=new Int16Array(n*4),qn=new Int8Array(n*4),mn=[9e9,9e9,9e9],mx=[-9e9,-9e9,-9e9];for(let i=0;i<n;i++)for(let k=0;k<3;k++){const q=qp[i*4+k]=Math.round(POS[i*3+k]/K);mn[k]=Math.min(mn[k],q);mx[k]=Math.max(mx[k],q);qn[i*4+k]=Math.round(cl(NOR[i*3+k],-1,1)*127)}
 const prim={attributes:{POSITION:A({bufferView:pv(qp,34962,8),componentType:5122,count:n,type:'VEC3',min:mn,max:mx}),NORMAL:A({bufferView:pv(qn,34962,4),componentType:5120,normalized:true,count:n,type:'VEC3'}),JOINTS_0:A({bufferView:pv(new Uint8Array(JI),34962,4),componentType:5121,count:n,type:'VEC4'}),WEIGHTS_0:A({bufferView:pv(new Uint8Array(WE),34962,4),componentType:5121,normalized:true,count:n,type:'VEC4'}),_INFO:A({bufferView:pv(new Uint8Array(INF),34962,4),componentType:5121,count:n,type:'VEC4'})},indices:A({bufferView:pv(n<65536?new Uint16Array(IND):new Uint32Array(IND),34963),componentType:n<65536?5123:5125,count:IND.length,type:'SCALAR'}),material:0};
 const ibm=new Float32Array(nomes.length*16);nomes.forEach((b,i)=>ibm.set([K,0,0,0,0,K,0,0,0,0,K,0,...X[b].p.map(q=>-q),1],i*16));const iba=A({bufferView:pv(ibm),componentType:5126,count:nomes.length,type:'MAT4'});
 const nodes=nomes.map(b=>({name:'mixamorig:'+b,translation:X[b].pai?X[b].p.map((q,i)=>q-X[X[b].pai].p[i]):X[b].p,children:nomes.filter(c=>X[c].pai==b).map(c=>idx[c])}));nodes.forEach(o=>{if(!o.children.length)delete o.children});const nb=nodes.length;nodes.push({name:'Boneco',mesh:0,skin:0});
 const js={extensionsUsed:['KHR_mesh_quantization'],extensionsRequired:['KHR_mesh_quantization'],asset:{version:'2.0'},scene:0,scenes:[{nodes:[...nomes.filter(b=>!X[b].pai).map(b=>idx[b]),nb]}],nodes,meshes:[{name:'Boneco',primitives:[prim]}],materials:[{name:'M'}],skins:[{joints:nomes.map((_,i)=>i),inverseBindMatrices:iba}],bufferViews:bv,buffers:[{byteLength:off}],accessors:ac};
 let j=Buffer.from(JSON.stringify(js));j=Buffer.concat([j,Buffer.alloc((4-j.length%4)%4,32)]);const h=Buffer.alloc(20);h.writeUInt32LE(0x46546c67,0);h.writeUInt32LE(2,4);h.writeUInt32LE(28+j.length+off,8);h.writeUInt32LE(j.length,12);h.writeUInt32LE(0x4e4f534a,16);const h2=Buffer.alloc(8);h2.writeUInt32LE(off,0);h2.writeUInt32LE(0x004e4942,4);fs.writeFileSync(P+'app/'+saida,Buffer.concat([h,j,h2,...pz]));
 console.log(saida,'pontos',n,'triângulos',IND.length/3,'KB',Math.round((28+j.length+off)/1024))})();
