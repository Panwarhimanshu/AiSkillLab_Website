// Small chart layer with a Sheets-like editor. Evidence uses the official Sheets API shape.
const TYPES={COLUMN:'Column chart',BAR:'Bar chart',LINE:'Line chart',PIE:'Pie chart'};
const COLORS=['#4285f4','#ea4335','#fbbc04','#34a853','#ff6d01','#46bdc6'];
const el=(tag,props={},...kids)=>{const n=Object.assign(document.createElement(tag),props);n.append(...kids);return n};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const col=s=>[...s.toUpperCase()].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)-1;
export const colName=n=>{let s='';for(n++;n;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s};
export function parseRange(text){
 const m=String(text).replace(/[\s$]/g,'').match(/^([A-Z]{1,2})(\d{1,3}):([A-Z]{1,2})(\d{1,3})$/i);if(!m)return null;
 const r={c1:col(m[1]),r1:+m[2]-1,c2:col(m[3]),r2:+m[4]-1};
 return r.r1<0||r.c2<=r.c1||r.r2<=r.r1||r.c2>25||r.r2>199?null:r;
}
export function chartLayer({host,editor,read,selection,onChange}){
 let charts=[],selected=null,seq=1;
 const data=c=>{const r=parseRange(c.range);if(!r)return null;const rows=read(r.r1,r.c1,r.r2,r.c2),head=c.header?rows.shift():null;return {labels:rows.map(x=>x[0]??''),series:Array.from({length:r.c2-r.c1},(_,i)=>({name:head?.[i+1]??'',values:rows.map(x=>Number(x[i+1])||0)}))}};
 function svg(c){
  const d=data(c);if(!d||!d.labels.length)return '<svg viewBox="0 0 400 250"><text x="200" y="125" text-anchor="middle" fill="#80868b" font-size="13">Choose a data range</text></svg>';
  const max=Math.max(1,...d.series.flatMap(s=>s.values)),n=d.labels.length,k=d.series.length,txt=(x,y,t,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}" fill="#5f6368" font-size="11">${esc(t)}</text>`;
  let out=`<text x="14" y="22" fill="#3c4043" font-size="14">${esc(d.series.map(s=>s.name).filter(Boolean).join(', ')||'Chart')}</text>`;
  if(c.type==='PIE'){const v=d.series[0].values,t=v.reduce((a,b)=>a+b,0)||1;let a=-Math.PI/2;v.forEach((x,i)=>{const b=a+Math.min(x/t,.99999)*2*Math.PI,p=q=>`${130+85*Math.cos(q)} ${138+85*Math.sin(q)}`;out+=`<path d="M130 138L${p(a)}A85 85 0 ${b-a>Math.PI?1:0} 1 ${p(b)}Z" fill="${COLORS[i%6]}"/><rect x="245" y="${70+i*20}" width="10" height="10" fill="${COLORS[i%6]}"/>`+txt(262,79+i*20,d.labels[i],'start');a=b});}
  else for(let g=0;g<=4;g++){const v=max*g/4;out+=c.type==='BAR'?`<path d="M${80+g*75} 38V215" stroke="#e8eaed"/>`+txt(80+g*75,231,Math.round(v)):`<path d="M55 ${210-g*42}H385" stroke="#e8eaed"/>`+txt(50,214-g*42,Math.round(v),'end');}
  if(c.type==='BAR'){const h=172/n;d.labels.forEach((l,i)=>{out+=txt(74,44+h*(i+.5),l,'end');d.series.forEach((s,j)=>{out+=`<rect x="80" y="${40+h*i+h*.15+j*h*.7/k}" width="${Math.max(0,300*s.values[i]/max)}" height="${h*.7/k}" fill="${COLORS[j%6]}"/>`})})}
  if(c.type==='COLUMN'||c.type==='LINE'){const w=330/n;d.labels.forEach((l,i)=>{out+=txt(55+w*(i+.5),228,l);if(c.type==='COLUMN')d.series.forEach((s,j)=>{const h=Math.max(0,168*s.values[i]/max);out+=`<rect x="${55+w*i+w*.15+j*w*.7/k}" y="${210-h}" width="${w*.7/k}" height="${h}" fill="${COLORS[j%6]}"/>`})});if(c.type==='LINE')d.series.forEach((s,j)=>{out+=`<polyline fill="none" stroke-width="2.5" stroke="${COLORS[j%6]}" points="${s.values.map((v,i)=>`${55+w*(i+.5)},${210-168*v/max}`).join(' ')}"/>`})}
  return `<svg viewBox="0 0 400 250" role="img" aria-label="${TYPES[c.type]}">${out}</svg>`;
 }
 function draw(){host.replaceChildren(...charts.map(c=>{
  const box=el('div',{className:'chart'+(c.id===selected?' sel':'')});box.style.left=c.x+'px';box.style.top=c.y+'px';box.innerHTML=svg(c);
  box.append(el('div',{className:'acts'},el('button',{textContent:'Edit chart',onclick:()=>open(c.id)}),el('button',{textContent:'Delete',onclick:()=>remove(c.id)})));
  box.onpointerdown=e=>{if(e.target.closest('button'))return;selected=c.id;const dx=e.clientX-c.x,dy=e.clientY-c.y;box.setPointerCapture(e.pointerId);box.onpointermove=m=>{c.x=Math.max(0,Math.min(host.clientWidth-60,m.clientX-dx));c.y=Math.max(0,Math.min(host.clientHeight-40,m.clientY-dy));box.style.left=c.x+'px';box.style.top=c.y+'px'};box.onpointerup=()=>{box.onpointermove=box.onpointerup=null;draw();onChange('move')}};
  box.ondblclick=()=>open(c.id);return box}))}
 function remove(id){charts=charts.filter(c=>c.id!==id);if(selected===id)close();draw();onChange('chart')}
 function close(){selected=null;editor.hidden=true;draw()}
 function open(id){
  const c=charts.find(x=>x.id===id);if(!c)return;selected=id;editor.hidden=false;
  const bad=el('div',{className:'bad'}),range=el('input',{type:'text',value:c.range,ariaLabel:'Data range'});
  const apply=()=>{const ok=!!parseRange(range.value);bad.textContent=ok?'':'Enter a range such as A1:B5.';if(ok){const v=range.value.replace(/[\s$]/g,'').toUpperCase();if(v!==c.range){c.range=v;draw();onChange('chart')}}};
  range.onchange=apply;range.onkeydown=e=>{if(e.key==='Enter')apply()};
  const type=el('select',{ariaLabel:'Chart type',onchange:()=>{c.type=type.value;draw();onChange('chart')}},...Object.entries(TYPES).map(([value,textContent])=>el('option',{value,textContent,selected:value===c.type})));
  const header=el('input',{type:'checkbox',checked:c.header,onchange:()=>{c.header=header.checked;draw();onChange('chart')}});
  editor.replaceChildren(el('h2',{},'Chart editor',el('button',{textContent:'×',title:'Close',onclick:close})),el('label',{},'Chart type',type),el('label',{},'Data range',range),el('button',{className:'use',textContent:'Use current selection',onclick:()=>{range.value=selection()??range.value;apply()}}),bad,el('label',{className:'check'},header,'Use row 1 as headers'));draw();
 }
 function insert(){if(charts.length>=6)return;const sel=selection(),c={id:seq++,type:'COLUMN',range:parseRange(sel)?sel:'',header:true,x:Math.max(20,host.clientWidth-700),y:225+charts.length*20};charts.push(c);open(c.id);onChange('chart')}
 return {insert,draw,close,state:()=>charts.map(c=>({...c})),load(list){charts=(list??[]).map(c=>({...c}));seq=1+Math.max(0,...charts.map(c=>c.id));close()},
  evidence:sheetId=>charts.flatMap(c=>{const r=parseRange(c.range);if(!r)return [];const src=i=>({sourceRange:{sources:[{sheetId,startRowIndex:r.r1,endRowIndex:r.r2+1,startColumnIndex:i,endColumnIndex:i+1}]}});return [{chartId:c.id,spec:c.type==='PIE'?{pieChart:{domain:src(r.c1),series:src(r.c1+1)}}:{basicChart:{chartType:c.type,headerCount:c.header?1:0,domains:[{domain:src(r.c1)}],series:Array.from({length:r.c2-r.c1},(_,i)=>({series:src(r.c1+1+i)}))}}}]})};
}
