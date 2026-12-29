import sys, json, io, base64
S = 'C:/Users/Admin/AppData/Local/Temp/claude/s/384913279687/scratchpad'
P = 'C:/Users/Admin/Desktop/AiSkillLab_Website'
sys.path.insert(0, S + '/pylib')
from PIL import Image, ImageDraw

full = Image.open(io.BytesIO(base64.b64decode(json.load(open(S + '/logo_layers.json'))['full'].split(',')[1]))).convert('RGBA')
e = full.crop((0, 0, 43 * 4, 18 * 4))
e = e.crop(e.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox())
print('emblem', e.size)

N = 192
big = Image.new('RGBA', (N * 4, N * 4), (0, 0, 0, 0))
ImageDraw.Draw(big).rounded_rectangle((0, 0, N * 4 - 1, N * 4 - 1), N * .8, fill='white')
tile = big.resize((N, N), Image.LANCZOS)
w = N - 12
h = round(e.height * w / e.width)
tile.alpha_composite(e.resize((w, h), Image.LANCZOS), ((N - w) // 2, (N - h) // 2))
out = P + '/assets/brand/kanan-tab-icon.png'
tile.save(out, optimize=True)
raw = open(out, 'rb').read()
open(S + '/fav.txt', 'w').write('data:image/png;base64,' + base64.b64encode(raw).decode())
print('bytes', len(raw))

o = Image.new('RGB', (900, 300), '#dee1e6')
ImageDraw.Draw(o).rectangle((450, 0, 900, 300), fill='#202124')
for k, x0 in enumerate((0, 450)):
    for i, s in enumerate((16, 32)):
        c = Image.new('RGBA', (s, s), '#35363a' if k else '#ffffff')
        c.alpha_composite(tile.resize((s, s), Image.LANCZOS))
        c = c.convert('RGB')
        o.paste(c.resize((160, 160), Image.NEAREST), (x0 + 20 + i * 200, 20))
        o.paste(c, (x0 + 20 + i * 200, 220))
o.save(S + '/fav.png')
