import sys; S='C:/Users/Admin/AppData/Local/Temp/claude/s/384913279687/scratchpad'; sys.path.insert(0,S+'/pylib')
from PIL import Image
im=Image.new('RGB',(1500,1150),'#999')
for n,x,y,w,h in (('o0',0,0,740,500),('o1440',760,0,740,500),('o900',0,520,740,500),('o375',760,520,375,620)):
    a=Image.open(S+f'/{n}.png').convert('RGB'); a.thumbnail((w,h)); im.paste(a,(x,y))
im.save(S+'/one.png')
