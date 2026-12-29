S='C:/Users/Admin/AppData/Local/Temp/claude/s/384913279687/scratchpad'
def ed(n,*prs):
    p=S+'/'+n; t=open(p,encoding='utf-8').read()
    for a,b in prs: assert t.count(a)==1,(n,t.count(a),a[:70]); t=t.replace(a,b)
    open(p,'w',encoding='utf-8',newline='\n').write(t)
# menu comes before search in the markup, so Tab order follows what you see
p=S+'/parts/header.html'; t=open(p,encoding='utf-8').read()
i=t.index('    <div class="nav-search"'); j=t.index('    <nav class="nav-links"'); k=t.index('    </nav>\n')+len('    </nav>\n')
t=t[:i]+t[j:k]+t[i:j]+t[k:]
assert t.count('placeholder="Search courses, tools or skills"')==1
open(p,'w',encoding='utf-8',newline='\n').write(t.replace('placeholder="Search courses, tools or skills"','placeholder="Search courses"'))
p=S+'/parts/header.css'; t=open(p,encoding='utf-8').read()
i=t.index('.header-inner{'); j=t.index('\n',i)
t=t[:i]+'.header-inner{display:grid;grid-template-columns:auto auto minmax(0,1fr) auto;grid-template-areas:"logo nav search actions";grid-template-rows:72px;align-items:center;column-gap:16px}\n.header-inner .klogo{--kh:28px}'+t[j:]
open(p,'w',encoding='utf-8',newline='\n').write(t)
ed('parts/header.css',
 ('.nav-links{grid-area:nav;align-self:start;display:flex;align-items:center;justify-content:center;gap:4px}','.nav-links{grid-area:nav;display:flex;align-items:center;gap:2px}'),
 ('height:48px;padding:0 48px 0 48px;border-color:#cfdaea;border-radius:12px;font-size:1rem;background-position:16px center;background-size:20px','height:44px;padding:0 40px;border-color:#cfdaea;border-radius:10px;font-size:.938rem;background-position:14px center;background-size:18px'),
 ('right:4px;top:4px;width:40px;height:40px','right:4px;top:4px;width:36px;height:36px'),
 ('top:calc(100% + 8px);left:0;right:0;max-height:min(480px,calc(100dvh - 150px))','top:calc(100% + 14px);left:50%;width:max(100%,460px);transform:translateX(-50%);max-height:min(480px,calc(100dvh - 100px))'),
 ('calc(100vh - 116px)','calc(100vh - 72px)'))
ed('parts/hl.css',('html{scroll-padding-top:128px}','html{scroll-padding-top:88px}\n@media(max-width:760px){html{scroll-padding-top:128px}}'))
p=S+'/parts/resp.css'; t=open(p,encoding='utf-8').read(); i=t.index('  .mega-menu{position:static')
mega=t[i:t.rindex('}')]
open(p,'w',encoding='utf-8',newline='\n').write('''@media(max-width:1179px){
  .header-inner{grid-template-columns:auto minmax(0,1fr) auto auto;grid-template-areas:"logo search actions toggle"}
  .mobile-toggle{display:flex;grid-area:toggle}
  .nav-links{position:fixed;top:72px;left:0;right:0;bottom:0;background:var(--white);flex-direction:column;justify-content:flex-start;align-items:stretch;padding:24px 24px 32px;visibility:hidden;opacity:0;transition:opacity .2s ease,visibility .2s;z-index:998;overflow-y:auto}
  .nav-links.open{visibility:visible;opacity:1}
  .nav-link{padding:14px 12px;font-size:1rem;width:100%}
'''+mega+'''}
@media(max-width:760px){
  .header-inner{grid-template-columns:1fr auto;grid-template-areas:"logo toggle" "search search";grid-template-rows:60px 60px;column-gap:12px}
  .nav-search{align-self:start}
  .search-panel{left:0;right:0;width:auto;transform:none;top:calc(100% + 8px);max-height:min(480px,calc(100dvh - 150px))}
  .search-result-item small{display:none}
  .nav-links{top:120px;padding-top:76px}
  .head-right{display:none}
  .menu-open .head-right{display:flex;position:fixed;top:120px;left:0;right:0;padding:8px 24px 16px;background:var(--white);z-index:999}
  .menu-open .btn-talk,.menu-open .btn-signin{flex:1;min-height:44px}
}
''')
