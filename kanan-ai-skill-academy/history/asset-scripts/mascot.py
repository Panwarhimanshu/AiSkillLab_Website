import sys,os; S,P=sys.argv[1:3]; sys.path.insert(0,S+'/pylib')
from PIL import Image,ImageFilter
from multiprocessing import Pool
def cut(k):
  g=Image.open(P+'/assets/mascot/kanan-falcon.gif'); g.seek(k); f=g.convert('RGB'); w,h=f.size; d=list(f.getdata()) if not hasattr(f,'get_flattened_data') else list(f.get_flattened_data())
  bg=[max(c)-min(c)<18 and min(c)>140 for c in d]
  seen=bytearray(w*h); st=[i for i in range(w) if bg[i]]+[y*w for y in range(h) if bg[y*w]]+[y*w+w-1 for y in range(h) if bg[y*w+w-1]]
  for i in st: seen[i]=1
  while st:
    i=st.pop()
    for j in (i-1,i+1,i-w,i+w):
      if 0<=j<w*h and bg[j] and not seen[j]: seen[j]=1; st.append(j)
  keep=bytearray(w*h); st=[180*w+320]; keep[st[0]]=1
  while st:
    i=st.pop()
    for j in (i-1,i+1,i-w,i+w):
      if 0<=j<w*h and not seen[j] and not keep[j]: keep[j]=1; st.append(j)
  a=Image.new('L',(w,h)); a.putdata([255 if v else 0 for v in keep]); a=a.filter(ImageFilter.GaussianBlur(.6))
  f=f.convert('RGBA'); f.putalpha(a); return f.tobytes(),a.point(lambda v:255*(v>60)).getbbox()
if __name__=='__main__':
  with Pool(6) as p: r=p.map(cut,range(30))
  bs=[b for _,b in r]; box=(min(b[0] for b in bs)-4,min(b[1] for b in bs)-4,max(b[2] for b in bs)+4,max(b[3] for b in bs)+4); print(box)
  fr=[Image.frombytes('RGBA',(640,360),t).crop(box) for t,_ in r]
  out=P+'/assets/mascot/kanan-falcon.webp'
  fr[0].save(out,save_all=True,append_images=fr[1:],duration=60,loop=1,quality=60,alpha_quality=60,method=4)
  print(fr[0].size,os.path.getsize(out))
  s=Image.new('RGB',(1500,260),'white')
  for i,k in enumerate((0,14,29)): t=fr[k].copy(); t.thumbnail((490,250)); s.paste(t,(i*500,0),t)
  s.save(S+'/mascot_check.png')
