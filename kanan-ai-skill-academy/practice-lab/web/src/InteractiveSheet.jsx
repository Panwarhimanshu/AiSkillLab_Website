import React,{useEffect,useRef,useState} from 'react';
const mods=e=>(e.altKey?1:0)|(e.ctrlKey?2:0)|(e.metaKey?4:0)|(e.shiftKey?8:0);
const BUTTON=['left','middle','right'];
// Shows the server's headless browser and forwards input. It holds no answers or grades.
export default function InteractiveSheet({getUrl,onCoach,onEnded}){
 const canvas=useRef(null),box=useRef(null),keys=useRef(null),ws=useRef(null),handlers=useRef({});handlers.current={getUrl,onCoach,onEnded};
 const size=useRef({width:1100,height:640});const [state,setState]=useState('Opening your sheet…'),[retry,setRetry]=useState(0);
 const send=m=>{if(ws.current?.readyState===1)ws.current.send(JSON.stringify(m))};
 useEffect(()=>{
  let stop=false,timer,tries=0,busy=false,latest=null;
  const draw=async()=>{if(busy)return;busy=true;while(latest&&!stop){const b=latest;latest=null;try{const img=await createImageBitmap(b),c=canvas.current;if(c){if(c.width!==img.width||c.height!==img.height){c.width=img.width;c.height=img.height}c.getContext('2d').drawImage(img,0,0);setState('')}img.close()}catch{}}busy=false};
  const fit=()=>{const r=box.current?.getBoundingClientRect();if(r?.width)send({t:'size',w:Math.round(r.width),h:Math.round(r.height)})};
  async function open(){
   try{
    const url=await handlers.current.getUrl();if(stop)return;const s=new WebSocket(url);s.binaryType='blob';ws.current=s;
    s.onopen=()=>{tries=0;fit()};
    s.onmessage=e=>{
     if(typeof e.data!=='string'){latest=e.data;void draw();return}
     const m=JSON.parse(e.data);
     if(m.type==='coach')handlers.current.onCoach(m.coach);
     if(m.type==='size')size.current=m;
     if(m.type==='cursor'&&canvas.current)canvas.current.style.cursor=m.cursor;
     if(m.type==='clipboard'&&m.text)navigator.clipboard?.writeText(m.text).catch(()=>{});
    };
    s.onclose=e=>{if(stop||ws.current!==s)return;ws.current=null;if(e.code===4001)return setState('This sheet is open in another tab.');if(/ended/.test(e.reason)){setState(e.reason);return handlers.current.onEnded()}again()};
   }catch(e){if(stop)return;if(e.http===409||e.http===403){setState(e.message);handlers.current.onEnded();return}again()}
  }
  const again=()=>{if(++tries>8)return setState('The sheet could not be opened.');setState('Reconnecting. Your work is saved…');timer=setTimeout(open,Math.min(8000,800*tries))};
  let sizing;const ro=new ResizeObserver(()=>{clearTimeout(sizing);sizing=setTimeout(fit,200)});ro.observe(box.current);
  // Native listener: React's wheel handler is passive and cannot stop the page scrolling.
  const c=canvas.current,wheel=e=>{e.preventDefault();const p=at(e);send({t:'mouse',k:'wheel',...p,dx:e.deltaX,dy:e.deltaY,m:mods(e)})};c.addEventListener('wheel',wheel,{passive:false});
  void open();
  return()=>{stop=true;clearTimeout(timer);clearTimeout(sizing);ro.disconnect();c.removeEventListener('wheel',wheel);ws.current?.close();ws.current=null};
 },[retry]);
 const at=e=>{const r=canvas.current.getBoundingClientRect();return {x:Math.round((e.clientX-r.left)*size.current.width/r.width),y:Math.round((e.clientY-r.top)*size.current.height/r.height)}};
 const moving=useRef(null);
 const clicks=useRef({at:0,x:0,y:0,n:0});
 const down=e=>{e.preventDefault();keys.current?.focus({preventScroll:true});canvas.current.setPointerCapture(e.pointerId);const p=at(e),c=clicks.current,near=e.timeStamp-c.at<450&&Math.abs(p.x-c.x)<5&&Math.abs(p.y-c.y)<5;clicks.current={at:e.timeStamp,...p,n:near?Math.min(3,c.n+1):1};flush();send({t:'mouse',k:'down',...p,b:BUTTON[e.button]??'none',bs:e.buttons,c:clicks.current.n,m:mods(e)})};
 const up=e=>{flush();send({t:'mouse',k:'up',...at(e),b:BUTTON[e.button]??'none',bs:e.buttons,c:clicks.current.n,m:mods(e)})};
 const flush=()=>{if(moving.current){cancelAnimationFrame(moving.current.id);send(moving.current.m);moving.current=null}};
 const move=e=>{const m={t:'mouse',k:'move',...at(e),b:e.buttons&1?'left':'none',bs:e.buttons,c:0,m:mods(e)};if(moving.current){moving.current.m=m;return}moving.current={m,id:requestAnimationFrame(flush)}};
 function key(e,k){
  if(e.nativeEvent.isComposing||e.key==='Process'||e.key==='Dead')return;
  const cmd=e.ctrlKey||e.metaKey,l=e.key.toLowerCase();
  if(cmd&&!e.altKey&&l==='v')return; // the paste event supplies the text
  if(cmd&&!e.altKey&&(l==='c')){e.preventDefault();if(k==='down')send({t:'copy'});return}
  if(cmd&&!e.altKey&&/^[rtnwlpfsjo]$/.test(l))return; // leave browser shortcuts alone
  if(/^F(1|3|5|6|7|8|9|1\d)$/.test(e.key))return;
  e.preventDefault();send({t:'key',k,key:e.key,code:e.code,kc:e.keyCode,m:mods(e)});
 }
 return <div className="sheet-box" ref={box}>
  <canvas ref={canvas} aria-hidden="true" onPointerDown={down} onPointerUp={up} onPointerMove={move} onMouseDown={e=>e.preventDefault()} onContextMenu={e=>e.preventDefault()}/>
  <textarea ref={keys} className="sheet-keys" aria-label="Practice spreadsheet. Type here to edit the selected cell." autoCapitalize="off" autoCorrect="off" spellCheck="false" onKeyDown={e=>key(e,'down')} onKeyUp={e=>key(e,'up')} onPaste={e=>{e.preventDefault();send({t:'paste',text:e.clipboardData.getData('text/plain')})}} onCompositionEnd={e=>{send({t:'text',text:e.data});e.target.value=''}} onInput={e=>{if(!e.nativeEvent.isComposing){if(e.nativeEvent.data)send({t:'text',text:e.nativeEvent.data});e.target.value=''}}}/>
  {state&&<div className="sheet-state" role="status"><div className="spinner"/><p>{state}</p>{/another tab|could not/.test(state)&&<button className="small primary" onClick={()=>{setState('Opening your sheet…');setRetry(retry+1)}}>Use it here</button>}</div>}
 </div>;
}
export function Coach({tasks,coach,busy,act}){
 const focus=coach?.focus,i=Math.max(0,tasks.findIndex(t=>t.id===focus)),task=tasks[i],s=coach?.tasks[i],last=useRef(null);
 const done=coach?.tasks.filter(t=>t.status==='passed').length??0;
 useEffect(()=>{last.current?.scrollIntoView({block:'nearest',behavior:'smooth'})},[s?.hints.length,focus]);
 return <section className="panel task-panel"><div className="panel-header"><h2>Your tasks</h2><span className="tag">{done} of {tasks.length} done</span></div>
  <div className="task-list">{tasks.map((t,n)=>{const st=coach?.tasks[n]?.status??'not_started';return <button key={t.id} className={'task-row '+(n===i?'selected':'')} aria-current={n===i} onClick={()=>act('focus',t.id)}><span className={'task-number '+(st==='passed'?'done':'')}>{st==='passed'?'✓':n+1}</span><div><b>{t.title}</b><small>{st==='passed'?'Correct':st==='in_progress'?'In progress':t.target}</small></div></button>})}</div>
  <div className="task-details" aria-live="polite"><>{coach?.complete&&<div className="feedback success"><b>All tasks are correct.</b> Your results are recorded. Keep practising, or end the session.</div>}<h3>{task.title}</h3><p>{task.instructions}</p>
   {coach?.notice&&<div className="feedback warning">{coach.notice}</div>}
   {s?.status==='passed'&&<div className="feedback success">Correct. This task is recorded.</div>}
   {s?.feedback&&<div className="feedback warning">{s.feedback}</div>}
   {s?.hints.map((h,n)=><div className="hint" key={n} ref={n===s.hints.length-1?last:null}><b>Hint {n+1}</b> {h}</div>)}
   {s?.status!=='passed'&&(s?.more_hints??true)&&<button className="secondary full" disabled={busy||!coach} onClick={()=>act('hint',task.id)}>{s?.hints.length?'Give me more help':'Give me a hint'}</button>}
   <p className="hinttext">Your work is checked as you go. There is nothing to submit.</p></></div></section>;
}
