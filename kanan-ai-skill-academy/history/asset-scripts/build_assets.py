import sys; S,I,P=sys.argv[1:4]; sys.path.insert(0,S+'/pylib')
from PIL import Image,ImageChops
from collections import deque
import base64,json
# ---- logo layers: ink colour + alpha recovered from the supplied opaque PNG
l=Image.open(I+'/4.png').convert('RGB'); W,H=l.size; px=l.load()
ink=min((px[x,y] for x in range(W) for y in range(H)),key=sum); print('ink',ink)
A=[[max(0,min(255,round(max((255-px[x,y][c])/(255-ink[c]) for c in range(3))*255))) for x in range(W)] for y in range(H)]
lab=[[0]*W for _ in range(H)]; comps=[]
for y in range(H):
  for x in range(90):
    if A[y][x]>70 and not lab[y][x]:
      n=len(comps)+1; q=deque([(x,y)]); lab[y][x]=n; pts=[]
      while q:
        a,b=q.popleft(); pts.append((a,b))
        for dx in(-1,0,1):
          for dy in(-1,0,1):
            u,v=a+dx,b+dy
            if 0<=u<90 and 0<=v<H and A[v][u]>70 and not lab[v][u]: lab[v][u]=n; q.append((u,v))
      comps.append(pts)
for i,c in enumerate(comps,1):
  xs=[p[0] for p in c]; ys=[p[1] for p in c]
  if len(c)>8: print(i,len(c),min(xs),max(xs),min(ys),max(ys))
json.dump(dict(A=A,lab=lab,ink=ink),open(S+'/logo.json','w'))
# ---- mascot: flood the studio backdrop from the edges, keep floor shadow as soft alpha
g=Image.open(I+'/3.gif'); fr=[]; box=None
for k in range(g.n_frames):
  g.seek(k); f=g.convert('RGB'); w,h=f.size; p=f.load()
  ok=lambda c: max(c)-min(c)<16 and min(c)>150
  seen=bytearray(w*h); q=deque()
  for x in range(w):
    for y in (0,h-1): q.append((x,y))
  for y in range(h):
    for x in (0,w-1): q.append((x,y))
  out=f.convert('RGBA'); o=out.load()
  while q:
    x,y=q.popleft()
    if not(0<=x<w and 0<=y<h) or seen[y*w+x]: continue
    c=p[x,y]
    if not ok(c): continue
    seen[y*w+x]=1; v=sum(c)/3
    o[x,y]=(20,45,80,int(max(0,(222-v)/222*255)) if y>270 else 0)
    q.extend(((x+1,y),(x-1,y),(x,y+1),(x,y-1)))
  b=out.getchannel('A').point(lambda a:255 if a>40 else 0).getbbox()
  box=b if box is None else (min(box[0],b[0]),min(box[1],b[1]),max(box[2],b[2]),max(box[3],b[3])); fr.append(out)
box=(max(0,box[0]-6),max(0,box[1]-6),min(640,box[2]+6),min(360,box[3]+6)); print('mascot box',box)
fr=[f.crop(box) for f in fr]
fr[0].save(P+'/assets/mascot/kanan-falcon.webp',save_all=True,append_images=fr[1:],duration=60,loop=1,quality=72,alpha_quality=70,method=6,minimize_size=True)
import os; print('webp',os.path.getsize(P+'/assets/mascot/kanan-falcon.webp'))
s=Image.new('RGB',(1200,300),'white')
for i,k in enumerate((0,14,29)): t=fr[k].copy(); t.thumbnail((400,300)); s.paste(t,(i*400,0),t)
s.save(S+'/mascot_check.png')
