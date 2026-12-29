import sys,io,json,base64; S='C:/Users/Admin/AppData/Local/Temp/claude/s/384913279687/scratchpad'; P='C:/Users/Admin/Desktop/AiSkillLab_Website'; sys.path.insert(0,S+'/pylib')
from PIL import Image,ImageChops
src=Image.open(P+'/assets/brand/kanan-logo.png').convert('RGB').crop((4,8,188,35)); W,H=src.size; K=4
word=[src.getpixel((x,y)) for x in range(45,W) for y in range(H)]; INK=max(set(word)-{(255,255,255)},key=word.count); print('wordmark blue',INK)
L={k:Image.new('RGBA',(W,H),(255,255,255,0)) for k in('left','right','body')}
for y in range(H):
  for x in range(W):
    c=src.getpixel((x,y)); a=255-min(c)
    if a<6: continue
    if x>=45:                             # flat blue wordmark: real ink colour, coverage as alpha
      L['body'].putpixel((x,y),INK+(min(255,round((255-c[0])*255/(255-INK[0]))),)); continue
    ink=tuple(max(0,min(255,round((v-255+a)*255/a))) for v in c)   # exact un-blend from white
    green=x<44 and y<17 and c[1]>c[2]+3 and c[1]>c[0]+6
    L[('left' if x<21 else 'right') if green else 'body'].putpixel((x,y),ink+(a,))
def up(i):
  o=i.resize((W*K,H*K),Image.LANCZOS); px=o.load()
  for y in range(H*K):
    for x in range(45*K,W*K):            # flat wordmark: tighten the edge only
      r,g,b,a=px[x,y]
      if a: t=max(0,min(1,(a/255-.28)/.44)) if x<174*K or y>9*K else a/255; px[x,y]=(r,g,b,round(255*t*t*(3-2*t)) if x<174*K or y>9*K else a)
  return o
U={k:up(v) for k,v in L.items()}
full=Image.new('RGBA',(W*K,H*K),(255,255,255,0))
for k in('body','left','right'): full.alpha_composite(U[k])
chk=Image.new('RGBA',full.size,'white'); chk.alpha_composite(full); d=ImageChops.difference(chk.convert('RGB').resize((W,H),Image.BOX),src)
hist=[sum(p)/3 for p in list(d.get_flattened_data() if hasattr(d,'get_flattened_data') else d.getdata())]; print('mean difference from your file: %.2f / 255'%(sum(hist)/len(hist)))
o={}
for k,i in {**U,'full':full}.items():
  if k in('left','right'): i=i.crop((0,0,46*K,H*K))
  b=io.BytesIO(); i.save(b,'WEBP',lossless=True,method=6); o[k]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(); print(k,i.size,len(o[k]))
json.dump(o,open(S+'/logo_layers.json','w')); chk.convert('RGB').resize((1472,216)).save(S+'/logo_up.png')
