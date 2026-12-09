"""Aplica la capa de profundidad (escena tallada de fondo + registro de lectura) a los cuadernos.
La escena sale del acto del portal donde aparece el cuaderno (docs/index.html). Idempotente.
Excluye baules de fuentes y el cuaderno especial BTS. Uso: python3 tools/profundidad/apply.py"""
import re,os
ROOT=os.path.join(os.path.dirname(__file__),'..','..','docs')
PAIS={'japon':('jp','j'),'china':('cn','c'),'corea':('kr','k')}
SKIP={'fuentes','bts-hallyu'}
idx=open(os.path.join(ROOT,'index.html'),encoding='utf-8').read()
mapa={}
for blk in re.split(r'(?=<div class="region-block )',idx)[1:]:
    pais=re.match(r'<div class="region-block (\w+)',blk).group(1)
    if pais not in PAIS: continue
    for ai,a in enumerate(re.split(r'(?=<div class="acto[ "])',blk)[1:]):
        for m in re.finditer(r'href="'+pais+r'/([a-z0-9-]+)/index\.html"',a):
            mapa[(pais,m.group(1))]=PAIS[pais][1]+str(ai+1)
n=0;faltan=[]
for pais in PAIS:
    d=os.path.join(ROOT,pais)
    for slug in sorted(os.listdir(d)):
        f=os.path.join(d,slug,'index.html')
        if slug in SKIP or not os.path.isfile(f): continue
        esc=mapa.get((pais,slug))
        if not esc: faltan.append(pais+'/'+slug); continue
        h=open(f,encoding='utf-8').read(); o=h
        if '<!--pf-head-->' not in h:
            h=re.sub(r'<html lang="es"([^>]*?)>',lambda m:'<html lang="es"'+re.sub(r' data-(escena|cuaderno)="[^"]*"','',m.group(1))+f' data-escena="{esc}" data-cuaderno="{pais}/{slug}">',h,count=1)
            a='<!--/id-head-->'
            assert a in h,f
            h=h.replace(a,a+'<!--pf-head--><link rel="stylesheet" href="../../assets/profundidad.css"><!--/pf-head-->',1)
            b='<!--/id-js-->'
            assert b in h,f
            h=h.replace(b,b+'<!--pf-js--><script src="../../assets/tallado.js" defer></script><script src="../../assets/profundidad.js" defer></script><!--/pf-js-->',1)
        if h!=o: open(f,'w',encoding='utf-8').write(h); n+=1
print('cuadernos actualizados:',n,'| sin acto en el portal:',faltan)
