// Watches one session: grades every change, records attempts and decides when to help.
import {builtin} from './tasks.mjs';
import {dataUnchanged,diagnose,gradeTask,ladder} from './hints.mjs';
export const IDLE_HINT_MS=[45000,90000,150000];
const settleMs=t=>['formula','value'].includes(t.rule.kind)?1500:6000; // let learners finish a chart or rule before it counts as an attempt
export function createCoach({session,lab,onUpdate=()=>{},now=Date.now}){
 const {id,user_id:user,spreadsheet_id,sheet_id}=session,{tasks,data,app}=session.activity??builtin,google=session.mode!=='interactive',byId=new Map(tasks.map(t=>[t.id,t]));
 const state=new Map(tasks.map(t=>[t.id,{passed:false,sig:'',recorded:'',feedback:null,level:0,fails:0,changedAt:0,grade:null}]));
 let focus=tasks[0].id,focusAt=now(),ready=false,chain=Promise.resolve(),notice=null;
 const next=()=>tasks.find(t=>!state.get(t.id).passed)?.id??focus;
 const view=()=>({focus,notice,complete:tasks.every(t=>state.get(t.id).passed),tasks:tasks.map(t=>{const s=state.get(t.id);return {task_id:t.id,status:s.passed?'passed':s.sig?'in_progress':'not_started',feedback:s.passed?null:s.feedback,hints:ladder(t,{google}).slice(0,s.level),more_hints:!s.passed&&s.level<3}})});
 const emit=()=>onUpdate(view());
 const serial=fn=>{const p=chain.then(fn);chain=p.catch(()=>{});return p};
 async function help(taskId,level,trigger){
  const s=state.get(taskId);if(s.passed||level<=s.level)return;
  s.level=Math.min(3,level);await lab.track(id,user,'hint_shown',{task:taskId,meta:{level:s.level,trigger}});
 }
 async function init(){for(const p of await lab.progress(id)){const s=state.get(p.task_id);if(s){s.passed=p.passed;s.fails=p.fails;}}focus=next();ready=true}
 const feed=snapshot=>serial(async()=>{
  if(!ready)await init();const before=focus;
  const sheet=app==='mail'?snapshot.mail:snapshot.sheets?.find(s=>s.properties?.sheetId===sheet_id);notice=null;let touched=null;
  if(app==='mail'){if(!Array.isArray(sheet?.messages))notice='The mailbox could not be read. Checking will retry.'}
  else if(!sheet||!Array.isArray(sheet.data)||snapshot.spreadsheetId!==spreadsheet_id)notice='The practice sheet could not be read. Checking will retry.';
  else if(!dataUnchanged(data,sheet))notice='The practice data has changed. Use Undo to restore it, and checking will continue.';
  if(notice)return emit();
  for(const t of tasks){
   const s=state.get(t.id);if(s.passed)continue;
   const d=diagnose(t,sheet),grade=gradeTask(t,d);
   if(grade.status==='passed'){
    const saved=await lab.recordCheck(id,user,t.id,grade);if(!saved)continue;
    touched??=t.id;Object.assign(s,{passed:true,feedback:null,sig:'ok'});await lab.track(id,user,'task_passed',{task:t.id});
    if(focus===t.id){focus=next();focusAt=now()}
    continue;
   }
   if(d.sig!==s.sig){if(d.sig)touched??=t.id;s.sig=d.sig;s.changedAt=now();if(focus===t.id||d.sig){if(d.sig&&focus!==t.id)focus=t.id;focusAt=now()}}
   s.feedback=d.text;s.grade=grade;
  }
  emit();return touched??before;
 });
 const tick=()=>serial(async()=>{
  if(!ready)return;const at=now();let changed=false;
  for(const [taskId,s] of state){
   if(s.passed||!s.sig||s.sig===s.recorded||s.sig.startsWith('moved:')||at-s.changedAt<settleMs(byId.get(taskId)))continue;
   s.recorded=s.sig;await lab.recordCheck(id,user,taskId,s.grade);await lab.track(id,user,'task_attempted',{task:taskId,meta:{check:s.grade.evidence.check}});s.fails++;await help(taskId,Math.min(3,s.fails),'mistake');changed=true;
  }
  const s=state.get(focus);
  if(!s.passed){const wanted=IDLE_HINT_MS.filter(ms=>at-focusAt>=ms).length;if(wanted>s.level){await help(focus,s.level+1,'stuck');changed=true}}
  if(changed)emit();
 });
 const act=({action,task})=>serial(async()=>{
  if(!ready)await init();
  if(byId.has(task)){if(task!==focus){focus=task;focusAt=now();await lab.track(id,user,'task_focus',{task})}
   if(action==='hint')await help(task,state.get(task).level+1,'asked')}
  emit();return view();
 });
 return {feed,tick,act,view,get focus(){return focus}};
}
