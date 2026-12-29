// Runs inside the API, so validation needs no Submit click, operator or separate workflow tool.
import {createCoach} from './coach.mjs';
import {createExporter} from './xapi.mjs';
import {mailChanges} from './gmail.mjs';
// What changed in a Google Sheet between two reads: addresses and kinds, never contents.
const STYLES=[['textFormat.bold','Bold'],['textFormat.italic','Italic'],['textFormat.underline','Underline'],['textFormat.strikethrough','Strikethrough'],['textFormat.fontSize','Font size'],['textFormat.fontFamily','Font'],['textFormat.foregroundColor','Text colour'],['backgroundColor','Fill colour'],['numberFormat','Number format'],['horizontalAlignment','Alignment'],['wrapStrategy','Text wrapping'],['borders','Borders']];
const pick=(o,path)=>JSON.stringify(path.split('.').reduce((x,k)=>x?.[k],o)??null).replace(/^false$/,'null');
export function sheetChanges(before,after,sheetId){
 const flat=x=>{const s=x.sheets?.find(s=>s.properties?.sheetId===sheetId),cells={},styles={};for(const b of s?.data??[])(b.rowData??[]).forEach((row,r)=>(row.values??[]).forEach((v,c)=>{const at=String.fromCharCode(65+c+(b.startColumn??0))+(r+1+(b.startRow??0));if(v.userEnteredValue)cells[at]=v.userEnteredValue;if(v.userEnteredFormat)styles[at]=v.userEnteredFormat}));return {cells,styles,chart:JSON.stringify((s?.charts??[]).map(c=>c.spec)),format:JSON.stringify(s?.conditionalFormats??[])}};
 const a=flat(before),b=flat(after),keys=(x,y)=>[...new Set([...Object.keys(x),...Object.keys(y)])],out=keys(a.cells,b.cells).filter(k=>JSON.stringify(a.cells[k])!==JSON.stringify(b.cells[k])).slice(0,10).map(cell=>({kind:'cell',cell,how:!b.cells[cell]?'cleared':b.cells[cell].formulaValue!==undefined?'formula':'value'}));
 for(const [path,name] of STYLES){const hit=keys(a.styles,b.styles).filter(k=>pick(a.styles[k],path)!==pick(b.styles[k],path));if(hit.length)out.push({kind:'style',cell:hit[0],name,...(hit.length>1?{cells:hit.length}:{})})}
 if(a.chart!==b.chart)out.push({kind:'chart'});if(a.format!==b.format)out.push({kind:'format'});return out;
}
export function startAutomation({lab,cfg={},pollMs=5000,stepMs=1000}){
 const coaches=new Map(),shown=new Map(),reads=new Map(),working=new Map(),exporter=createExporter({lab,cfg});let busy=false,nextPoll=0,nextCare=0,stopped=false;
 // Each file is checked on its own, so one slow reply never delays other learners or the hints.
 async function step({wait=true}={}){
  if(busy||stopped)return;busy=true;
  try{
   const job=await lab.claim();if(job.job_id)await lab.run(job.job_id,job.lease_token);
   if(Date.now()>=nextCare){nextCare=Date.now()+5000;await lab.sync();await lab.maintenance()}
   if(Date.now()>=nextPoll){
    nextPoll=Date.now()+pollMs;const sheets=await lab.googleSessions(),open=[...sheets,...await lab.gmailSessions()],ids=new Set(open.map(s=>s.id));
    for(const id of coaches.keys())if(!ids.has(id)){coaches.delete(id);shown.delete(id);reads.delete(id)}
    for(const s of open){if(working.has(s.id))continue;const check=(async()=>{
     const isMail=s.mode==='gmail';
     if(!coaches.has(s.id))coaches.set(s.id,createCoach({session:s,lab}));const c=coaches.get(s.id);
     try{const old=reads.get(s.id),cache=old?.cache??new Map(),snap=isMail?await lab.gmailSnapshot(s,cache):await lab.googleSnapshot(s),at=Date.now(),edits=!old?[]:isMail?mailChanges(old.snap,snap):sheetChanges(old.snap,snap,s.sheet_id),focus=await c.feed(snap)??c.focus;
      for(const meta of edits)await lab.track(s.id,s.user_id,'sheet_edit',{task:s.activity.tasks.find(t=>t.target===meta.cell)?.id??focus,meta});
      // Google reports no typing time, so count the gap between edits, up to 15 seconds each.
      if(edits.length)await lab.track(s.id,s.user_id,'heartbeat',{task:focus,ms:Math.max(1000,Math.min(15000,at-(old.edited??at-pollMs)))});
      reads.set(s.id,{cache,snap,edited:edits.length?at:old?.edited});const v=c.view(),key=JSON.stringify([v.notice,v.tasks]);if(!isMail&&shown.get(s.id)!==key){await lab.googleProgress(s,v);shown.set(s.id,key)}}catch(e){console.error('Sheet check delayed:',e.code||e.name)}
    })().finally(()=>working.delete(s.id));working.set(s.id,check)}
    if(wait)await Promise.all(working.values());
   }
   for(const c of coaches.values())await c.tick();
   await exporter.step();
  }catch(e){console.error('Automation:',e.code||e.name)}finally{busy=false}
 }
 const timer=setInterval(()=>void step({wait:false}),stepMs);
 return {exporter,coach:id=>coaches.get(id),step,stop(){stopped=true;clearInterval(timer)}};
}
