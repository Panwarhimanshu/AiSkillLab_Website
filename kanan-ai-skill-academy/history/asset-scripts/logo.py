import sys,json,io,base64; S,P=sys.argv[1:3]; sys.path.insert(0,S+'/pylib')
from PIL import Image,ImageChops
d=json.load(open(S+'/logo.json')); A,lab,ink=d['A'],d['lab'],tuple(d['ink']); H,W=len(A),len(A[0])
def owner(x,y):
  if lab[y][x]: return lab[y][x]
  for r in (1,2):
    for dy in range(-r,r+1):
      for dx in range(-r,r+1):
        u,v=x+dx,y+dy
        if 0<=u<W and 0<=v<H and lab[v][u]: return lab[v][u]
  return 0
L={k:Image.new('RGBA',(W,H),ink+(0,)) for k in('left','right','body')}
for y in range(H):
  for x in range(W):
    if A[y][x]:
      o=owner(x,y) if x<90 else 0
      L['left' if o==4 else 'right' if o==5 else 'body'].putpixel((x,y),ink+(A[y][x],))
c=Image.new('RGBA',(W,H),'white')
for i in L.values(): c.alpha_composite(i)
diff=ImageChops.difference(c.convert('RGB'),Image.open(P+'/assets/brand/kanan-logo.png').convert('RGB')); print('max channel diff vs original',[e[1] for e in diff.getextrema()])
o={}
for k,i in L.items():
  if k!='body': i=i.crop((0,0,90,H))
  b=io.BytesIO(); i.save(b,'PNG',optimize=True); o[k]='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode(); print(k,i.size,len(o[k]))
json.dump(o,open(S+'/logo_layers.json','w'))
