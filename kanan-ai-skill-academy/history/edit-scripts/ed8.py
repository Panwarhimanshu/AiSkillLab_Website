S = 'C:/Users/Admin/AppData/Local/Temp/claude/s/384913279687/scratchpad'


def rd(n):
    return open(S + '/' + n, encoding='utf-8').read()


def wr(n, t):
    open(S + '/' + n, 'w', encoding='utf-8', newline='\n').write(t)


def ed(n, *prs):
    t = rd(n)
    for a, b in prs:
        assert t.count(a) == 1, (n, t.count(a), a[:70])
        t = t.replace(a, b)
    wr(n, t)


# ---- titles: no line at rest, a spaced underline while the pointer is on the title
t = rd('parts/hl.css')
i = t.index('/* ===== TITLE HIGHLIGHT')
j = t.index('/* ===== TALK TO EXPERT')
wr('parts/hl.css', t[:i] + '''/* ===== TITLE HIGHLIGHT: shown only while the pointer is on the title ===== */
.hl{text-decoration-line:underline;text-decoration-color:transparent;text-decoration-thickness:3px;text-underline-offset:.32em;transition:text-decoration-color .25s ease}
.hl:hover{text-decoration-color:var(--hl)}

''' + t[j:])
t = rd('parts/router.js')
i = t.index('const titleObserver')
j = t.index('function highlightTitles()')
t = t[:i] + t[j:]
assert t.count('    titleObserver.observe(el.firstElementChild);\n') == 1
wr('parts/router.js', t.replace('    titleObserver.observe(el.firstElementChild);\n', ''))

# ---- navbar: logo | search in the exact centre | menu and buttons
t = rd('parts/header.html')
i = t.index('    <nav class="nav-links"')
j = t.index('    <div class="nav-search"')
k = t.index('    <div class="head-right">')
m = t.index('  </div>\n</header>')
nav, search, tail = t[i:j], t[j:k], t[k:m]
wr('parts/header.html', t[:i] + search + '    <div class="head-end">\n' + nav + tail + '    </div>\n' + t[m:])

t = rd('parts/header.css')
i = t.index('.header-inner{')
j = t.index('\n', i)
t = t[:i] + '.header-inner{display:grid;--side:650px;max-width:none;padding:0 24px;grid-template-columns:minmax(var(--side),1fr) minmax(0,560px) minmax(var(--side),1fr);grid-template-areas:"logo search end";grid-template-rows:72px;align-items:center;column-gap:16px}' + t[j:]
wr('parts/header.css', t)
ed('parts/header.css',
   ('.head-left{grid-area:logo}\n', '.head-left{grid-area:logo;justify-self:start}\n.head-end{grid-area:end;display:flex;align-items:center;justify-content:flex-end;gap:10px;min-width:0}\n'),
   ('.head-right{grid-area:actions;justify-content:flex-end}', '.head-right{justify-content:flex-end}'),
   ('.nav-links{grid-area:nav;display:flex;', '.nav-links{display:flex;'),
   ('.nav-search{grid-area:search;position:relative}', '.nav-search{grid-area:search;position:relative;width:100%}'))

t = rd('parts/resp.css')
i = t.index('  .mega-menu{position:static')
j = t.index('@media(max-width:760px){')
mega = t[i:t.rindex('}', i, j)]
wr('parts/resp.css', '''@media(max-width:1719px){
  .header-inner{--side:552px;padding:0 16px;column-gap:12px}
  .nav-link{padding:8px 6px;font-size:.813rem}
  .head-end,.head-right{gap:6px}
  .btn-talk{padding:9px 11px;font-size:.813rem}
  .btn-signin{padding:7px 10px;font-size:.813rem}
  .nav-search .search-input{padding:0 34px;background-position:11px center;font-size:.875rem}
}
@media(max-width:1359px){
  .header-inner{--side:265px}
  .mobile-toggle{display:flex}
  .nav-links{position:fixed;top:72px;left:0;right:0;bottom:0;background:var(--white);flex-direction:column;justify-content:flex-start;align-items:stretch;padding:24px 24px 32px;visibility:hidden;opacity:0;transition:opacity .2s ease,visibility .2s;z-index:998;overflow-y:auto}
  .nav-links.open{visibility:visible;opacity:1}
  .nav-link{padding:14px 12px;font-size:1rem;width:100%}
''' + mega + '''}
@media(max-width:899px){
  .header-inner{--side:196px}
  .head-right{display:none}
  .nav-links{padding-top:88px}
  .menu-open .head-right{display:flex;position:fixed;top:72px;left:0;right:0;padding:16px 24px;background:var(--white);z-index:999}
  .menu-open .btn-talk,.menu-open .btn-signin{flex:1;min-height:44px;font-size:.875rem}
}
@media(max-width:760px){
  .header-inner{grid-template-columns:1fr auto;grid-template-areas:"logo end" "search search";grid-template-rows:60px 60px;column-gap:12px}
  .nav-search{align-self:start}
  .search-panel{left:0;right:0;width:auto;transform:none;top:calc(100% + 8px);max-height:min(480px,calc(100dvh - 150px))}
  .search-result-item small{display:none}
  .nav-links{top:120px}
  .menu-open .head-right{top:120px}
}
''')
