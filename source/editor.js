const $ = selector => document.querySelector(selector);
const panel = $('#panel');
const mobile = () => window.innerWidth <= 800;
let lab = structuredClone(initial);
let tab = 'home';
let width = mobile() ? 393 : 1440;
let dirty = false;
let timer;

function status(message) { $('#status').textContent = message; }

function escapeText(s) {
  const node = document.createElement('span');
  node.textContent = s;
  return node.innerHTML.replaceAll('"','&quot;');
}

function makePage() {
  const data = JSON.stringify(lab).replaceAll('<', '\\u003c');
  return template
    .replace(/<title>.*?<\/title>/, () => '<title>' + escapeText(lab.name + ' | ' + lab.headline + ' ' + lab.highlight) + '</title>')
    .replace(/<meta name="description" content=".*?">/, () => '<meta name="description" content="' + escapeText(lab.intro) + '">')
    .replace('>AI Skill Lab</span>', () => '>' + escapeText(lab.name) + '</span>')
    .replace('__CONFIG__', () => data);
}

function fit() {
  const height = width === 393 ? 852 : 900;
  const box = $('#canvas');
  if (!box) return;
  const scale = Math.min(1, box.clientWidth / width, box.clientHeight / height);
  Object.assign($('#frame').style, {width:width * scale + 'px',height:height * scale + 'px'});
  Object.assign($('iframe').style, {width:width + 'px',height:height + 'px',transform:'scale(' + scale + ')'});
  $('#dimensions').textContent = width + ' × ' + height + '  ·  ' + Math.round(scale * 100) + '%  ·  Choose a track in the preview.';
  document.querySelectorAll('[data-width]').forEach(b => b.setAttribute('aria-pressed',+b.dataset.width === width));
}

function preview() {
  clearTimeout(timer);
  $('iframe').srcdoc = makePage();
  fit();
}

function changed() {
  dirty = true;
  status('Unsaved changes. Export HTML to keep a copy.');
  clearTimeout(timer);
  timer = setTimeout(preview, 180);
}

function field(parent, object, key, title, rows = 0, options = {}) {
  const label = document.createElement('label');
  label.textContent = title;
  const el = document.createElement(rows ? 'textarea' : 'input');
  if (rows) el.rows = rows;
  if (key === 'time') Object.assign(el,{type:'number',min:1,max:9999});
  if (key === 'url') Object.assign(el,{type:'url',pattern:'https://.+',placeholder:'https://…'});
  el.required = !['url','linkLabel'].includes(key);
  el.value = key === 'steps' ? object.steps.join('\n') : object[key];
  el.dataset.key = key;
  el.oninput = () => {
    const value = el.value.trim();
    if (key === 'steps') object.steps = value.split(/\n/).map(t => t.trim()).filter(Boolean);
    else object[key] = key === 'time' ? Number(value) : value;
    if (options.rename) options.rename.textContent = value || 'Untitled';
    changed();
  };
  label.append(el);
  parent.append(label);
}

function button(parent, name, action, disabled = false) {
  const b = document.createElement('button');
  Object.assign(b,{type:'button',textContent:name,onclick:action,disabled});
  parent.append(b);
  return b;
}

function info(text) {
  const p = document.createElement('p');
  p.textContent = text;
  panel.append(p);
}

let selected = 'digital';

function trackSelect(initialKey, onSelect) {
  const select = document.createElement('select');
  select.setAttribute('aria-label','Learning track');
  for (const key of ['digital','ai']) {
    select.add(new Option(lab[key+'Name'] || key,key));
  }
  select.value = initialKey;
  select.onchange = () => onSelect(select.value);
  return select;
}

function workshops(open = -1) {
  const list = lab.workshops;
  if (open >= 0) selected = list[open].track;
  const selector = trackSelect(selected, key => {selected = key; render();});
  panel.append(selector);
  const indices = list.map((c,i) => i).filter(i => list[i].track === selected);
  info(indices.length + ' workshops in this track. Codes follow the order below.');
  const add = button(panel,'+ Add workshop',() => {
    list.push({id:'project-' + Date.now(),track:selected,tool:'New topic',task:'',goal:'',title:'',time:30,steps:[],url:'',linkLabel:''});
    render(list.length-1);
    changed();
    const el = $('details[open] input');
    el.focus({preventScroll:true});
    el.select();
  });
  add.id = 'add';
  indices.forEach((i,position) => {
    const c = list[i];
    const block = document.createElement('details');
    const summary = document.createElement('summary');
    const code = (selected === 'ai' ? 'A' : '') + (position + 1) + '. ';
    const name = document.createElement('span');
    name.textContent = c.tool || 'Untitled';
    summary.append(code, name);
    const inside = document.createElement('div');
    inside.className = 'inside';
    block.append(summary,inside);
    panel.append(block);
    block.open = open === i;
    field(inside,c,'tool','Workshop name',0,{rename:name});
    field(inside,c,'title','Practice project');
    field(inside,c,'goal','Learning goal',3);
    field(inside,c,'task','What students will make',3);
    field(inside,c,'time','Estimated minutes');
    field(inside,c,'steps','Steps, one per line',9);
    field(inside,c,'url','Optional tool or registration link');
    field(inside,c,'linkLabel','Link label');
    const moveLabel = document.createElement('label');
    moveLabel.textContent = 'Move to track';
    moveLabel.append(trackSelect(c.track, key => {
      c.track = key;
      list.push(...list.splice(i,1));
      render(list.length - 1);
      changed();
    }));
    inside.append(moveLabel);
    const controls = document.createElement('div');
    controls.className = 'controls';
    inside.append(controls);
    function move(to) {
      const j = indices[to];
      [list[i], list[j]] = [list[j], list[i]];
      render(j);
      changed();
    }
    button(controls,'↑ Up',() => move(position-1),position === 0);
    button(controls,'↓ Down',() => move(position+1),position === indices.length-1);
    button(controls,'Remove',() => {
      if (!confirm('Remove this workshop from your draft?')) return;
      list.splice(i,1);
      render();
      changed();
    },list.length === 1);
  });
  if (open !== -1) $('details[open]').scrollIntoView({block:'start'});
}

function luminance(hex) {
  const channels = hex.slice(1).match(/../g).map(t => parseInt(t,16)/255)
    .map(x => x <= 0.04045 ? x/12.92 : ((x+0.055)/1.055)**2.4);
  return channels[0]*0.2126 + channels[1]*0.7152 + channels[2]*0.0722;
}

function contrast() {
  const {action, heading, page} = lab.colors;
  const ratio = (a,b) => (luminance(a)+0.05)/(luminance(b)+0.05);
  $('#warning').textContent = ratio('#ffffff',action) < 4.5 || ratio(page,heading) < 4.5 ||
    ratio(page,'#475970') < 4.5 || ratio(page,action) < 4.5
    ? 'Low text contrast. Try a lighter page or darker heading and button colors.' : '';
}

function stylePanel() {
  info('Adjust the website colors. Choose a light background to keep the text easy to read.');
  const names = {heading:'Heading',action:'Buttons',pop:'Logo',accent:'Accent',page:'Background'};
  for (const key of Object.keys(names)) {
    const label = document.createElement('label');
    label.className = 'line';
    label.textContent = names[key];
    const value = document.createElement('span');
    const picker = document.createElement('input');
    picker.type = 'color';
    picker.dataset.color = key;
    value.textContent = picker.value = lab.colors[key];
    label.append(value,picker);
    panel.append(label);
    picker.oninput = () => {
      value.textContent = lab.colors[key] = picker.value;
      contrast();
      changed();
    };
  }
  const warning = document.createElement('p');
  warning.id = 'warning';
  panel.append(warning);
  contrast();
  button(panel,'Restore colors',() => {lab.colors = {...initial.colors}; render(); changed();});
  const image = document.createElement('img');
  image.id = 'photo';
  image.alt = 'Current homepage artwork';
  image.src = lab.image || template.match(/class="caps"[^>]*src="([^"]+)"/)[1];
  panel.append(image);
  const uploader = document.createElement('input');
  Object.assign(uploader,{type:'file',accept:'image/png,image/jpeg,image/webp',hidden:true});
  panel.append(uploader);
  uploader.onchange = async () => {
    const file = uploader.files[0];
    if (!file) return;
    if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 2500000)
      return alert('Choose a WebP, PNG or JPEG image under 2.5 MB.');
    const reader = new FileReader();
    reader.onload = async () => {
      const test = new Image();
      test.src = reader.result;
      try { await test.decode(); } catch { return alert('The image could not be opened.'); }
      lab.image = reader.result;
      render();
      changed();
    };
    reader.readAsDataURL(file);
  };
  const row = document.createElement('div');
  row.className = 'sub';
  panel.append(row);
  button(row,'Replace image',() => uploader.click());
  button(row,'Remove custom banner',() => { lab.image = ''; render(); changed(); },!lab.image);
  info('Optional: add a custom banner below the interactive homepage challenge. Without a custom image, the homepage shows the challenge only. Use a landscape image under 2.5 MB.');
}

function render(open = -1) {
  panel.replaceChildren();
  panel.scrollTop = 0;
  document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed',b.dataset.tab === tab));
  if (tab === 'home') {
    field(panel,lab,'name','Department name');
    field(panel,lab,'headline','Headline');
    field(panel,lab,'highlight','Highlighted line');
    field(panel,lab,'intro','Introduction',3);
    field(panel,lab,'cta','Workshop button');
    field(panel,lab,'about','About the lab',6);
    field(panel,lab,'digitalName','Track 1 name');
    field(panel,lab,'digitalIntro','Track 1 summary',3);
    field(panel,lab,'aiName','Track 2 name');
    field(panel,lab,'aiIntro','Track 2 summary',3);
  } else if (tab === 'workshops') workshops(open);
  else stylePanel();
}

function togglePreview(on) {
  document.body.classList.toggle('preview',on);
  $('#mobileView').textContent = on ? 'Edit' : 'Preview';
  fit();
}

function validate() {
  const missing = ['name','headline','highlight','intro','cta','about','digitalName','digitalIntro','aiName','aiIntro'].find(k => !lab[k]);
  const index = lab.workshops.findIndex(c =>
    !c.tool || !c.task || !c.goal || !c.title || !c.steps.length ||
    !Number.isInteger(c.time) || c.time < 1 || c.time > 9999 ||
    (c.url && (!/^https:\/\//.test(c.url) || !validURL(c.url))));
  if (!missing && index < 0) return true;
  togglePreview(false);
  tab = missing ? 'home' : 'workshops';
  render(missing ? -1 : index);
  const root = missing ? panel : $('details[open]');
  const bad = Array.from(root.querySelectorAll('input,textarea')).find(el => !el.checkValidity());
  if (bad) {bad.focus();bad.reportValidity();}
  status('Fill in the highlighted workshop or homepage fields. Links must start with https://');
  return false;
}

function validURL(value) {
  try {return new URL(value).protocol === 'https:';} catch {return false;}
}

$('#export').onclick = () => {
  if (!validate()) return;
  const url = URL.createObjectURL(new Blob([makePage()],{type:'text/html;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'index.html';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url),30000);
  dirty = false;
  status('Download requested. Keep the HTML file to reopen this version later.');
};

// Only read known content fields. Never run HTML or JavaScript from an imported page.
function readConfig(html) {
  const match = html.match(/<script id="lab-settings" type="application\/json">([\s\S]*?)<\/script>/);
  if (!match) throw Error();
  const incoming = JSON.parse(match[1]);
  const draft = structuredClone(initial);
  const take = (source,key) => {
    if (typeof source[key] !== 'string') throw Error();
    return source[key];
  };
  for (const key of Object.keys(draft)) {
    if (key in incoming && typeof draft[key] === 'string') draft[key] = take(incoming,key);
  }
  if (draft.image && !/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(draft.image)) throw Error();
  for (const key of Object.keys(draft.colors)) {
    const color = take(incoming.colors,key);
    if (!/^#[a-f0-9]{6}$/i.test(color)) throw Error();
    draft.colors[key] = color;
  }
  if (!Array.isArray(incoming.workshops) || !incoming.workshops.length) throw Error();
  draft.workshops = incoming.workshops.map(item => {
    const course = {};
    for (const key of Object.keys(initial.workshops[0])) {
      if (key === 'track') course.track = item.track === 'ai' || (!item.track && item.id === 'openai') ? 'ai' : 'digital';
      else if (key === 'steps') course.steps = item.steps.map((_,i) => take(item.steps,i));
      else if (key === 'time') course.time = Number(item.time);
      else course[key] = take(item,key);
    }
    if (course.url && !validURL(course.url)) throw Error();
    return course;
  });
  return draft;
}

$('#open').onclick = () => $('#file').click();
$('#file').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  if (dirty && !confirm('Replace the current draft with the selected file?')) return;
  try {
    const next = readConfig(await file.text());
    lab = next;
    selected = lab.workshops[0].track;
    tab = 'home';
    dirty = false;
    render();
    preview();
    status('Opened ' + file.name);
  } catch {alert('Choose Homepage.html or an HTML file exported by this editor.');}
};
panel.onsubmit = e => e.preventDefault();
document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); });
document.querySelectorAll('[data-width]').forEach(b => b.onclick = () => { width = +b.dataset.width; fit(); });
$('#mobileView').onclick = () => togglePreview(!document.body.classList.contains('preview'));
window.addEventListener('beforeunload',e => { if (dirty) {e.preventDefault();e.returnValue = '';} });
new ResizeObserver(fit).observe($('#canvas'));
render();
preview();
