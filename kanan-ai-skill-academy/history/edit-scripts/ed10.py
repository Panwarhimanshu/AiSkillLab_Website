S='C:/Users/Admin/AppData/Local/Temp/claude/s/384913279687/scratchpad'
def ed(n,*prs):
    p=S+'/'+n; t=open(p,encoding='utf-8').read()
    for a,b in prs: assert t.count(a)==1,(n,t.count(a),a[:70]); t=t.replace(a,b)
    open(p,'w',encoding='utf-8',newline='\n').write(t)
p=S+'/parts/flight.js'; t=open(p,encoding='utf-8').read(); i=t.index("  const feathers = "); j=t.index('\n',i)
t=t[:i]+"  const feathers = 'M20 11.500C15 5.500 8 2.500 0 1.500 6 4.500 12 9 19.500 14zM20 13C14.500 9 8.500 7 2 7 7.500 9 13 11.800 19.600 15.200zM20 14.400C15.500 12 10.500 11.400 5 12.200 10 13.200 14.500 14.400 19.800 16.400zM20 15.800C17 14.800 13 15 9.500 16.600 13 16.900 16 17.100 20 17.400z';"+t[j:]
open(p,'w',encoding='utf-8',newline='\n').write(t)
# birds: a swallow in profile (forked tail) with a wing that beats
ed('parts/flight.js',
 ('<g class="bird"><path d="M-3.400-.200Q-1.700-2.800 0 0Q1.700-2.800 3.400-.200" fill="none" stroke="#14995A" stroke-width="1.100" stroke-linecap="round" stroke-linejoin="round"/></g>',
  '<g class="bird"><path d="M-3.600 0C-2.900-1.100-1.800-1.100-1-.600L1.400-.300 4.200-1.500 2.900 0 4.200 1.500 1.400.400C0 1-2.400 1-3.600 0Z" fill="#2A55A3"/><g><path d="M-1.400-.300C-.600-2.900 1.200-4.400 4-4.900 2.500-3.200 1.700-1.700 1.300-.200Z" fill="#14995A"/></g></g>'),
 ("easing: 'cubic-bezier(.3,.7,.3,1)', ...extra }","easing: 'linear', ...extra }"),
 ("const delay = i * 36, lift = (i % 3) * 3, far = 105 + (i % 4) * 16;","const delay = i * 36, lift = (i % 4) * 4 - 6, far = 100 + (i % 5) * 18;"),
 ("""      { transform: `translate(${far}px, ${-6 - lift}px) scale(2)`, opacity: 0 },
      { transform: `translate(${far * .68}px, ${-19 + lift}px) scale(2.1)`, opacity: 1, offset: .25 },
      { transform: `translate(${far * .28}px, ${-4 - lift}px) scale(1.6)`, opacity: 1, offset: .65 },""",
  """      { transform: `translate(${far}px, ${-9 + lift}px) scale(2.2)`, opacity: 0 },
      { transform: `translate(${far * .68}px, ${-17 - lift}px) scale(2.4)`, opacity: 1, offset: .2 },
      { transform: `translate(${far * .28}px, ${-7 + lift}px) scale(1.8)`, opacity: 1, offset: .65 },"""),
 ("run(bird.firstElementChild, [{ transform: 'scaleY(1.25)' }, { transform: 'scaleY(-.55)' }]","run(bird.lastElementChild, [{ transform: 'scaleY(1.15)' }, { transform: 'scaleY(-.8)' }]"),
 ("{ transform: 'scale(2.1)', opacity: 1, offset: .22 },\n    { transform: 'scale(2.1)', opacity: 1, offset: .62 },","{ transform: 'scale(1.7)', opacity: 1, offset: .22 },\n    { transform: 'scale(1.7)', opacity: 1, offset: .62 },"),
 ("{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.3)', offset: .6 }, { opacity: 1, transform: 'scale(1)' }], 1480, 440);","{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(1.3)', offset: .6 }, { opacity: 1, transform: 'scale(1)' }], 1480, 440, { easing: 'ease-out' });"),
 ("{ opacity: 1, clipPath: 'inset(0 0% 0 24.5%)', transform: 'none' }], 1600, 650);","{ opacity: 1, clipPath: 'inset(0 0% 0 24.5%)', transform: 'none' }], 1600, 650, { easing: 'ease-out' });"))
# intro: start the flight after the mascot has gone
ed('parts/router.js',("at(1900, () => { stage.classList.add('pop');","at(2300, () => { stage.classList.add('pop');"),('at(1900 + FLIGHT_MS + 250, finish);','at(2300 + FLIGHT_MS + 250, finish);'))
p=S+'/t_fly.py'; t=open(p,encoding='utf-8').read()
t=t.replace("preStage.classList.add('pop','burst')","preStage.classList.add('pop','burst'); preMascot.style.visibility='hidden'; preStars.style.visibility='hidden'")
t=t.replace("    ok('intro plays the flight', True)\n","    ok('intro plays the flight', True)\n    ok('mascot gone before the birds', pg.evaluate(\"getComputedStyle(preMascot).opacity\") == '0')\n")
t=t.replace("times = (200, 500, 800, 1100, 1400, 1700, 2000, 2600)","times = (300, 650, 900, 1200, 1450, 1800, 2100, 2600)")
open(p,'w',encoding='utf-8').write(t)
