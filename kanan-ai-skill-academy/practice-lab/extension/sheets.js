// Runs in Google Sheets. Does nothing unless the lab confirms this file is an active lab session.
// Sends names of menus and buttons, cell addresses, and counts. Never keys, text or cell contents.
(() => {
  const file = location.pathname.match(/\/spreadsheets\/(?:u\/\d+\/)?d\/([\w-]{20,})/)?.[1];
  if (!file) return;
  const SHORTCUTS = { z: 'Undo', y: 'Redo', c: 'Copy', x: 'Cut', v: 'Paste', b: 'Bold', i: 'Italic', u: 'Underline', k: 'Insert link', f: 'Find', h: 'Find and replace', a: 'Select all', p: 'Print' };
  let on = false, actions = [], clicks = 0, keys = 0, cells = {}, badge = null, rightClick = 0, toolbar = '', toolbarAt = 0, timer;
  const alive = () => { try { return !!chrome.runtime?.id; } catch { return false; } };
  const clean = t => String(t ?? '').replace(/["“”].*?["“”]/g, '').replace(/[►▶▸]/g, '').replace(/\((?:Ctrl|Alt|Shift|⌘|⌥|⇧)[^)]*\)/gi, '').replace(/\(\w\)\s*$/, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const label = el => clean(el.getAttribute('data-tooltip') || el.getAttribute('aria-label') || el.textContent);
  function itemText(el) { const c = (el.querySelector('.goog-menuitem-content') ?? el).cloneNode(true); c.querySelectorAll('.goog-menuitem-accel,.goog-submenu-arrow').forEach(x => x.remove()); return clean(c.textContent); }
  const add = (g, name) => { if (name && actions.length < 40) actions.push({ g, name }); };
  const cell = () => { const v = document.querySelector('#t-name-box')?.value ?? ''; return /^[A-Z]{1,2}\d{1,4}(:[A-Z]{1,2}\d{1,4})?$/.test(v) ? v.split(':')[0] : null; };
  const seen = new WeakSet(), once = e => { if (seen.has(e)) return false; seen.add(e); return true; };
  function down(e) {
    if (!e.isTrusted || !once(e)) return;
    clicks++;
    const t = e.target, menu = t.closest?.('#docs-menubar .menu-button');
    if (menu) { if (!menu.classList.contains('goog-control-open')) add('menu', label(menu)); return; }
    const tool = t.closest?.('#docs-toolbar-wrapper [role=button], #docs-toolbar-wrapper [role=combobox], #docs-toolbar-wrapper [role=listbox]');
    if (tool) { toolbar = label(tool); toolbarAt = Date.now(); if (!tool.classList.contains('goog-control-disabled') && !/-disabled/.test(tool.className)) add('toolbar', toolbar); return; }
    if (t.closest?.('.goog-menu, .docs-sheet-tab, [role=dialog]')) return;
    setTimeout(() => { const c = cell(); if (c && Object.keys(cells).length < 20) cells[c] = (cells[c] ?? 0) + 1; }, 200);
  }
  function up(e) {
    if (!e.isTrusted || !once(e)) return;
    const item = e.target.closest?.('.goog-menu .goog-menuitem');
    if (!item || item.classList.contains('goog-menuitem-disabled') || item.classList.contains('goog-submenu')) return;
    const open = document.querySelector('#docs-menubar .menu-button.goog-control-open');
    if (open) add('menu', label(open) + ' > ' + itemText(item));
    else if (toolbarAt > rightClick && Date.now() - toolbarAt < 20000) add('toolbar', toolbar + ' > ' + itemText(item));
    else if (Date.now() - rightClick < 20000) add('context', itemText(item));
  }
  const context = e => { if (e.isTrusted) rightClick = Date.now(); };
  function key(e) {
    if (!e.isTrusted || !once(e) || ['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return;
    if (!e.repeat) keys++;
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.repeat) add('shortcut', SHORTCUTS[e.key.toLowerCase()]);
  }
  const listeners = [['mousedown', down], ['mouseup', up], ['contextmenu', context], ['keydown', key]];
  function show(value) {
    if (value === on) return;
    on = value;
    for (const [n, f] of listeners) window[value ? 'addEventListener' : 'removeEventListener'](n, f, true);
    if (value) {
      badge = Object.assign(document.createElement('div'), { id: 'academy-tracker-badge', textContent: '● Academy activity tracking is on', title: 'Records menus, buttons, cells clicked and how many keys are pressed in this file. Not what you type.' });
      Object.assign(badge.style, { position: 'fixed', right: '16px', bottom: '44px', zIndex: 99999, background: '#10263b', color: '#fff', font: '12px "Segoe UI",Arial,sans-serif', padding: '7px 12px', borderRadius: '16px', opacity: '.92' });
      document.body.append(badge);
    } else { badge?.remove(); badge = null; actions = []; clicks = keys = 0; cells = {}; }
  }
  const send = (m, done = () => {}) => { try { chrome.runtime.sendMessage(m, r => { void chrome.runtime.lastError; done(r); }); } catch { stop(); } };
  function flush() {
    if (!on || (!actions.length && !clicks && !keys)) return;
    const events = [...actions]; if (clicks || keys) events.push({ g: 'input', clicks, keys, cells });
    actions = []; clicks = keys = 0; cells = {}; send({ type: 'events', file, events });
  }
  function check() { if (!alive()) return stop(); send({ type: 'status', file }, r => show(!!r?.active)); }
  function stop() { clearInterval(timer); show(false); }
  let n = 0; timer = setInterval(() => { if (!alive()) return stop(); flush(); if (++n % 2 === 0) check(); }, 3000);
  addEventListener('pagehide', flush); check();
})();
