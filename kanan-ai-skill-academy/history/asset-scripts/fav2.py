exec(open('C:/Users/Admin/AppData/Local/Temp/claude/s/384913279687/scratchpad/fav.py').read())
links=[]; prev=Image.new('RGB',(900,240),'#dee1e6'); ImageDraw.Draw(prev).rectangle((450,0,900,240),fill='#202124')
for i,s in enumerate((16,32)):
    t=big.resize((s,s),Image.LANCZOS); m=e.resize((s,round(e.height*s/e.width)),Image.LANCZOS)
    g={16:.5,32:.7}[s]; m.putalpha(m.getchannel('A').point(lambda v:round(255*(v/255)**g) if v>28 else 0))
    t.alpha_composite(m,(0,(s-m.height)//2)); b=io.BytesIO(); t.save(b,'PNG',optimize=True)
    links.append(f'<link rel="icon" type="image/png" sizes="{s}x{s}" href="data:image/png;base64,{base64.b64encode(b.getvalue()).decode()}">')
    for k,x0 in enumerate((0,450)):
        c=Image.new('RGBA',(s,s),'#35363a' if k else '#ffffff'); c.alpha_composite(t); c=c.convert('RGB'); prev.paste(c.resize((160,160),Image.NEAREST),(x0+20+i*200,10)); prev.paste(c,(x0+20+i*200,190))
links.append(f'<link rel="icon" type="image/png" sizes="192x192" href="{open(S+"/fav.txt").read()}">')
open(S+'/fav_links.html','w').write('\n'.join(links)); prev.save(S+'/fav.png')
