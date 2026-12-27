import json,hashlib,glob,os
o={}
for f in sorted(glob.glob('sai/*.json')): i=os.path.basename(f)[:-5]; o[i]={**json.load(open(f)),'v':hashlib.sha256(open(f'sai/{i}.ogg','rb').read()).hexdigest()[:10]}
open('../app/mapa-som.js','w').write('// Gerado: onde cada parte começa e quanto dura, em segundos, dentro do arquivo de cada faixa.\nexport default '+json.dumps(o,separators=(',',':'))+';\n')
