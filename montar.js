// Gera na raiz os arquivos que vão ao ar, a partir de fonte/. Uso: npm install && npm run montar
const fs=require('fs'),path=require('path'),crypto=require('crypto'),R=path.join(__dirname,'fonte'),N=path.join(__dirname,'node_modules')+'/',sharp=require(N+'sharp'),es=require(N+'esbuild'),S=__dirname+'/';
(async()=>{for(const f of ['som','m','me','fontes','icones',...fs.readdirSync(S).filter(f=>/^parte-.*\.js$/.test(f))])fs.rmSync(S+f,{recursive:true,force:true});for(const d of ['som','m','me','fontes','icones'])fs.mkdirSync(S+d,{recursive:true});
await es.build({entryPoints:[R+'/app/app.js',R+'/pwa/instalar.js'],bundle:true,splitting:true,format:'esm',minify:true,target:'es2022',outdir:S,entryNames:'[name]',chunkNames:'parte-[hash]',alias:{'three/addons':N+'three/examples/jsm','three':N+'three/build/three.module.js'},legalComments:'none'});
for(const d of ['som','m','me'])for(const f of fs.readdirSync(R+'/app/'+d))fs.copyFileSync(R+'/app/'+d+'/'+f,S+d+'/'+f);
fs.copyFileSync(R+'/app/boneco.glb',S+'boneco.glb');for(const f of ['figtree','gabarito'])fs.copyFileSync(N+`@fontsource-variable/${f}/files/${f}-latin-wght-normal.woff2`,S+`fontes/${f}.woff2`);
fs.writeFileSync(S+'estilo.css',(await es.transform(fs.readFileSync(R+'/pwa/instalar.css','utf8')+fs.readFileSync(R+'/app/estilo.css','utf8'),{loader:'css',minify:true})).code);
const m=`<path d='M13 48V37a8.5 8.5 0 0 1 17 0v11M30 37a10.5 10.5 0 0 1 21 0v11' fill='none' stroke='#d8f0ea' stroke-width='7' stroke-linecap='round'/><circle cx='21.5' cy='17' r='5.5' fill='#ff6a4a'/>`;
const ic=(rx,k)=>Buffer.from(`<svg xmlns='http://www.w3.org/2000/svg' width='512' height='512' viewBox='0 0 64 64'><rect width='64' height='64' rx='${rx}' fill='#12383b'/><g transform='translate(32 32) scale(${k}) translate(-32 -31.5)'>${m}</g></svg>`);
await sharp(ic(15,1)).resize(192).png().toFile(S+'icones/192.png');await sharp(ic(15,1)).png().toFile(S+'icones/512.png');await sharp(ic(0,.74)).png().toFile(S+'icones/mascara.png');await sharp(ic(0,.92)).resize(180).flatten({background:'#12383b'}).png().toFile(S+'icones/apple.png');
fs.writeFileSync(S+'icones/icone.svg',ic(18,1));
const fotos=['treinar','ficha','guiado'].filter(f=>fs.existsSync(R+`/pwa/tela-${f}.webp`));for(const f of fotos)fs.copyFileSync(R+`/pwa/tela-${f}.webp`,S+`icones/tela-${f}.webp`);
const rot={treinar:'Sequência do momento do dia',ficha:'Corpo em 3D com os músculos trabalhados',guiado:'Treino guiado com contagem'};
fs.writeFileSync(S+'app.webmanifest',JSON.stringify({id:'./',name:'MovinApp',short_name:'MovinApp',description:'Movimentos em 3D com os músculos acesos, fichas para estudar e sequências guiadas.',lang:'pt-BR',dir:'ltr',start_url:'./',scope:'./',display:'standalone',background_color:'#eaf2f0',theme_color:'#eaf2f0',categories:['health','fitness','sports'],
icons:[{src:'icones/192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'icones/512.png',sizes:'512x512',type:'image/png',purpose:'any'},{src:'icones/mascara.png',sizes:'512x512',type:'image/png',purpose:'maskable'}],
screenshots:fotos.map(f=>({src:`icones/tela-${f}.webp`,sizes:'780x1688',type:'image/webp',form_factor:'narrow',label:rot[f]})),
shortcuts:[{name:'Movimentos',url:'./#movimentos',icons:[{src:'icones/192.png',sizes:'192x192'}]},{name:'Mapa do corpo',url:'./#corpo',icons:[{src:'icones/192.png',sizes:'192x192'}]}]},null,1));
fs.writeFileSync(S+'index.html',`<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>MovinApp</title>
<meta name="description" content="Movimentos em 3D com os músculos acesos, fichas para estudar e sequências guiadas.">
<meta name="theme-color" content="#eaf2f0">
<meta name="versao" content="${new Date().toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}">
<link rel="manifest" href="app.webmanifest">
<link rel="icon" href="icones/icone.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="icones/apple.png">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="MovinApp"><meta name="apple-mobile-web-app-status-bar-style" content="default">
<link rel="preload" href="fontes/gabarito.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="fontes/figtree.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="estilo.css">
</head>
<body>
<nav id="nav" aria-label="Áreas"></nav>
<main id="tela"></main>
<script type="module" src="app.js"></script>
<script type="module" src="instalar.js"></script>
</body>
</html>
`);
fs.writeFileSync(S+'LICENCAS.txt',`Boneco: escultura própria sobre as proporções de um corpo MakeHuman / MPFB2, CC0 1.0 (domínio público).
Trilha sonora: composição própria. Instrumentos gravados: VCSL (Versilian Studios), Virtuosity Drums, Karoryfer Samples (Big Rusty Drums, Growlybass, Shinyguitar), todos CC0 1.0.
three.js: licença MIT, Copyright 2010-2024 three.js authors. https://github.com/mrdoob/three.js/blob/master/LICENSE
Fontes Figtree e Gabarito: SIL Open Font License 1.1. https://openfontlicense.org
`);fs.writeFileSync(S+'.nojekyll','');
const L=[];(function v(d){for(const f of fs.readdirSync(S+d).sort()){const p=d+f;if(!d&&!/^(m|me|fontes|icones|parte-.*\.js|app\.js|instalar\.js|estilo\.css|app\.webmanifest|boneco\.glb)$/.test(f))continue;if(fs.statSync(S+p).isDirectory())v(p+'/');else if(!/^(LICENCAS|\.nojekyll|sw\.js|index\.html)|tela-/.test(p))L.push(p)}})('');
const h=crypto.createHash('sha256');for(const f of ['index.html',...L])h.update(fs.readFileSync(S+f));const V=h.digest('hex').slice(0,10);
fs.writeFileSync(S+'sw.js',fs.readFileSync(R+'/pwa/sw.js','utf8').replace('__V__',V).replace('__A__',JSON.stringify(Object.fromEntries([['./','index.html'],...L.map(f=>[f,f])].map(([u,f])=>[u,crypto.createHash('sha256').update(fs.readFileSync(S+f)).digest('hex').slice(0,16)])))));
let t=0;for(const f of L)t+=fs.statSync(S+f).size;console.log('versão',V,'arquivos',L.length,(t/1e6).toFixed(2)+' MB',fs.readdirSync(S).filter(f=>f.endsWith('.js')).map(f=>f+' '+(fs.statSync(S+f).size/1024|0)+'K').join(', '))})()
