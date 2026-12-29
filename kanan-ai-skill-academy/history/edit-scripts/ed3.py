S='C:/Users/Admin/AppData/Local/Temp/claude/s/384913279687/scratchpad'
def ed(n,*prs):
    p=S+'/'+n; t=open(p,encoding='utf-8').read()
    for a,b in prs: assert t.count(a)==1,(n,t.count(a),a[:70]); t=t.replace(a,b)
    open(p,'w',encoding='utf-8',newline='\n').write(t)
ed('parts/hero.css',(';animation:caret 1s steps(1) infinite}\n@keyframes caret{50%{opacity:0}}','}\n.hero-desc .caret.off{opacity:0}'))
ed('parts/hero.html',('<i class="caret">','<i class="caret" id="heroCaret">'))
ed('parts/player.js',("  const pct = Math.min(100, Math.floor(","  document.getElementById('heroCaret').classList.toggle('off', player.clock % 1000 > 500);\n  const pct = Math.min(100, Math.floor("))
