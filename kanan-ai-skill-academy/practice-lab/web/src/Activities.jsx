import React,{useCallback,useEffect,useRef,useState} from 'react';
import {ActivityCharts,listed} from './ActivityCharts.jsx';
import {AgeLegend,LogList,SheetMap} from './SheetMap.jsx';
import {Icon} from './icons.jsx';
const column=i=>String.fromCharCode(65+i);

export function GoogleSetup(){return <div className="setup"><h3>Set up Google Sheets</h3><p>This is done once, by whoever runs this server.</p><ol>
 <li>Open <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer">Google Cloud Console</a>, create a project, and turn on the <b>Google Sheets API</b>.</li>
 <li>Under <b>Google Auth Platform</b>, choose External and add each student's Google account as a test user.</li>
 <li>Create a client of type <b>Web application</b> with this redirect URI: <code>http://127.0.0.1:4000/v1/oauth/google/callback</code></li>
 <li>Put the client ID and secret in the <code>.env</code> file as <code>GOOGLE_CLIENT_ID</code> and <code>GOOGLE_CLIENT_SECRET</code>.</li>
 <li>Restart the server and choose Connect Google here.</li></ol></div>}

// Real Google Sheets does not report clicks or menus, so that part needs the browser extension.
export function TrackerCard({call,me}){
 const [state,setState]=useState('missing');
 useEffect(()=>{let busy=false;const say=m=>window.postMessage({source:'academy-lab',...m},location.origin),hear=async e=>{
   if(e.source!==window||e.data?.source!=='academy-tracker'||e.data.type!=='ready')return;if(e.data.user===me.user_id)return setState('on');
   if(busy)return;busy=true;setState('linking');try{const k=await call('/v1/tracker/key',{method:'POST',json:{}});say({type:'pair',...k})}catch{setState('missing')}finally{busy=false}};
  window.addEventListener('message',hear);say({type:'hello'});const t=setInterval(()=>say({type:'hello'}),4000);return()=>{window.removeEventListener('message',hear);clearInterval(t)}},[call,me.user_id]);
 return <div className="connection-item"><div className="tool-icon"><Icon name="menu" size={22}/></div><div><h3>Click and menu tracking in Google Sheets</h3>{state==='on'?<p>On in this browser. A notice appears in the sheet while it is recording.</p>:state==='linking'?<p>Linking this browser…</p>:<><p>Install the Academy extension in Chrome or Edge to record menus, toolbar buttons, clicks and typing counts. Edits are tracked without it.</p><ol className="steps"><li>Open <code>chrome://extensions</code> and turn on <b>Developer mode</b>.</li><li>Choose <b>Load unpacked</b> and select the <code>extension</code> folder inside the lab's folder.</li><li>Come back here and refresh this page.</li></ol></>}</div></div>;
}

export function GmailCard({me,busy,onConnect,onDisconnect}){
 const [sure,setSure]=useState(false);
 return <div className="connection-item gmail"><div className="tool-icon"><Icon name="mail" size={22}/></div><div><h3>Gmail (test accounts)</h3>{me.gmail_address?<p>Connected to <b>{me.gmail_address}</b></p>:<><p>Use a spare account, not a personal one. The lab can read its mail and add practice emails. It cannot send, change or delete anything.</p><label className="sure"><input type="checkbox" checked={sure} onChange={e=>setSure(e.target.checked)}/> This is a test account with no private email</label></>}</div>{me.gmail_address?<button className="secondary" disabled={busy} onClick={onDisconnect}>Disconnect</button>:<button className="primary" disabled={busy||!sure||!me.allowed} onClick={onConnect}>Connect Gmail</button>}</div>;
}

export function Launch({initial=null,call,me,mode,setMode,busy,onStart,onConnect,onSetup}){
 const [list,setList]=useState(null),[chosen,setChosen]=useState(initial),[error,setError]=useState('');
 useEffect(()=>{let on=true;call('/v1/activities').then(r=>on&&setList(r.activities.filter(a=>!a.archived))).catch(e=>on&&setError(e.message));return()=>{on=false}},[call]);
 const isMail=chosen==='mail',google=me.google_available,off='Not set up yet';
 const modes=isMail?[['interactive','Practise here','A practice mailbox inside this page',true],['gmail','Real Gmail',google?'For test accounts':off,google]]:[['interactive','Practise here','A spreadsheet inside this page',true],['official','Google Sheets',google?'Your own file in Google Sheets':off,google],...(me.remote_available?[['remote','Remote browser','Google Sheets in a private viewer',true]]:[])];
 const where=modes.some(([id,,,on])=>id===mode&&on)?mode:'interactive';
 return <section className="panel launch"><h2>Choose an activity</h2><p>Your work is checked as you go, with hints if you get stuck.</p>{error&&<div className="alert error">{error}</div>}
  <div className="activity-list">{(list??[]).map(a=><button key={a.id??'builtin'} className={'activity-card '+(chosen===a.id?'chosen':'')} aria-pressed={chosen===a.id} onClick={()=>setChosen(a.id)}><b>{a.title}</b><small>{a.tasks.length} {a.tasks.length===1?'task':'tasks'}: {a.tasks.map(t=>t.title).join(', ')}</small></button>)}</div>
  <h3>Where do you want to work?</h3><div className="mode-options">{modes.map(([id,label,note,on])=><label key={id} className={(where===id?'chosen ':'')+(on?'':'off')}><input type="radio" name="mode" disabled={!on} checked={where===id} onChange={()=>setMode(id)}/><div><b>{label}</b><small>{note}</small></div></label>)}{!me.google_available&&<button className="text-button" onClick={onSetup}>How to set up Google Sheets</button>}</div>
  {where==='gmail'&&!me.gmail_address?<button className="primary" onClick={onSetup}>Connect a Gmail test account</button>:where!=='official'||me.google_connected?<button className="primary" disabled={!!busy||!list} onClick={()=>onStart(chosen,where)}>{busy==='start'?({official:'Creating your Google Sheet…',gmail:'Adding practice emails…'}[where]??'Preparing your workspace…'):'Start activity'}</button>:<button className="primary" disabled={!!busy} onClick={onConnect}>Connect Google to start</button>}
 </section>;
}

export function Analytics({call,picked,setPicked,current,onOpen,busy,ui:{Badge,fmtMs,words}}){
 const [sessions,setSessions]=useState(null),[data,setData]=useState(null),[log,setLog]=useState([]),[filter,setFilterState]=useState(null),listRef=useRef(null),[error,setError]=useState('');
 const id=picked??current??sessions?.[0]?.id;
 useEffect(()=>{let on=true;const load=()=>call('/v1/sessions').then(r=>on&&setSessions(r.sessions)).catch(e=>on&&setError(e.message));void load();const t=setInterval(load,10000);return()=>{on=false;clearInterval(t)}},[call]);
 useEffect(()=>{if(!id)return;let on=true;setData(null);setLog([]);setFilterState(null);const load=()=>{call('/v1/sessions/'+id+'/timeline').then(r=>on&&setLog(r.events)).catch(()=>{});return call('/v1/sessions/'+id+'/analytics').then(r=>on&&setData(r)).catch(e=>on&&setError(e.message))};void load();const t=setInterval(load,3000);return()=>{on=false;clearInterval(t)}},[id,call]);
 const setFilter=f=>{setFilterState(f);if(f)setTimeout(()=>listRef.current?.scrollIntoView({block:'start',behavior:'smooth'}),50)};
 const inScope=e=>!filter?.scope||(+new Date(e.at)>=filter.scope[0]&&+new Date(e.at)<=filter.scope[1]),shown=filter?log.filter(e=>inScope(e)&&filter.test(e)):log.filter(listed).slice(0,200),only=filter&&new Set(shown.map(e=>e.task_id).filter(Boolean)),goTask=only?.size===1?[...only][0]:null;
 if(sessions&&!sessions.length)return <section className="panel empty"><h2>No activity yet</h2><p>Start an activity and your results will appear here.</p></section>;
 const title=t=>data?.tasks.find(x=>x.task_id===t)?.title??t,can=data&&data.mode!=='remote'&&!['failed','review','provisioning'].includes(data.session_status);
 // The whole row is clickable; the button inside it serves keyboard and screen-reader users.
 const row=(key,task,first,cells)=><tr key={key} className={can?'go':''} onClick={()=>can&&!busy&&onOpen(id,task)}><td>{can?<button className="row-link" disabled={busy} onClick={e=>{e.stopPropagation();onOpen(id,task)}}>{first}</button>:first}</td>{cells.map((c,i)=><td key={i}>{c}</td>)}<td className="go-arrow" aria-hidden="true">{can?'›':''}</td></tr>;
 return <div className="analytics">{error&&<div className="alert error">{error}</div>}
  {sessions?.length>1&&<section className="panel pad"><header className="card-head"><h2>Your activities</h2></header><div className="activity-list">{sessions.map(s=><button key={s.id} className={'activity-card '+(s.id===id?'chosen':'')} aria-pressed={s.id===id} onClick={()=>setPicked(s.id)}><b>{s.title}</b><small>{s.passed} of {s.tasks.length} correct · {{official:'Google Sheets',gmail:'Gmail'}[s.mode]??'Practised here'}</small><small>{new Date(s.created_at).toLocaleString([],{dateStyle:'medium',timeStyle:'short'})}</small></button>)}</div></section>}
  <section className="panel pad"><div className="card-head"><div><h2>{data?.title??'Results'}</h2><p>{can?(data.session_status==='active'?'Choose a task to go to it.':'Choose a task to reopen your saved work at that point.'):''}</p></div><span className="tag">{data?.passed??0} / {data?.tasks.length??0} passed</span></div>
  <div className="table-wrap"><table className="results-table"><thead><tr><th>Task</th><th>Status</th><th>Score</th><th>Attempts</th><th>Est. time</th><th>Edits</th><th>Hints</th><th/></tr></thead><tbody>{(data?.tasks??[]).map(a=>row(a.task_id,a.task_id,a.title,[<Badge status={a.status}/>,a.score??'—',a.attempts,fmtMs(a.active_ms),a.edits,a.hints]))}</tbody></table></div></section>
  {data?.sheet&&<SheetMap key={id} events={log} sheet={data.sheet} tasks={(sessions?.find(s=>s.id===id)?.tasks)??[]} onShow={setFilter}/>}
  <ActivityCharts log={log} tasks={data?.tasks??[]} app={sessions?.find(s=>s.id===id)?.app} filter={filter} setFilter={setFilter}/>
  <section className="panel pad" ref={listRef}><header className="card-head"><h2>What you did</h2><AgeLegend/></header>{filter&&<div className="log-filter" role="status"><b>{filter.label}: {shown.length} {shown.length===1?'action':'actions'}</b>{goTask&&can&&<button className="small primary" disabled={busy} onClick={()=>onOpen(id,goTask)}>Go to {title(goTask)}</button>}<button className="small secondary" onClick={()=>setFilter(null)}>Show everything</button></div>}
  {shown.length?<LogList events={shown} tasks={data?.tasks??[]} can={can} busy={busy} onOpen={t=>onOpen(id,t)}/>:<p>No recorded actions yet.</p>}</section>
  <section className="panel pad"><header className="card-head"><h2>Attempt history</h2></header>{data&&!data.attempts.length?<p>No attempts yet.</p>:<div className="table-wrap"><table className="results-table"><thead><tr><th>Task</th><th>Attempt</th><th>Checked</th><th>Result</th><th>Sync</th><th/></tr></thead><tbody>{(data?.attempts??[]).map(a=>row(a.attempt_id,a.task_id,title(a.task_id),[a.attempt_no,new Date(a.submitted_at).toLocaleTimeString(),<Badge status={a.status??'pending'}/>,a.grade_sync?words(a.grade_sync):'—']))}</tbody></table></div>}
  <p className="hinttext">An attempt is recorded when an answer is correct, or when a wrong answer is left in place. In Google Sheets and Gmail, actions and time are estimated by checking every few seconds. Grades are not yet sent to an external LMS.</p></section></div>;
}

const KINDS={formula:'Formula',value:'Typed answer',chart:'Chart',conditional:'Conditional formatting'};
const FUNCTIONS=['SUM','AVERAGE','MAX','MIN','COUNT','MEDIAN'],CHARTS=[['BAR','Bar'],['COLUMN','Column'],['LINE','Line'],['PIE','Pie']];
const CONDITIONS=[['NUMBER_GREATER','Greater than'],['NUMBER_GREATER_THAN_EQ','Greater than or equal to'],['NUMBER_LESS','Less than'],['NUMBER_LESS_THAN_EQ','Less than or equal to'],['NUMBER_EQ','Equal to']];
const EXAMPLE='Student\tScore\nAsha\t72\nBen\t58\nChen\t91\nDivya\t84\nEmeka\t65';
let serial=0;const blank=(kind='formula')=>({key:++serial,kind,cell:'',function:'SUM',range:'',chartType:'BAR',condition:'NUMBER_GREATER',threshold:'',expected:'',title:'',instructions:'',hint:''});
export function Builder({call}){
 const [title,setTitle]=useState(''),[text,setText]=useState(EXAMPLE),[tasks,setTasks]=useState(()=>[blank()]),[own,setOwn]=useState([]),[busy,setBusy]=useState(false),[error,setError]=useState(''),[done,setDone]=useState('');
 const load=useCallback(()=>call('/v1/activities').then(r=>setOwn(r.activities.filter(a=>a.mine))).catch(e=>setError(e.message)),[call]);useEffect(()=>{void load()},[load]);
 const data=text.replace(/\r/g,'').replace(/\n+$/,'').split('\n').map(l=>l.split('\t').map(c=>c.trim())),width=Math.max(...data.map(r=>r.length));
 const set=(key,name,value)=>setTasks(ts=>ts.map(t=>t.key===key?{...t,[name]:value}:t));
 const field=(t,name,label,placeholder)=><label>{label}<input value={t[name]} placeholder={placeholder} onChange={e=>set(t.key,name,e.target.value)}/></label>;
 const pick=(t,name,label,options)=><label>{label}<select value={t[name]} onChange={e=>set(t.key,name,e.target.value)}>{options.map(o=>{const [v,n]=Array.isArray(o)?o:[o,o];return <option key={v} value={v}>{n}</option>})}</select></label>;
 async function run(fn){setBusy(true);setError('');setDone('');try{await fn();await load()}catch(e){setError(e.message)}finally{setBusy(false)}}
 const publish=()=>run(async()=>{const r=await call('/v1/activities',{method:'POST',json:{title,data,tasks}});setDone(`"${r.title}" is published. Students can choose it now.`);setTitle('');setTasks([blank()])});
 const last=data.length,answer=column(Math.min(width+1,14)),end=column(Math.min(1,width-1))+last;
 return <><section className="panel builder"><label>Activity title<input value={title} maxLength={100} placeholder="Class test scores" onChange={e=>setTitle(e.target.value)}/></label>
  <label>Practice data (copy cells from any spreadsheet and paste them here, headers first)<textarea rows={7} value={text} onChange={e=>setText(e.target.value)}/></label>
  <div className="preview"><table><tbody><tr><th/>{Array.from({length:width},(_,i)=><th key={i}>{column(i)}</th>)}</tr>{data.slice(0,50).map((r,y)=><tr key={y}><th>{y+1}</th>{Array.from({length:width},(_,x)=><td key={x}>{r[x]??''}</td>)}</tr>)}</tbody></table></div>
  <h3>Tasks</h3>{tasks.map((t,i)=><div className="task-edit" key={t.key}><header><b>Task {i+1}</b>{tasks.length>1&&<button className="small danger" onClick={()=>setTasks(tasks.filter(x=>x!==t))}>Remove</button>}</header>
   <div className="fields">{pick(t,'kind','Type',Object.entries(KINDS))}
    {(t.kind==='formula'||t.kind==='value')&&field(t,'cell','Answer cell',answer+(i+2))}
    {t.kind==='formula'&&pick(t,'function','Function',FUNCTIONS)}
    {t.kind==='chart'&&pick(t,'chartType','Chart type',CHARTS)}
    {t.kind!=='value'&&field(t,'range',t.kind==='chart'?'Data range, with headers':'Range',t.kind==='chart'?'A1:'+end:'B2:'+end)}
    {t.kind==='conditional'&&<>{pick(t,'condition','Condition',CONDITIONS)}{field(t,'threshold','Number','70')}</>}
    {t.kind==='value'&&field(t,'expected','Correct answer','Chen')}{field(t,'title','Task name (optional)','')}</div>
   <label>{t.kind==='value'?'Question':'Instructions (optional, written for you if empty)'}<textarea className="words" rows={2} value={t.instructions} onChange={e=>set(t.key,'instructions',e.target.value)}/></label>{field(t,'hint','Your own first hint (optional)','')}</div>)}
  <div className="inline"><button className="secondary" disabled={tasks.length>=12} onClick={()=>setTasks([...tasks,blank()])}>Add task</button><button className="primary" disabled={busy} onClick={publish}>{busy?'Publishing…':'Publish activity'}</button></div>
  {error&&<div className="alert error" role="alert">{error}</div>}{done&&<div className="alert info" role="status">{done}</div>}<p className="hinttext">Correct results for formulas are worked out for you. Published activities cannot be edited, so past results stay fair. To change one, hide it and publish a new version.</p></section>
  {own.length>0&&<section className="panel builder"><h2>Your activities</h2><div>{own.map(a=><div className="own-row" key={a.id}><div><b>{a.title}</b><br/><small className="muted">{a.tasks.length} {a.tasks.length===1?'task':'tasks'}{a.archived?' · hidden':''}</small></div>{!a.archived&&<button className="small secondary" disabled={busy} onClick={()=>run(()=>call('/v1/activities/'+a.id+'/archive',{method:'POST',json:{}}))}>Hide from students</button>}</div>)}</div></section>}</>;
}
