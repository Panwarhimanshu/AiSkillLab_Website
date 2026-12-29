S='C:/Users/Admin/AppData/Local/Temp/claude/s/384913279687/scratchpad'; p=S+'/parts/player.js'; t=open(p,encoding='utf-8').read()
def r(a,b):
    global t; assert t.count(a)==1,(t.count(a),a[:80]); t=t.replace(a,b)
r("function buildSceneSteps(","// Writing unchanged text still costs a layout, so skip it.\nconst setText = (el, txt) => { if (el.textContent !== txt) el.textContent = txt; };\n\nfunction buildSceneSteps(")
r("p => { el.textContent = txt.slice(0, Math.round(p * txt.length)); el.classList","p => { setText(el, txt.slice(0, Math.round(p * txt.length))); el.classList")
r("p => { el.textContent = prefix + Math.round(a + (b - a) * p).toLocaleString('en-IN') + suffix; }","p => setText(el, prefix + Math.round(a + (b - a) * p).toLocaleString('en-IN') + suffix)")
r("run: p => { typed.textContent = old.slice(0, Math.round(old.length * (1 - p))); }","run: p => setText(typed, old.slice(0, Math.round(old.length * (1 - p))))")
r("run: p => { typed.textContent = promo[1].slice(0, Math.round(p * promo[1].length)); }","run: p => setText(typed, promo[1].slice(0, Math.round(p * promo[1].length)))")
i=t.index("function playerFrame(ts)"); j=t.index("function setPlayerPaused(")
t=t[:i]+"""function playerTick() {
  const now = performance.now(), dt = Math.min(250, now - player.last);
  player.last = now;
  player.clock += dt;
  runPlayerSteps(player.clock);
  const pct = Math.min(100, Math.floor(player.clock / player.length * 25) * 4);
  if (pct !== player.pct) {
    player.pct = pct;
    document.getElementById('playerRail').children[player.i].style.setProperty('--p', pct);
  }
  if (player.clock >= player.length) playCourse((player.i + 1) % COURSES.length);
}

// The timer exists only while the player is visible and playing.
function syncPlayer() {
  const run = player.started && !player.paused && player.onScreen && !document.hidden;
  if (run === !!player.timer) return;
  if (run) { player.last = performance.now(); player.timer = setInterval(playerTick, 40); }
  else { clearInterval(player.timer); player.timer = 0; }
}

"""+t[j:]
r("  player.paused = paused;\n","  player.paused = paused;\n  syncPlayer();\n")
r("player.onScreen = es[es.length - 1].isIntersecting; }","player.onScreen = es[es.length - 1].isIntersecting; syncPlayer(); }")
r("  setPlayerPaused(reduceMotion.matches);\n}","  document.addEventListener('visibilitychange', syncPlayer);\n  setPlayerPaused(reduceMotion.matches);\n}")
r("  requestAnimationFrame(ts => { player.last = ts; playerFrame(ts); });\n","  syncPlayer();\n")
r("paused: false, onScreen: false, started: false }","paused: false, onScreen: false, started: false, timer: 0, pct: -1 }")
open(p,'w',encoding='utf-8',newline='\n').write(t)
