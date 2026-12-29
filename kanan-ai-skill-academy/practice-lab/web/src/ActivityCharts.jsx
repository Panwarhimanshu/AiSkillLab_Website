import React,{useMemo,useState} from 'react';
// One chart form per kind of activity. Every mark is a button that filters the activity list below.
const clock=t=>new Date(t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}),plural=(n,one,many=one+'s')=>n+' '+(n===1?one:many),MIN=60000;
const count=(list,key)=>{const m=new Map();for(const e of list){const k=key(e);if(k!=null)m.set(k,(m.get(k)??0)+1)}return m};
const EDIT_KINDS=[['formula','Formulas','--series-1','#fff'],['value','Values','--series-2','#fff'],['cleared','Cleared','--series-3','#fff'],['style','Formatting','--series-4','#0b2447'],['object','Charts and rules','--series-5','#0b2447']];
const editKind=m=>m.kind==='style'?'style':['chart','format'].includes(m.kind)?'object':m.kind==='cell'?m.how??'value':null;
const isUi=e=>e.type==='ui_action',isInput=e=>isUi(e)&&e.meta?.g==='input';
const LANES=[['edits','Edits',e=>e.type==='sheet_edit'],['controls','Menus and toolbar',e=>isUi(e)&&!isInput(e)],['hints','Hints',e=>e.type==='hint_shown'||e.type==='hint_requested'],['results','Results',e=>e.type==='task_passed'||e.type==='task_attempted']];
export const visits=log=>{const asc=[...log].reverse(),out=[];for(const e of asc){const t=+new Date(e.at),v=out.at(-1);if(!v||t-v.end>15*MIN)out.push({start:t,end:t,events:[e]});else{v.end=t;v.events.push(e)}}return out};
export const listed=e=>!isInput(e);

function Tip({tip}){return tip&&<div className="viz-tip" role="status" style={{left:tip.x,top:tip.y}}><b>{tip.value}</b><span>{tip.label}</span></div>}
function Card({title,note,wide,children}){return <figure className={'viz-card'+(wide?' wide':'')}><figcaption><b>{title}</b>{note&&<span>{note}</span>}</figcaption>{children}</figure>}
const None=({children})=><p className="viz-none">{children}</p>;

export function ActivityCharts({log,tasks,app,filter,setFilter}){
 const all=useMemo(()=>visits(log),[log]),[which,setWhich]=useState('last'),[tip,setTip]=useState(null),[table,setTable]=useState(false);
 const chosen=which==='all'?null:which==='last'?all.at(-1):all[which]??all.at(-1),ev=useMemo(()=>chosen?chosen.events:[...log].reverse(),[chosen,log]);
 if(!log.length)return null;
 const start=+new Date(ev[0].at),end=Math.max(+new Date(ev.at(-1).at),start+MIN),span=end-start,scope=chosen?[chosen.start,chosen.end]:null;
 // Shared behaviour of every mark: tooltip on hover or focus, filter on click, Enter or Space.
 const mark=(key,label,value,test)=>{const on=filter?.key===key,go=()=>{setTip(null);setFilter(on?null:{key,label,test,scope})},show=e=>{const r=e.currentTarget.getBoundingClientRect(),h=e.currentTarget.closest('.viz').getBoundingClientRect();setTip({x:Math.min(h.width-110,Math.max(110,r.x-h.x+r.width/2)),y:r.y-h.y,value,label})};
  return {role:'button',tabIndex:0,'aria-pressed':on,'aria-label':`${label}: ${value}. Show in list`,className:'mark'+(on?' on':filter?' dim':''),onClick:go,onKeyDown:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}},onPointerEnter:show,onFocus:show,onPointerLeave:()=>setTip(null),onBlur:()=>setTip(null)}};
 const title=id=>tasks.find(t=>t.task_id===id)?.title,mail=app==='mail';
 const edits=ev.filter(e=>e.type==='sheet_edit'),kinds=count(edits,e=>editKind(e.meta??{})),totalKinds=[...kinds.values()].reduce((a,b)=>a+b,0);
 const cells=count(edits,e=>['cell','style'].includes(e.meta?.kind)?e.meta.cell:null);
 const controls=[...count(mail?edits:ev.filter(e=>isUi(e)&&!isInput(e)),e=>mail?e.text:e.meta.name)].sort((a,b)=>b[1]-a[1]);
 return <section className="viz viz-root" aria-label="Activity charts">
  <div className="viz-head"><h2>Activity charts</h2><div className="viz-filters"><label>Visit<select value={String(which)} onChange={e=>{const v=e.target.value;setWhich(['all','last'].includes(v)?v:+v);setFilter(null)}}><option value="last">Latest</option>{all.length>1&&all.slice(0,-1).map((v,i)=><option key={i} value={i}>{new Date(v.start).toLocaleDateString([],{day:'numeric',month:'short'})}, {clock(v.start)}</option>)}{all.length>1&&<option value="all">All visits</option>}</select></label><button className="small secondary" aria-pressed={table} onClick={()=>setTable(!table)}>{table?'Show charts':'Show as tables'}</button></div></div>
  <p className="viz-lead">Choose any mark to see those actions in the log below.</p>
  {table?<Tables {...{ev,mail,kinds,cells,controls,tasks,title}}/>:<div className="viz-grid">
   <Card wide title="Timeline" note="Each mark is one action"><Timeline {...{ev,start,span,mark}}/></Card>
   <Card wide title="Attempts by task" note="In the order they happened"><Attempts {...{ev,tasks,mark}}/></Card>
   {!mail&&<Card title="Kinds of edits" note={totalKinds?plural(totalKinds,'edit'):null}>{totalKinds?<Split {...{kinds,total:totalKinds,mark}}/>:<None>No edits in this visit.</None>}</Card>}
   <Card title={mail?'Email actions':'Menus, toolbar and shortcuts'} note="Times used">{controls.length?<Ranked {...{rows:controls,mail,mark}}/>:<None>{mail?'No email actions in this visit.':'No menus or buttons used in this visit.'}</None>}</Card>
   <Card wide={!mail} title="Clicks and key presses" note="Counts only, never which keys"><Pace {...{ev,start,end,mark}}/></Card>
  </div>}<Tip tip={tip}/></section>;
}

function Timeline({ev,start,span,mark}){
 const W=1000,L=150,R=24,H=34,x=t=>L+(W-L-R)*(+new Date(t)-start)/span,ticks=Array.from({length:6},(_,i)=>start+span*i/5);
 return <svg className="viz-svg" viewBox={`0 0 ${W} ${LANES.length*H+30}`}>
  {ticks.map((t,i)=><g key={i}><line className="grid" x1={x(t)} x2={x(t)} y1="4" y2={LANES.length*H+4}/><text className="tick" x={x(t)} y={LANES.length*H+22} textAnchor={i===0?'start':i===5?'end':'middle'}>{span<6*MIN?new Date(t).toLocaleTimeString():clock(t)}</text></g>)}
  {LANES.map(([id,name,test],n)=>{const y=n*H+H/2+4;return <g key={id}><text className="lane" x="0" y={y+4}>{name}</text><line className="axis" x1={L} x2={W-R} y1={y} y2={y}/>
   {ev.filter(test).map(e=>{const p=x(e.at),pass=e.type==='task_passed';return <g key={e.id} {...mark('e:'+e.id,new Date(e.at).toLocaleTimeString(),e.text,o=>o.id===e.id)}><rect x={p-12} y={y-14} width="24" height="28" fill="transparent"/>{id==='results'?<Result x={p} y={y} pass={pass}/>:<circle className="dot" cx={p} cy={y} r="5"/>}</g>})}</g>})}
 </svg>;
}
const Result=({x,y,pass})=><g className={pass?'pass':'miss'}><circle className="ring" cx={x} cy={y} r="8"/>{pass?<path d={`M${x-3.5} ${y}l2.6 2.8 4.6-5.4`}/>:<path d={`M${x-2.8} ${y-2.8}l5.6 5.6m0-5.6l-5.6 5.6`}/>}</g>;
function Attempts({ev,tasks,mark}){
 return <><ul className="viz-attempts">{tasks.map(t=>{const mine=ev.filter(e=>e.task_id===t.task_id),steps=mine.filter(e=>['task_passed','task_attempted','hint_shown'].includes(e.type));return <li key={t.task_id}>
  <button {...mark('t:'+t.task_id,t.title,plural(mine.filter(listed).length,'action'),e=>e.task_id===t.task_id)}>{t.title}</button><div className="track">{steps.length?steps.map(e=><span key={e.id} {...mark('e:'+e.id,new Date(e.at).toLocaleTimeString(),e.text,o=>o.id===e.id)}>{e.type==='hint_shown'?<i className="hint-mark">{e.meta?.level??'?'}</i>:<svg width="18" height="18"><Result x={9} y={9} pass={e.type==='task_passed'}/></svg>}</span>):<em>No attempts</em>}</div></li>})}</ul>
  <div className="viz-legend"><span><svg width="18" height="18"><Result x={9} y={9} pass/></svg>Correct</span><span><svg width="18" height="18"><Result x={9} y={9}/></svg>Not correct yet</span><span><i className="hint-mark">1</i>Hint and its level</span></div></>;
}
function Split({kinds,total,mark}){
 const parts=EDIT_KINDS.filter(([k])=>kinds.get(k));
 return <><div className="viz-split">{parts.map(([k,name,color,ink])=>{const n=kinds.get(k),share=Math.round(100*n/total),m=mark('k:'+k,name,`${plural(n,'edit')}, ${share}%`,e=>e.type==='sheet_edit'&&editKind(e.meta??{})===k);return <button key={k} {...m} style={{flexGrow:n,background:`var(${color})`,color:ink}}>{share>=14?share+'%':''}</button>})}</div>
  <div className="viz-legend">{parts.map(([k,name,color])=><span key={k}><i className="swatch" style={{background:`var(${color})`}}/>{name}</span>)}</div></>;
}
function Ranked({rows,mail,mark}){
 const [more,setMore]=useState(false),max=rows[0][1],shown=more?rows:rows.slice(0,8);
 return <><ul className="viz-bars">{shown.map(([name,n])=><li key={name}><button {...mark('u:'+name,name,plural(n,'time'),e=>mail?e.type==='sheet_edit'&&e.text===name:isUi(e)&&e.meta?.name===name)}><span className="name">{name}</span><span className="bar-area"><i style={{width:`calc((100% - 34px)*${n/max})`}}/><b>{n}</b></span></button></li>)}</ul>{rows.length>8&&<button className="text-button" onClick={()=>setMore(!more)}>{more?'Show fewer':`Show all ${rows.length}`}</button>}</>;
}
function Pace({ev,start,end,mark}){
 const size=[1,2,5,10,30,60,1440].map(m=>m*MIN).find(s=>(end-start)/s<=24)??1440*MIN,first=Math.floor(start/size)*size,n=Math.floor((end-first)/size)+1,bins=Array.from({length:n},(_,i)=>({t:first+i*size,clicks:0,keys:0}));
 for(const e of ev.filter(isInput)){const b=bins[Math.floor((+new Date(e.at)-first)/size)];if(b){b.clicks+=e.meta.clicks??0;b.keys+=e.meta.keys??0}}
 if(!bins.some(b=>b.clicks||b.keys))return <None>No clicks or key presses recorded in this visit.</None>;
 const W=440,H=74,L=34,w=(W-L)/n,bar=Math.min(24,w-2),nice=v=>{const p=10**Math.floor(Math.log10(v));return [1,2,5,10].map(k=>k*p).find(k=>k>=v)};
 // Two small charts, because the scales differ.
 return <div className="viz-pace">{[['clicks','Clicks'],['keys','Key presses']].map(([k,name])=>{const top=nice(Math.max(1,...bins.map(b=>b[k])));return <div key={k}><p>{name} per {size===MIN?'minute':size<60*MIN?size/MIN+' minutes':size===60*MIN?'hour':'day'}</p><svg className="viz-svg" viewBox={`0 0 ${W} ${H+24}`}><line className="grid" x1={L} x2={W} y1="6" y2="6"/><line className="axis" x1={L} x2={W} y1={H} y2={H}/><text className="tick" x={L-6} y="10" textAnchor="end">{top}</text><text className="tick" x={L-6} y={H+3} textAnchor="end">0</text>
  {bins.map((b,i)=>{const h=(H-6)*b[k]/top,x=L+i*w+(w-bar)/2;return b[k]>0&&<g key={b.t} {...mark(k+':'+b.t,`${name}, from ${clock(b.t)}`,String(b[k]),e=>{const t=+new Date(e.at);return t>=b.t&&t<b.t+size})}><rect x={L+i*w} y="0" width={w} height={H} fill="transparent"/><path className="col" d={`M${x} ${H}v${-Math.max(0,h-4)}q0 ${-Math.min(4,h)} ${Math.min(4,bar/2)} ${-Math.min(4,h)}h${bar-2*Math.min(4,bar/2)}q${Math.min(4,bar/2)} 0 ${Math.min(4,bar/2)} ${Math.min(4,h)}v${Math.max(0,h-4)}z`}/></g>})}
  <text className="tick" x={L} y={H+18}>{clock(bins[0].t)}</text>{n>1&&<text className="tick" x={W} y={H+18} textAnchor="end">{clock(bins.at(-1).t)}</text>}</svg></div>})}</div>;
}
function Tables({ev,mail,kinds,cells,controls,tasks}){
 const T=({name,head,rows})=>rows.length>0&&<div className="viz-card"><figcaption><b>{name}</b></figcaption><table className="results-table"><thead><tr>{head.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j}>{c}</td>)}</tr>)}</tbody></table></div>;
 const n=(id,type)=>ev.filter(e=>e.task_id===id&&e.type===type).length,input=ev.filter(isInput);
 return <div className="viz-grid"><T name="Attempts by task" head={['Task','Correct','Not correct','Hints']} rows={tasks.map(t=>[t.title,n(t.task_id,'task_passed'),n(t.task_id,'task_attempted'),n(t.task_id,'hint_shown')])}/>
  {!mail&&<T name="Kinds of edits" head={['Kind','Edits']} rows={EDIT_KINDS.filter(([k])=>kinds.get(k)).map(([k,l])=>[l,kinds.get(k)])}/>}{!mail&&<T name="Cells edited" head={['Cell','Edits']} rows={[...cells].sort((a,b)=>b[1]-a[1])}/>}<T name={mail?'Email actions':'Menus, toolbar and shortcuts'} head={['Name','Times']} rows={controls}/><T name="Clicks and key presses" head={['Time','Clicks','Key presses']} rows={input.map(e=>[new Date(e.at).toLocaleTimeString(),e.meta.clicks,e.meta.keys])}/></div>;
}
