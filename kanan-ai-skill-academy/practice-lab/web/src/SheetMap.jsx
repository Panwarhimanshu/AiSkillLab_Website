import React,{useEffect,useMemo,useState} from 'react';
import {AGES,ageOf,ago,plural} from './recency.js';
import {Icon} from './icons.jsx';
const GLYPH={formula:['ƒx','Formula'],value:['Aa','Value'],cleared:['–','Cleared'],style:['B','Formatting'],edit:['•','Edit']};
const kindOf=m=>m.kind==='style'?'style':GLYPH[m.how]?m.how:'edit',letter=i=>{let s='';for(i++;i>0;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s};
const place=a=>{const m=/^([A-Z]{1,2})(\d+)$/.exec(a);return m&&[[...m[1]].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)-1,+m[2]-1]};
export const AgeChip=({age})=><span className={'age '+age}><i/>{AGES.find(a=>a[0]===age)[1]}</span>;
export const AgeLegend=({counts})=><div className="age-legend">{AGES.map(([id,name,when])=><span key={id} className={'age '+id}><i/><b>{name}</b> {when}{counts&&<em>{counts[id]??0}</em>}</span>)}</div>;

// A copy of the student's sheet, coloured by how long ago each cell changed. It holds positions and kinds of change, never typed content.
export function SheetMap({events,sheet,tasks=[],onShow}){
 const [picked,setPicked]=useState(null),[more,setMore]=useState(false),now=Date.now();
 const {cells,objects}=useMemo(()=>{const cells=new Map(),objects=[];for(const e of events){if(e.type!=='sheet_edit')continue;const m=e.meta??{};if(m.cell&&['cell','style'].includes(m.kind)){if(!cells.has(m.cell))cells.set(m.cell,[]);cells.get(m.cell).push(e)}else if(['chart','format'].includes(m.kind))objects.push(e)}return {cells,objects}},[events]);
 const text=useMemo(()=>{const t=new Map();(sheet?.data??[]).forEach((r,y)=>r.forEach((v,x)=>t.set(letter(x)+(y+1),v)));for(const [y,x,v] of sheet?.cells??[])t.set(letter(x)+(y+1),v);return t},[sheet]);
 const targets=useMemo(()=>new Map(tasks.filter(t=>/^[A-Z]{1,2}\d+$/.test(t.target??'')).map(t=>[t.target,t.title])),[tasks]);
 const spots=[...cells.keys(),...text.keys(),...targets.keys()].map(place).filter(Boolean),cols=Math.min(26,Math.max(6,...spots.map(p=>p[0]+1))),last=Math.max(8,...spots.map(p=>p[1]+1)),rows=more?Math.min(last,200):Math.min(last,14);
 const counts={};for(const list of cells.values()){const a=ageOf(list[0].at,now);counts[a]=(counts[a]??0)+1}
 const history=picked?cells.get(picked)??[]:[];
 return <section className="panel sheet-map" aria-label="Tracked sheet"><header className="card-head"><div><h2>Tracked sheet</h2><p>Every changed cell, coloured by its latest change.</p></div><AgeLegend counts={counts}/></header>
  <div className="map-body"><div className="map-scroll"><table className="map"><thead><tr><th aria-label="Row"/>{Array.from({length:cols},(_,c)=><th key={c} scope="col">{letter(c)}</th>)}</tr></thead><tbody>{Array.from({length:rows},(_,r)=><tr key={r}><th scope="row">{r+1}</th>{Array.from({length:cols},(_,c)=>{
    const a=letter(c)+(r+1),list=cells.get(a),v=text.get(a);
    if(!list)return <td key={a} className={(r===0&&v!=null?'label ':'')+(typeof v==='number'?'num ':'')+(targets.has(a)?'target':'')} title={targets.get(a)??(typeof v==="string"?v:undefined)}>{typeof v==='number'?v.toLocaleString():v??''}</td>;
    const e=list[0],age=ageOf(e.at,now),[g,kind]=GLYPH[kindOf(e.meta)];
    return <td key={a} className="changed"><button className={'cell-mark '+age+(picked===a?' on':'')} aria-pressed={picked===a} aria-label={`Cell ${a}: ${plural(list.length,'edit')}, ${AGES.find(x=>x[0]===age)[1].toLowerCase()}, last ${ago(e.at,now)}`} title={`${kind}, ${ago(e.at,now)}`} onClick={()=>setPicked(picked===a?null:a)}><span>{v!=null?(typeof v==='number'?v.toLocaleString():v):kind}</span><b>{g}</b></button></td>})}</tr>)}</tbody></table>{last>14&&<button className="text-button" onClick={()=>setMore(!more)}>{more?'Show fewer rows':`Show all ${last} rows`}</button>}</div>
   <aside className="map-side" aria-live="polite">{picked&&history.length?<><h3>Cell {picked}</h3>{targets.has(picked)&&<p>{targets.get(picked)}</p>}<ol>{history.slice(0,6).map(e=><li key={e.id} className={ageOf(e.at,now)}><b>{e.text}</b><small>{ago(e.at,now)}</small></li>)}</ol>{onShow&&<button className="small secondary" onClick={()=>onShow({key:'c:'+picked,label:'Cell '+picked,test:e=>e.type==='sheet_edit'&&e.meta?.cell===picked})}>Show in activity log</button>}</>
    :<><h3>{cells.size?'Choose a coloured cell':'No changes yet'}</h3><p>{cells.size?'Its full history of changes appears here.':'Cells light up here a few seconds after they are edited.'}</p>{objects.length>0&&<><h4>Charts and rules</h4><ol>{objects.slice(0,4).map(e=><li key={e.id} className={ageOf(e.at,now)}><b>{e.text}</b><small>{ago(e.at,now)}</small></li>)}</ol></>}</>}</aside></div></section>;
}
// The same grid beside the work itself, refreshed while the student edits.
export function LiveMap({call,session,sheet}){
 const [events,setEvents]=useState([]);
 useEffect(()=>{let on=true,busy=false;const load=async()=>{if(busy)return;busy=true;try{const r=await call('/v1/sessions/'+session.id+'/timeline');if(on)setEvents(r.events)}catch{}finally{busy=false}};void load();const t=setInterval(load,4000);return()=>{on=false;clearInterval(t)}},[call,session.id]);
 return <SheetMap events={events} sheet={sheet} tasks={session.tasks}/>;
}
// Activity log rows, shared by analytics.
export function LogList({events,tasks,can,busy,onOpen}){
 const now=Date.now(),title=id=>tasks.find(t=>t.task_id===id)?.title;
 return <div className="log-table"><div className="log-head" aria-hidden="true"><span>When</span><span>Activity</span><span>Task</span><span>Age</span></div><ol className="log">{events.map(e=>{const age=ageOf(e.at,now);return <li key={e.id} className={e.type+' '+age}><time>{new Date(e.at).toLocaleTimeString()}</time><span className="what"><i><Icon name={{sheet_edit:'edit',ui_action:'menu',hint_shown:'hint',hint_requested:'hint',task_passed:'check',task_attempted:'miss'}[e.type]??'clock'} size={15}/></i>{e.task_id&&can?<button className="row-link" disabled={busy} onClick={()=>onOpen(e.task_id)}>{e.text}</button>:<span>{e.text}</span>}</span><span className="log-task">{title(e.task_id)??'—'}</span><AgeChip age={age}/></li>})}</ol></div>;
}
