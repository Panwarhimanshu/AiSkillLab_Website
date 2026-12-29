S='C:/Users/Admin/AppData/Local/Temp/claude/s/384913279687/scratchpad'
p=S+'/parts/header.css'; t=open(p,encoding='utf-8').read(); a='1fr minmax(0,620px) 1fr'; assert t.count(a)==1; open(p,'w',encoding='utf-8',newline='\n').write(t.replace(a,'1fr min(620px,100vw - 550px) 1fr'))
p=S+'/parts/router.js'; t=open(p,encoding='utf-8').read(); i=t.index('// Title matches win.'); j=t.index('let searchIndex'); t=t[:i]+'''// Best match level wins: start of a word in the title, category or status, then anywhere in the title, then the full text.
function searchCourses(query) {
  const words = searchWords(query);
  const label = c => `${c.title} ${getCategoryBySlug(c.category).name} ${STATUS_LABEL[c.status]}`.toLowerCase();
  const levels = [
    c => { const parts = label(c).split(/[^a-z0-9]+/); return words.every(w => w.split(/[^a-z0-9]+/).filter(Boolean).every(x => parts.some(p => p.startsWith(x)))); },
    c => words.every(w => c.title.toLowerCase().includes(w)),
    c => words.every(w => `${label(c)} ${COURSE_PROMOS[c.id][0]} ${c.description}`.toLowerCase().includes(w))
  ];
  if (words.length && !/[a-z0-9]/i.test(query)) return [];
  for (const match of levels) {
    const found = COURSES.filter(match);
    if (found.length) return found;
  }
  return [];
}

'''+t[j:]
a="  const mark = title => words.length ? title.replace(new RegExp(words.join('|'), 'gi'), m => `<mark>${m}</mark>`) : title;\n"; assert t.count(a)==1
t=t.replace(a,"""  const starts = new RegExp(`\\\\b(${words.join('|')})`, 'gi'), anywhere = new RegExp(words.join('|'), 'gi');
  const mark = title => words.length ? title.replace(title.search(starts) >= 0 ? starts : anywhere, m => `<mark>${m}</mark>`) : title;
"""); open(p,'w',encoding='utf-8',newline='\n').write(t)
p=S+'/t_search.py'; t=open(p,encoding='utf-8').read()
t=t.replace("ok('by status'","ok('ai has no Gmail','Gmail' not in f('ai') and 'Claude Fundamentals' in f('ai') and len(f('ai'))==9,f('ai')); ok('gpt/mail',f('gpt')==['ChatGPT Fundamentals'] and f('mail')==['Gmail']); ok('by status'")
t=t.replace("'overflow',document.documentElement.scrollWidth-innerWidth]","'gaps',Math.round(r.left-document.querySelector('.head-left .klogo').getBoundingClientRect().right),Math.round(document.querySelector('.btn-talk').getBoundingClientRect().left-r.right)]"); open(p,'w',encoding='utf-8').write(t)
