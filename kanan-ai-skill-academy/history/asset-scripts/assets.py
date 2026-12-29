import sys; S,I,T=sys.argv[1:4]; sys.path.insert(0,S+'/pylib')
from PIL import Image
import re,base64,io
g=Image.open(I+'/3.gif'); n=g.n_frames; d=[]
for i in range(n): g.seek(i); d.append(g.info.get('duration'))
print('gif',g.size,n,sum(d),d[:5])
sheet=Image.new('RGB',(320*4,180*3))
for k in range(12):
    g.seek(k*(n-1)//11); sheet.paste(g.convert('RGB').resize((320,180)),((k%4)*320,(k//4)*180))
sheet.save(S+'/gif_sheet.png')
g.seek(0); f=g.convert('RGB'); print([f.getpixel(p) for p in [(2,2),(320,2),(2,350),(637,200),(100,340),(200,180)]])
l=Image.open(I+'/4.png').convert('RGBA'); print('logo alpha',l.getchannel('A').getextrema(), l.getpixel((2,2)), l.getpixel((120,30)))
bg=Image.new('RGBA',l.size,'white'); bg.alpha_composite(l); bg.crop((0,0,90,51)).resize((900,510),Image.LANCZOS).convert('RGB').save(S+'/emblem.png')
t=open(T,encoding='utf-8').read(); m=re.search(r"--poster:url\('data:image/webp;base64,([^']+)'",t)
raw=base64.b64decode(m.group(1)); p=Image.open(io.BytesIO(raw)); print('poster',p.size); p.convert('RGB').save(S+'/poster.png')
