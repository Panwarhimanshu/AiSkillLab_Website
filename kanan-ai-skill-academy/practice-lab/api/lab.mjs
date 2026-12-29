import {randomUUID} from 'node:crypto';
import {check,Fault,hash,random,uuid} from './config.mjs';
import {one,many,S} from './db.mjs';
import {SCOPE,linkFor,ProviderError} from './google.mjs';
import {gradeSheets} from './sheets-validator.mjs';
import {builtin,taskIds,reasons} from './tasks.mjs';
import {buildActivity} from './activities.mjs';
import {mail} from './mail.mjs';
import {cleanAction,describeEvent} from './activity-log.mjs';
import {GMAIL_SCOPES} from './gmail.mjs';
const OPEN=['requested','provisioning','active','ending','review'];
const pending=['queued','running','retry'];
const q=(name)=>S+'.'+name;
const validId=x=>check(uuid(x),400,'INVALID_UUID');
const publicTask=({id,title,type,instructions,target})=>({id,title,type,instructions,target}); // never the rule or answer
const describe=(s,a)=>({id:s.id,assignment_id:s.assignment_id,title:a.title,app:a.app??'sheets',mode:s.mode,status:s.status,created_at:s.created_at,started_at:s.started_at,expires_at:s.expires_at,ended_at:s.ended_at,launch_url:s.mode==='interactive'?null:s.mode==='gmail'?'https://mail.google.com/mail/'+(s.address?'?authuser='+encodeURIComponent(s.address):''):linkFor(s),tasks:a.tasks.map(publicTask)});
const condActive=s=>s?.status==='active'&&new Date(s.expires_at)>new Date();
export function createLab({db,google,cfg}){
 const known=new Map();
 async function activityOf(s,c=db){
  if(s.app==='mail')return mail;const id=s.assignment_id;if(!id)return builtin;if(known.has(id))return known.get(id);
  const a=await one(c,'SELECT * FROM '+q('assignments')+' WHERE id=$1',[id]),rows=await many(c,'SELECT task_id,rubric FROM '+q('task_revisions')+' WHERE task_id=ANY($1::text[]) AND revision=1',[a.task_ids]);
  const value={id,title:a.title,data:a.data,cells:[],tasks:a.task_ids.map(t=>({id:t,...rows.find(r=>r.task_id===t).rubric}))};known.set(id,value);return value;
 }
 async function publicSession(s,c=db){if(!s)return null;if(s.mode==='gmail')s={...s,address:await gmailAddress(s.user_id,c)};return describe(s,await activityOf(s,c))}
 const gmail=(user,c=db)=>one(c,'SELECT * FROM '+q('gmail_connections')+" WHERE user_id=$1 AND status='active'",[user]);
 async function gmailAddress(user,c=db){const g=await gmail(user,c);return g?cfg.box.open(g.address_sealed):null}
 const withActivity=async s=>s&&{...s,activity:await activityOf(s)};
 async function instructor(user){const e=await entitled(user);check(e.instructor,403,'INSTRUCTOR_ONLY','Only instructors can do this.');}
 async function activities(user){
  const e=await entitled(user),rows=await many(db,'SELECT id,title,created_by,created_at,archived_at FROM '+q('assignments')+' WHERE archived_at IS NULL OR ($2 AND created_by=$1) ORDER BY created_at DESC LIMIT 100',[user,e.instructor]);
  const list=await Promise.all(rows.map(async r=>{const a=await activityOf({assignment_id:r.id});return {id:r.id,title:r.title,archived:!!r.archived_at,mine:r.created_by===user&&e.instructor,tasks:a.tasks.map(publicTask)}}));
  return [{id:null,title:builtin.title,archived:false,mine:false,tasks:builtin.tasks.map(publicTask)},{id:'mail',app:'mail',title:mail.title,archived:false,mine:false,tasks:mail.tasks.map(publicTask)},...list];
 }
 async function publish(user,input){
  await instructor(user);const a=buildActivity(input);
  const row=await db.tx(async c=>{for(const {id,...rubric} of a.tasks)await c.query('INSERT INTO '+q('task_revisions')+' (task_id,revision,title,rubric) VALUES($1,1,$2,$3)',[id,rubric.title,JSON.stringify(rubric)]);return one(c,'INSERT INTO '+q('assignments')+' (title,data,task_ids,created_by) VALUES($1,$2,$3,$4) RETURNING id',[a.title,JSON.stringify(a.data),a.tasks.map(t=>t.id),user])});
  return {id:row.id,title:a.title,tasks:a.tasks.map(publicTask)};
 }
 async function archive(user,id){validId(id);await instructor(user);check(await one(db,'UPDATE '+q('assignments')+' SET archived_at=COALESCE(archived_at,now()) WHERE id=$1 AND created_by=$2 RETURNING id',[id,user]),404,'ACTIVITY_NOT_FOUND');return {archived:true};}
 async function timeline(user,id){
  await entitled(user);const s=await owned(id,user),a=await activityOf(s),rows=await many(db,'SELECT event_id,task_id,event_type,metadata,received_at FROM '+q('events')+" WHERE session_id=$1 AND event_type<>'heartbeat' ORDER BY received_at DESC LIMIT 1500",[id]);
  return rows.flatMap(e=>{const d=describeEvent(e,a.tasks.find(t=>t.id===e.task_id)?.title);return d?[{id:e.event_id,at:e.received_at,task_id:e.task_id,type:e.event_type,text:d.text,meta:e.metadata}]:[]});
 }
 // Totals for the dashboard. Quarter-hour blocks let the browser group them by the learner's own calendar day.
 async function overview(user,{from,to}={}){
  await entitled(user);const date=v=>{if(v===undefined)return null;const d=new Date(typeof v==='string'?v:NaN);check(!Number.isNaN(+d),400,'INVALID_DATE');return d.toISOString()},a=date(from),b=date(to);
  const blocks=await many(db,"SELECT date_bin('15 minutes',received_at,TIMESTAMPTZ '2000-01-01 00:00:00+00') AS at,CASE WHEN event_type='sheet_edit' THEN 'edits' WHEN event_type='ui_action' AND metadata->>'g'<>'input' THEN 'controls' WHEN event_type IN ('task_passed','task_attempted') THEN 'results' WHEN event_type IN ('hint_shown','hint_requested') THEN 'hints' ELSE 'other' END AS kind,count(*)::int AS n,COALESCE(sum(active_ms),0)::float8 AS ms FROM "+q('events')+" WHERE user_id=$1 AND received_at>now()-interval '120 days' GROUP BY 1,2 ORDER BY 1",[user]);
  const passes=await one(db,"SELECT count(*)::int AS passed,count(*) FILTER (WHERE a.attempt_no=1)::int AS first_try FROM "+q('attempts')+' a JOIN '+q('results')+' r ON r.attempt_id=a.id JOIN '+q('sessions')+" s ON s.id=a.session_id WHERE s.user_id=$1 AND r.status='passed'",[user]);
  const rows=await many(db,'SELECT e.event_id,e.session_id,e.task_id,e.event_type,e.metadata,e.received_at,s.app,s.mode,s.assignment_id FROM '+q('events')+' e JOIN '+q('sessions')+" s ON s.id=e.session_id WHERE e.user_id=$1 AND e.event_type NOT IN ('heartbeat','viewer_connected','viewer_disconnected','task_focus') AND NOT (e.event_type='ui_action' AND e.metadata->>'g'='input') AND ($2::timestamptz IS NULL OR e.received_at>=$2::timestamptz) AND ($3::timestamptz IS NULL OR e.received_at<$3::timestamptz) ORDER BY e.received_at DESC LIMIT 40",[user,a,b]);
  const recent=await Promise.all(rows.map(async e=>{const act=await activityOf(e),d=describeEvent(e,act.tasks.find(t=>t.id===e.task_id)?.title);return d&&{id:e.event_id,at:e.received_at,session_id:e.session_id,task_id:e.task_id,type:e.event_type,text:d.text,activity:act.title,mode:e.mode}}));
  return {blocks,passed:passes.passed,first_try:passes.first_try,recent:recent.filter(Boolean)};
 }
 async function trackerKey(user){await entitled(user);const key=random();await db.query('DELETE FROM '+q('tracker_keys')+" WHERE user_id=$1 AND created_at<now()-interval '90 days'",[user]);await db.query('INSERT INTO '+q('tracker_keys')+' (key_hash,user_id) VALUES($1,$2)',[hash(key),user]);return {key,user}}
 // The browser tracker may only report on its own learner's open Google Sheets session, and only with consent.
 async function trackerSession(key,file){
  check(typeof key==='string'&&key.length<=100,401,'TRACKER_KEY');const k=await one(db,'SELECT user_id FROM '+q('tracker_keys')+' WHERE key_hash=$1',[hash(key)]);check(k,401,'TRACKER_KEY');
  if(typeof file!=='string'||file.length>120)return null;return one(db,'SELECT s.id,s.user_id FROM '+q('sessions')+' s JOIN '+q('entitlements')+' e ON '+allowed+" AND e.monitoring_allowed WHERE s.user_id=$1 AND s.spreadsheet_id=$2 AND s.mode='official' AND s.status='active' AND s.expires_at>now()",[k.user_id,file]);
 }
 async function trackerEvents(key,file,events,task){const s=await trackerSession(key,file);check(s,409,'SESSION_NOT_ACTIVE');const list=(Array.isArray(events)?events:[]).slice(0,41).map(cleanAction).filter(Boolean);for(const meta of list)await track(s.id,s.user_id,'ui_action',{task:task(s.id),meta});return {saved:list.length}}
 async function unexported(n){
  const rows=await many(db,'SELECT e.event_id,e.session_id,e.user_id,e.task_id,e.event_type,e.metadata,e.received_at,s.app,s.mode,s.assignment_id FROM '+q('events')+' e JOIN '+q('sessions')+" s ON s.id=e.session_id WHERE e.exported_at IS NULL AND e.event_type<>'heartbeat' ORDER BY e.received_at LIMIT $1",[n]);
  return Promise.all(rows.map(async e=>{const a=await activityOf(e);return {...e,activity_id:e.assignment_id,activity_title:a.title,task_title:a.tasks.find(t=>t.id===e.task_id)?.title}}));
 }
 async function markExported(ids){await db.query('UPDATE '+q('events')+' SET exported_at=now() WHERE event_id=ANY($1::uuid[])',[ids]);}
 async function pick(id,c=db){if(id==null||id==='mail')return null;validId(id);check(await one(c,'SELECT 1 FROM '+q('assignments')+' WHERE id=$1 AND archived_at IS NULL',[id]),404,'ACTIVITY_NOT_FOUND');return id;}
 async function entitlement(user,c=db){return one(c,'SELECT * FROM '+q('entitlements')+' WHERE user_id=$1',[user]);}
 async function entitled(user,c=db){const e=await entitlement(user,c);check(e?.allowed&&e.adult_test_participant&&e.notice_accepted_at,403,'LAB_ACCESS_DENIED','An approved adult test participant and acknowledged notice are required.');return e;}
 async function connection(user,c=db){return one(c,'SELECT * FROM '+q('google_connections')+' WHERE user_id=$1 AND status=\'active\'',[user]);}
 async function owned(id,user,c=db,lock=false){validId(id);const s=await one(c,'SELECT * FROM '+q('sessions')+' WHERE id=$1 AND user_id=$2'+(lock?' FOR UPDATE':''),[id,user]);check(s,404,'SESSION_NOT_FOUND');return s;}
 async function active(id,user,c=db,lock=false){const s=await owned(id,user,c,lock);check(condActive(s),409,'SESSION_NOT_ACTIVE');return s;}
 async function me(user){const e=await entitlement(user);return {user_id:user,allowed:!!(e?.allowed&&e.adult_test_participant&&e.notice_accepted_at),monitoring_allowed:!!e?.monitoring_allowed,policy_version:e?.policy_version??null,google_connected:!!await connection(user),google_available:cfg.googleReady!==false,gmail_address:await gmailAddress(user),instructor:!!e?.instructor,remote_available:cfg.remote&&!cfg.demo,demo:cfg.demo};}
 async function oauthStart(user,purpose='sheets'){
  check(['sheets','gmail'].includes(purpose),400,'INVALID_PURPOSE');
  check(cfg.googleReady!==false,400,'GOOGLE_NOT_CONFIGURED');
  await entitled(user);const state=random(),verifier=random(48),binding=random();
  await db.query('INSERT INTO '+q('oauth_states')+' (state_hash,user_id,verifier_sealed,browser_bind_hash,expires_at,purpose) VALUES($1,$2,$3,$4,now()+interval \'10 minutes\',$5)',[hash(state),user,cfg.box.seal(verifier),hash(binding),purpose]);
  return {authorization_url:purpose==='gmail'?google.authUrl(state,verifier,GMAIL_SCOPES,true):google.authUrl(state,verifier),binding};
 }
 async function oauthCallback({state,code,binding}){
  check(typeof state==='string'&&state.length<=100&&typeof code==='string'&&code.length<=2048&&typeof binding==='string',400,'OAUTH_INVALID');
  const row=await one(db,'DELETE FROM '+q('oauth_states')+' WHERE state_hash=$1 AND browser_bind_hash=$2 AND expires_at>now() RETURNING *',[hash(state),hash(binding)]);
  check(row,400,'OAUTH_STATE_EXPIRED');await entitled(row.user_id);
  if(row.purpose==='gmail'){
   try{
    const refresh=await google.exchange(code,cfg.box.open(row.verifier_sealed),GMAIL_SCOPES),address=await google.mail.profile(await google.access(refresh));check(address,502,'GMAIL_NO_ADDRESS');
    await db.query('INSERT INTO '+q('gmail_connections')+" (user_id,refresh_sealed,address_sealed,status) VALUES($1,$2,$3,'active') ON CONFLICT(user_id) DO UPDATE SET refresh_sealed=excluded.refresh_sealed,address_sealed=excluded.address_sealed,status='active',updated_at=clock_timestamp()",[row.user_id,cfg.box.seal(refresh),cfg.box.seal(address)]);
    return {purpose:'gmail',result:'connected'};
   }catch(e){console.error('Gmail connection:',e.code||e.name);return {purpose:'gmail',result:e.code==='GOOGLE_API_DISABLED'?'api_off':e.code==='GOOGLE_SCOPE_OR_REFRESH_MISSING'?'permission':'error'}}
  }
  const token=await google.exchange(code,cfg.box.open(row.verifier_sealed));
  await db.tx(async c=>{await entitled(row.user_id,c);await c.query('INSERT INTO '+q('google_connections')+' (user_id,refresh_sealed,key_version,scope,status) VALUES($1,$2,\'v1\',$3,\'active\') ON CONFLICT(user_id) DO UPDATE SET refresh_sealed=excluded.refresh_sealed,key_version=excluded.key_version,scope=excluded.scope,status=\'active\',updated_at=clock_timestamp()',[row.user_id,cfg.box.seal(token),SCOPE]);});
  return {purpose:'sheets',result:'connected'};
 }
 async function gmailDisconnect(user){
  const row=await db.tx(async c=>{const r=await one(c,'UPDATE '+q('gmail_connections')+" SET status='revoked',updated_at=clock_timestamp() WHERE user_id=$1 AND status='active' RETURNING refresh_sealed",[user]);await c.query('UPDATE '+q('sessions')+" SET status='ended',ended_at=now() WHERE user_id=$1 AND mode='gmail' AND status='active'",[user]);return r});
  if(!row)return {connected:false,provider_revoked:true};try{await google.revoke(cfg.box.open(row.refresh_sealed));return {connected:false,provider_revoked:true}}catch{return {connected:false,provider_revoked:false}}
 }
 async function startGmail(user,key){
  await entitled(user);const same=()=>one(db,'SELECT * FROM '+q('sessions')+' WHERE user_id=$1 AND idempotency_key=$2',[user,key]),old=await same();if(old){check(old.mode==='gmail',409,'IDEMPOTENCY_CONFLICT');return publicSession(old)}
  const g=await gmail(user);check(g,409,'GMAIL_NOT_CONNECTED');const id=randomUUID();let failure=null;
  try{await db.query('INSERT INTO '+q('sessions')+" (id,user_id,idempotency_key,mode,app,status) VALUES($1,$2,$3,'gmail','mail','provisioning')",[id,user,key])}catch(e){if(e.code!=='23505')throw e;const again=await same();if(again)return publicSession(again);throw new Fault(409,'SESSION_OR_SLOT_BUSY','Finish your open session first.')}
  try{
   const box=await google.mail.setup(await tokenFor('gmail:'+user,g.refresh_sealed),{address:cfg.box.open(g.address_sealed),session:id});await saveSheet(id,{gmail:box});
   await db.query('UPDATE '+q('sessions')+" SET status='active',spreadsheet_id=$2,sheet_id=1,started_at=now(),seeded_at=now(),expires_at=now()+interval '60 minutes' WHERE id=$1 AND status='provisioning'",[id,'gmail_'+id.replaceAll('-','')]);
  }catch(e){failure=e.code||'UNKNOWN';await gmailFault(user,g.refresh_sealed,e);await db.query('UPDATE '+q('sessions')+" SET status='failed' WHERE id=$1 AND status='provisioning'",[id])}
  return {...await publicSession(await owned(id,user)),failure};
 }
 async function gmailFault(user,sealed,e){tokens.delete('gmail:'+user);if(e.code==='GOOGLE_AUTH_REVOKED')await db.query('UPDATE '+q('gmail_connections')+" SET status='revoked' WHERE user_id=$1 AND refresh_sealed=$2",[user,sealed])}
 async function gmailSessions(){return many(db,'SELECT s.*,g.refresh_sealed FROM '+q('sessions')+' s JOIN '+q('entitlements')+' e ON '+allowed+' JOIN '+q('gmail_connections')+" g ON g.user_id=s.user_id AND g.status='active' WHERE s.mode='gmail' AND s.status='active' AND s.expires_at>now()").then(rows=>Promise.all(rows.map(withActivity)))}
 async function gmailSnapshot(s,cache){try{return await google.mail.read(await tokenFor('gmail:'+s.user_id,s.refresh_sealed),(await loadSheet(s.id)).gmail,cache)}catch(e){await gmailFault(s.user_id,s.refresh_sealed,e);throw e}}
 async function disconnect(user){
  const row=await db.tx(async c=>{const r=await one(c,'UPDATE '+q('google_connections')+' SET status=\'revoked\',updated_at=clock_timestamp() WHERE user_id=$1 AND status=\'active\' RETURNING refresh_sealed',[user]);await c.query('UPDATE '+q('sessions')+' SET status=CASE WHEN mode=\'remote\' THEN \'ending\' ELSE \'ended\' END,ended_at=CASE WHEN mode<>\'remote\' THEN now() ELSE ended_at END WHERE user_id=$1 AND status IN (\'requested\',\'provisioning\',\'active\',\'review\') AND mode IN (\'official\',\'remote\')',[user]);return r;});
  if(!row)return {connected:false,provider_revoked:true};
  try{await google.revoke(cfg.box.open(row.refresh_sealed));return {connected:false,provider_revoked:true}}catch{return {connected:false,provider_revoked:false}}
 }
 async function current(user){const s=await one(db,'SELECT * FROM '+q('sessions')+' WHERE user_id=$1 ORDER BY (status IN (\'requested\',\'provisioning\',\'active\',\'ending\',\'review\')) DESC,COALESCE(ended_at,created_at) DESC LIMIT 1',[user]);return publicSession(s);}

 async function history(user){
  await entitled(user);const rows=await many(db,'SELECT s.*,(SELECT count(DISTINCT a.task_id)::int FROM '+q('attempts')+' a JOIN '+q('results')+" r ON r.attempt_id=a.id AND r.status='passed' WHERE a.session_id=s.id) AS passed FROM "+q('sessions')+" s WHERE s.user_id=$1 AND s.status<>'failed' ORDER BY s.created_at DESC LIMIT 30",[user]);
  return Promise.all(rows.map(async s=>({...await publicSession(s),passed:s.passed})));
 }
 // Reopen saved work so finished tasks never have to be repeated. Any other open sheet is saved and closed first.
 async function resume(user,id){
  await entitled(user);const s=await owned(id,user);if(condActive(s))return {session:await publicSession(s),closed:null};
  check(['interactive','official','gmail'].includes(s.mode)&&['active','ended','expired'].includes(s.status)&&s.spreadsheet_id&&s.started_at,409,'CANNOT_REOPEN');
  if(s.mode==='official')check(await connection(user),409,'GOOGLE_NOT_CONNECTED');if(s.mode==='gmail')check(await gmail(user),409,'GMAIL_NOT_CONNECTED');
  return db.tx(async c=>{
   const other=await one(c,'SELECT * FROM '+q('sessions')+' WHERE user_id=$1 AND id<>$2 AND status IN (\'requested\',\'provisioning\',\'active\',\'ending\',\'review\') FOR UPDATE',[user,id]);
   if(other){check(other.status==='active'&&other.mode!=='remote',409,'SESSION_OR_SLOT_BUSY','Finish your open session first.');await c.query('UPDATE '+q('sessions')+" SET status='ended',ended_at=now() WHERE id=$1",[other.id])}
   const row=await one(c,'UPDATE '+q('sessions')+" SET status='active',ended_at=NULL,expires_at=now()+(CASE WHEN mode IN ('official','gmail') THEN 60 ELSE 30 END)*interval '1 minute' WHERE id=$1 RETURNING *",[id]);
   return {session:await publicSession(row,c),closed:other?.id??null};
  });
 }
 async function startInteractive(user,key,assignment){
  await entitled(user);const same=async()=>one(db,'SELECT * FROM '+q('sessions')+' WHERE user_id=$1 AND idempotency_key=$2',[user,key]);
  const old=await same();if(old){check(old.mode==='interactive',409,'IDEMPOTENCY_CONFLICT');return publicSession(old)}
  const id=randomUUID();
  try{return publicSession(await one(db,'INSERT INTO '+q('sessions')+" (id,user_id,idempotency_key,mode,status,spreadsheet_id,sheet_id,started_at,seeded_at,expires_at,assignment_id,app) VALUES($1,$2,$3,'interactive','active',$4,1,now(),now(),now()+interval '30 minutes',$5,$6) RETURNING *",[id,user,key,'lab_'+id.replaceAll('-',''),await pick(assignment),assignment==='mail'?'mail':'sheets']))}
  catch(e){if(e.code!=='23505')throw e;const again=await same();if(again?.mode==='interactive')return publicSession(again);throw new Fault(409,'SESSION_OR_SLOT_BUSY','Finish your open session first.')}
 }
 const allowed="e.user_id=s.user_id AND e.allowed AND e.adult_test_participant AND e.notice_accepted_at IS NOT NULL";
 async function sheetSession(id){return one(db,'SELECT s.* FROM '+q('sessions')+' s JOIN '+q('entitlements')+' e ON '+allowed+" WHERE s.id=$1 AND s.mode='interactive' AND s.status='active' AND s.expires_at>now()",[id]).then(withActivity);}
 async function loadSheet(id){return (await one(db,'SELECT state FROM '+q('sheet_states')+' WHERE session_id=$1',[id]))?.state??null;}
 async function saveSheet(id,state){const text=JSON.stringify(state);if(text.length>1500000)return false;await db.query('INSERT INTO '+q('sheet_states')+' (session_id,state) VALUES($1,$2) ON CONFLICT(session_id) DO UPDATE SET state=excluded.state,updated_at=now()',[id,text]);return true;}
 async function consumeSheetTicket(id,ticket){
  if(!uuid(id)||typeof ticket!=='string'||ticket.length>100)return null;
  const t=await one(db,'UPDATE '+q('viewer_tickets')+' SET used_at=now() WHERE ticket_hash=$1 AND session_id=$2 AND used_at IS NULL AND expires_at>now() RETURNING session_id',[hash(ticket),id]);return t?sheetSession(id):null;
 }
 // Automatic checks share the attempts, results and grade outbox tables with queued jobs.
 async function recordCheck(id,user,task,grade){
  if(!['passed','failed'].includes(grade?.status))return false;
  return db.tx(async c=>{
   await active(id,user,c,true);await entitled(user,c);
   const p=await one(c,'SELECT count(*)::int AS n,COALESCE(bool_or(r.status=\'passed\'),false) AS passed FROM '+q('attempts')+' a LEFT JOIN '+q('results')+' r ON r.attempt_id=a.id WHERE a.session_id=$1 AND a.task_id=$2',[id,task]);
   if(p.passed)return true;if(grade.status==='failed'&&p.n>=50)return false;
   const a=await one(c,'INSERT INTO '+q('attempts')+' (session_id,user_id,task_id,rubric_revision,attempt_no,idempotency_key) VALUES($1,$2,$3,1,$4,$5) RETURNING id AS attempt_id,rubric_revision',[id,user,task,p.n+1,randomUUID()]);
   const j=await one(c,'INSERT INTO '+q('validation_jobs')+' (attempt_id) VALUES($1) RETURNING id',[a.attempt_id]);
   await finalize(c,{...a,...j},{...grade,evidence_read_at:new Date()},'completed');return true;
  });
 }
 async function progress(id){return many(db,'SELECT a.task_id,bool_or(r.status=\'passed\') AS passed,count(*) FILTER (WHERE r.status=\'failed\')::int AS fails FROM '+q('attempts')+' a JOIN '+q('results')+' r ON r.attempt_id=a.id WHERE a.session_id=$1 GROUP BY a.task_id',[id]);}
 async function track(id,user,type,{task=null,ms=0,meta={}}={}){const e=await entitlement(user);if(e?.allowed&&e.monitoring_allowed)await db.query('INSERT INTO '+q('events')+' (event_id,session_id,user_id,task_id,event_type,active_ms,metadata) VALUES($1,$2,$3,$4,$5,$6,$7) ON CONFLICT DO NOTHING',[randomUUID(),id,user,task,type,ms,JSON.stringify(meta)]);}
 async function googleSessions(){return many(db,'SELECT s.*,g.refresh_sealed FROM '+q('sessions')+' s JOIN '+q('entitlements')+' e ON '+allowed+' JOIN '+q('google_connections')+" g ON g.user_id=s.user_id AND g.status='active' WHERE s.mode IN ('official','remote') AND s.status='active' AND s.seeded_at IS NOT NULL AND s.expires_at>now()").then(rows=>Promise.all(rows.map(withActivity)));}
 const tokens=new Map();
 async function tokenFor(key,sealed){
  let t=tokens.get(key);if(!t||t.sealed!==sealed||t.until<Date.now()){t={sealed,until:Date.now()+40*60000,value:await google.access(cfg.box.open(sealed))};tokens.set(key,t)}return t.value;
 }
 const googleToken=s=>tokenFor(s.user_id,s.refresh_sealed);
 async function googleSnapshot(s){
  try{return await google.snapshot(await googleToken(s),s.spreadsheet_id,'Practice!A1:O60')}catch(e){tokens.delete(s.user_id);if(e.code==='GOOGLE_AUTH_REVOKED')await db.query('UPDATE '+q('google_connections')+" SET status='revoked' WHERE user_id=$1 AND refresh_sealed=$2",[s.user_id,s.refresh_sealed]);throw e}
 }
 // Shows results and hints inside the learner's own file. Files made before this feature have no Tasks tab.
 async function googleProgress(s,view){await google.writeTasks?.(await googleToken(s),s.spreadsheet_id,s.activity,view);}
 async function start(user,mode,key,assignment=null){
  validId(key);check(['interactive','official','remote','gmail'].includes(mode),400,'INVALID_MODE');if(mode==='gmail'){check(assignment==='mail',400,'GMAIL_MAIL_ONLY','Gmail is for the email activity.');check(cfg.googleReady!==false,400,'GOOGLE_NOT_CONFIGURED');return startGmail(user,key)}if(mode==='interactive')return startInteractive(user,key,assignment);check(assignment!=='mail',400,'MAIL_PRACTICE_ONLY','Email practice opens inside the lab.');check(cfg.googleReady!==false,400,'GOOGLE_NOT_CONFIGURED');check(mode!=='remote'||cfg.remote,403,'REMOTE_NOT_APPROVED');
  const e=await entitled(user),conn=await connection(user);check(conn,409,'GOOGLE_NOT_CONNECTED');
  let session;
  try{session=await db.tx(async c=>{
   const old=await one(c,'SELECT * FROM '+q('sessions')+' WHERE user_id=$1 AND idempotency_key=$2',[user,key]);if(old){check(old.mode===mode,409,'IDEMPOTENCY_CONFLICT');return {row:old,new:false}}
   const row=await one(c,'INSERT INTO '+q('sessions')+' (user_id,idempotency_key,mode,status,assignment_id) VALUES($1,$2,$3,\'provisioning\',$4) RETURNING *',[user,key,mode,await pick(assignment,c)]);return {row,new:true};
  });}catch(err){if(err.code==='23505'){const old=await one(db,'SELECT * FROM '+q('sessions')+' WHERE user_id=$1 AND idempotency_key=$2',[user,key]);if(old&&old.mode===mode)return publicSession(old);throw new Fault(409,'SESSION_OR_SLOT_BUSY','An open session or remote slot already exists. End or reconcile it first.')}throw err}
  if(!session.new)return publicSession(session.row);
  const id=session.row.id,activity=await activityOf(session.row);
  let createCalled=false,failure=null;
  try{
   const token=await google.access(cfg.box.open(conn.refresh_sealed));
   createCalled=true;const resource=await google.create(token,id,activity);
   // Save assignment BEFORE seeding. If transition was cancelled, retain resource identity for reconciliation.
   await db.query('UPDATE '+q('sessions')+' SET spreadsheet_id=$2,sheet_id=$3 WHERE id=$1 AND spreadsheet_id IS NULL',[id,resource.spreadsheetId,resource.sheetId]);
   const row=await owned(id,user);
   check(row.status==='provisioning',409,'SESSION_CANCELLED');
   await google.seed(token,resource.spreadsheetId,activity);
   // Explicitly record confirmed seed before readiness: migration adds seeded_at.
   await db.query('UPDATE '+q('sessions')+' SET seeded_at=now() WHERE id=$1 AND status=\'provisioning\'',[id]);
   await entitled(user);check(await connection(user),409,'GOOGLE_NOT_CONNECTED');
   if(mode==='official')await db.query('UPDATE '+q('sessions')+' SET status=\'active\',started_at=now(),expires_at=now()+interval \'60 minutes\' WHERE id=$1 AND status=\'provisioning\' AND seeded_at IS NOT NULL',[id]);
  }catch(err){
   failure=err.code||'UNKNOWN';
   // A clear refusal (4xx) means no file was made, so the learner can simply try again.
   if(err instanceof ProviderError&&err.status>=400&&err.status<500&&!(await owned(id,user)).spreadsheet_id)createCalled=false;
   if(err.code==='GOOGLE_AUTH_REVOKED')await db.query('UPDATE '+q('google_connections')+' SET status=\'revoked\' WHERE user_id=$1 AND refresh_sealed=$2',[user,conn.refresh_sealed]);
   await db.query('UPDATE '+q('sessions')+' SET status=$2 WHERE id=$1 AND status=\'provisioning\'',[id,createCalled?'review':'failed']);
  }
  return {...await publicSession(await owned(id,user)),failure};
 }
 async function getSession(user,id){await entitled(user);return publicSession(await owned(id,user));}
 async function event(user,id,data){
  validId(data.event_id);check(['task_focus','hint_requested','submit_clicked','heartbeat'].includes(data.event_type),400,'INVALID_EVENT');
  check(data.task_id==null||(await activityOf(await owned(id,user))).tasks.some(t=>t.id===data.task_id),400,'INVALID_TASK');
  const e=await entitled(user);if(!e.monitoring_allowed)return {accepted:false,reason:'MONITORING_DISABLED'};
  return db.tx(async c=>{await active(id,user,c,true);let ms=0;
   if(data.event_type==='heartbeat'){
    if(data.visible!==true||!data.task_id)return {accepted:false,reason:'NOT_VISIBLE'};
    const last=await one(c,'SELECT received_at,task_id FROM '+q('events')+' WHERE session_id=$1 AND event_type=\'heartbeat\' ORDER BY received_at DESC LIMIT 1',[id]);
    if(last?.task_id===data.task_id){const d=Date.now()-new Date(last.received_at).getTime();if(d>=1000&&d<=30000)ms=Math.min(15000,d);}
   }
   const r=await c.query('INSERT INTO '+q('events')+' (event_id,session_id,user_id,task_id,event_type,active_ms) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING',[data.event_id,id,user,data.task_id??null,data.event_type,ms]);
   return {accepted:r.rowCount!==0};
  });
 }
 async function systemEvent(id,user,type){const e=await entitlement(user);if(e?.allowed&&e.monitoring_allowed)await db.query('INSERT INTO '+q('events')+' (event_id,session_id,user_id,event_type) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING',[randomUUID(),id,user,type]);}
 async function submit(user,id,task,key){
  validId(key);check(taskIds.has(task),400,'INVALID_TASK');await entitled(user);
  return db.tx(async c=>{
   await owned(id,user,c,true);
   const old=await one(c,'SELECT a.id AS attempt_id,a.task_id,j.id AS job_id FROM '+q('attempts')+' a JOIN '+q('validation_jobs')+' j ON j.attempt_id=a.id WHERE a.session_id=$1 AND a.idempotency_key=$2',[id,key]);if(old){check(old.task_id===task,409,'IDEMPOTENCY_CONFLICT');return {...old,status:'pending'}}
   const s=await active(id,user,c);check(s.mode!=='interactive'&&!s.assignment_id,409,'CHECKED_AUTOMATICALLY');await entitled(user,c);check(await connection(user,c),409,'GOOGLE_NOT_CONNECTED');
   const busy=await one(c,'SELECT 1 FROM '+q('attempts')+' a JOIN '+q('validation_jobs')+' j ON j.attempt_id=a.id WHERE a.session_id=$1 AND a.task_id=$2 AND j.status IN (\'queued\',\'running\',\'retry\')',[id,task]);check(!busy,409,'TASK_VALIDATION_PENDING');
   const n=await one(c,'SELECT count(*)::int AS n FROM '+q('attempts')+' WHERE session_id=$1 AND task_id=$2',[id,task]);check(n.n<20,429,'ATTEMPT_LIMIT');
   const a=await one(c,'INSERT INTO '+q('attempts')+' (session_id,user_id,task_id,rubric_revision,attempt_no,idempotency_key) VALUES($1,$2,$3,1,$4,$5) RETURNING id',[id,user,task,n.n+1,key]);
   const j=await one(c,'INSERT INTO '+q('validation_jobs')+' (attempt_id) VALUES($1) RETURNING id',[a.id]);
   return {attempt_id:a.id,job_id:j.id,status:'pending'};
  });
 }
 async function result(user,id){validId(id);await entitled(user);const a=await one(db,'SELECT a.id AS attempt_id,a.task_id,a.attempt_no,a.submitted_at,j.status AS job_status,j.run_count,r.status,r.score,r.reason_code,r.evidence,r.evidence_read_at FROM '+q('attempts')+' a JOIN '+q('validation_jobs')+' j ON j.attempt_id=a.id LEFT JOIN '+q('results')+' r ON r.attempt_id=a.id WHERE a.id=$1 AND a.user_id=$2',[id,user]);check(a,404,'ATTEMPT_NOT_FOUND');return {...a,status:a.status??'pending',feedback:reasons[a.reason_code]??(a.reason_code?'Validation unavailable; contact instructor.':'Waiting for assessment')};}
 async function analytics(user,id){
  await entitled(user);const s=await owned(id,user);
  const attempts=await many(db,'SELECT a.id AS attempt_id,a.task_id,a.attempt_no,a.submitted_at,j.status AS job_status,j.run_count,r.status,r.score,r.reason_code,r.evidence_read_at,o.status AS grade_sync FROM '+q('attempts')+' a JOIN '+q('validation_jobs')+' j ON j.attempt_id=a.id LEFT JOIN '+q('results')+' r ON r.attempt_id=a.id LEFT JOIN '+q('grade_outbox')+' o ON o.result_id=r.id WHERE a.session_id=$1 ORDER BY a.submitted_at DESC',[id]);
  const events=await many(db,'SELECT task_id,event_type,count(*)::int AS count,COALESCE(sum(active_ms),0)::int AS active_ms FROM '+q('events')+' WHERE session_id=$1 GROUP BY task_id,event_type',[id]);
  const activity=await activityOf(s),latest=activity.tasks.map(t=>{const a=attempts.find(a=>a.task_id===t.id);return {task_id:t.id,title:t.title,status:a?.status??(a?'pending':'not_started'),score:a?.score??null,attempts:attempts.filter(x=>x.task_id===t.id).length,feedback:reasons[a?.reason_code]??(a?.reason_code?'Instructor review required.':null),active_ms:events.filter(x=>x.task_id===t.id).reduce((sum,x)=>sum+x.active_ms,0),hints:events.filter(x=>x.task_id===t.id&&(x.event_type==='hint_requested'||x.event_type==='hint_shown')).reduce((sum,x)=>sum+x.count,0),edits:events.filter(x=>x.task_id===t.id&&x.event_type==='sheet_edit').reduce((sum,x)=>sum+x.count,0)}});
  return {session_id:id,title:activity.title,mode:s.mode,sheet:s.app==='mail'?null:{data:activity.data,cells:activity.cells??[]},session_status:condActive(s)?'active':s.status==='active'?'expired':s.status,tasks:latest,attempts,events,passed:latest.filter(t=>t.status==='passed').length,active_ms:events.reduce((sum,e)=>sum+e.active_ms,0),monitoring_allowed:(await entitlement(user))?.monitoring_allowed??false};
 }
 async function end(user,id){return db.tx(async c=>{const s=await owned(id,user,c,true);if(s.status==='review'&&s.mode==='official'){await c.query('UPDATE '+q('sessions')+" SET status='failed' WHERE id=$1",[id]);return publicSession(await owned(id,user,c),c)}if(s.status==='provisioning'&&s.mode==='official'){await c.query('UPDATE '+q('sessions')+" SET status='review' WHERE id=$1",[id]);return publicSession(await owned(id,user,c),c);}if(OPEN.includes(s.status)&&s.status!=='ending'){await c.query('UPDATE '+q('sessions')+' SET status=$2,ended_at=CASE WHEN $2=\'ended\' THEN now() ELSE ended_at END WHERE id=$1',[id,s.mode==='remote'?'ending':'ended']);}return publicSession(await owned(id,user,c),c);});}
 async function issueTicket(user,id){
  await entitled(user);if((await active(id,user)).mode==='interactive'){const ticket=random();await db.query('INSERT INTO '+q('viewer_tickets')+' (ticket_hash,session_id,user_id,expires_at) VALUES($1,$2,$3,now()+interval \'30 sec\')',[hash(ticket),id,user]);return {ws_url:cfg.api.replace(/^http/,'ws')+'/sheet/'+id+'?ticket='+encodeURIComponent(ticket),expires_in:30};}
  check(cfg.remote,403,'REMOTE_NOT_APPROVED');await entitled(user);const s=await active(id,user);check(s.mode==='remote'&&s.worker_ref,409,'REMOTE_NOT_READY');check(await connection(user),409,'GOOGLE_NOT_CONNECTED');
  const ticket=random();await db.query('INSERT INTO '+q('viewer_tickets')+' (ticket_hash,session_id,user_id,expires_at) VALUES($1,$2,$3,now()+interval \'30 sec\')',[hash(ticket),id,user]);
  return {ws_url:cfg.api.replace(/^http/,'ws')+'/viewer/'+id+'?ticket='+encodeURIComponent(ticket),expires_in:30};
 }
 async function consumeTicket(id,ticket){
  if(!cfg.remote||!uuid(id)||typeof ticket!=='string'||ticket.length>100)return null;
  return one(db,'UPDATE '+q('viewer_tickets')+' t SET used_at=now() FROM '+q('sessions')+' s,'+q('entitlements')+' e,'+q('google_connections')+' g WHERE t.ticket_hash=$1 AND t.session_id=$2 AND t.used_at IS NULL AND t.expires_at>now() AND s.id=t.session_id AND s.user_id=t.user_id AND s.status=\'active\' AND s.mode=\'remote\' AND s.worker_ref IS NOT NULL AND s.expires_at>now() AND e.user_id=t.user_id AND e.allowed AND e.adult_test_participant AND e.notice_accepted_at IS NOT NULL AND g.user_id=t.user_id AND g.status=\'active\' RETURNING t.session_id,t.user_id',[hash(ticket),id]);
 }
 async function viewerAllowed(id,user){const s=await one(db,'SELECT 1 FROM '+q('sessions')+' s JOIN '+q('entitlements')+' e ON e.user_id=s.user_id JOIN '+q('google_connections')+' g ON g.user_id=s.user_id WHERE s.id=$1 AND s.user_id=$2 AND s.mode=\'remote\' AND s.status=\'active\' AND s.expires_at>now() AND e.allowed AND e.adult_test_participant AND e.notice_accepted_at IS NOT NULL AND g.status=\'active\'',[id,user]);return !!s;}
 async function operatorSessions(){return many(db,'SELECT id,mode,status,spreadsheet_id,sheet_id,seeded_at,worker_ref,created_at,expires_at FROM '+q('sessions')+' WHERE status IN (\'provisioning\',\'active\',\'ending\',\'review\') ORDER BY created_at');}
 async function remoteReady(id,ref){validId(id);check(cfg.remote,403,'REMOTE_NOT_APPROVED');check(typeof ref==='string'&&/^[\w.-]{1,80}$/.test(ref),400,'INVALID_WORKER_REF');
  const s=await one(db,'UPDATE '+q('sessions')+' s SET status=\'active\',worker_ref=$2,started_at=now(),expires_at=now()+interval \'20 minutes\' FROM '+q('entitlements')+' e,'+q('google_connections')+' g WHERE s.id=$1 AND s.mode=\'remote\' AND s.status=\'provisioning\' AND s.seeded_at IS NOT NULL AND s.spreadsheet_id IS NOT NULL AND s.expires_at>now() AND e.user_id=s.user_id AND e.allowed AND e.adult_test_participant AND e.notice_accepted_at IS NOT NULL AND g.user_id=s.user_id AND g.status=\'active\' RETURNING s.*',[id,ref]);check(s,409,'REMOTE_SESSION_NOT_READY');return publicSession(s);
 }
 async function confirmCleanup(id,confirmed){validId(id);check(confirmed===true,400,'CLEANUP_CONFIRMATION_REQUIRED');const s=await one(db,'UPDATE '+q('sessions')+' SET status=CASE WHEN expires_at<=now() THEN \'expired\' ELSE \'ended\' END,ended_at=now() WHERE id=$1 AND mode=\'remote\' AND status IN (\'ending\',\'review\') RETURNING *',[id]);check(s,409,'REMOTE_CLEANUP_NOT_PENDING');return publicSession(s);}
 async function reconcile(id,confirmed){validId(id);check(confirmed===true,400,'RECONCILIATION_REQUIRED');const s=await one(db,'UPDATE '+q('sessions')+' SET status=\'failed\' WHERE id=$1 AND mode=\'official\' AND status=\'review\' RETURNING *',[id]);check(s,409,'NOT_IN_REVIEW');return publicSession(s);}
 async function maintenance(){
  const expired=await db.query('UPDATE '+q('sessions')+' SET status=CASE WHEN mode=\'remote\' THEN \'ending\' WHEN status=\'provisioning\' THEN \'review\' ELSE \'expired\' END,ended_at=CASE WHEN mode<>\'remote\' AND status<>\'provisioning\' THEN now() ELSE ended_at END WHERE expires_at<=now() AND status IN (\'active\',\'requested\',\'provisioning\')');
  await db.query('DELETE FROM '+q('oauth_states')+' WHERE expires_at<=now()');await db.query('DELETE FROM '+q('viewer_tickets')+' WHERE expires_at<=now()');
  // Revoke currently active sessions even if admin changes entitlement without calling the API.
  await db.query('UPDATE '+q('sessions')+' s SET status=CASE WHEN mode=\'remote\' THEN \'ending\' ELSE \'ended\' END,ended_at=CASE WHEN mode<>\'remote\' THEN now() ELSE ended_at END WHERE status=\'active\' AND NOT EXISTS (SELECT 1 FROM '+q('entitlements')+' e WHERE e.user_id=s.user_id AND e.allowed AND e.adult_test_participant AND e.notice_accepted_at IS NOT NULL)');
  return {expired:expired.rowCount??0};
 }
 async function finalize(c,j,grade,jobStatus){
  const r=await one(c,'INSERT INTO '+q('results')+' (attempt_id,rubric_revision,status,score,reason_code,evidence,evidence_read_at) VALUES($1,$2,$3,$4,$5,$6,$7) ON CONFLICT(attempt_id,rubric_revision) DO NOTHING RETURNING id',[j.attempt_id,j.rubric_revision,grade.status,grade.score,grade.reason_code,JSON.stringify(grade.evidence??{}),grade.evidence_read_at??null]);
  if(r&&['passed','failed'].includes(grade.status))await c.query('INSERT INTO '+q('grade_outbox')+' (result_id) VALUES($1) ON CONFLICT(result_id) DO NOTHING',[r.id]);
  await c.query('UPDATE '+q('validation_jobs')+' SET status=$2,lease_token=NULL,lease_until=NULL,error_code=$3 WHERE id=$1',[j.id,jobStatus,grade.status==='unavailable'?grade.reason_code:null]);return {status:jobStatus,result_status:grade.status};
 }
 async function claim(){return db.tx(async c=>{
  // Finalize one abandoned exhausted lease before claiming work; next poll handles more.
  const exhausted=await one(c,'SELECT j.*,a.rubric_revision FROM '+q('validation_jobs')+' j JOIN '+q('attempts')+' a ON a.id=j.attempt_id WHERE j.status=\'running\' AND j.lease_until<=now() AND j.run_count>=3 LIMIT 1 FOR UPDATE OF j SKIP LOCKED');
  if(exhausted)await finalize(c,exhausted,{status:'unavailable',score:null,reason_code:'ATTEMPT_EXHAUSTED'},'dead_letter');
  const job=await one(c,'WITH candidate AS (SELECT id FROM '+q('validation_jobs')+' WHERE run_count<3 AND ((status IN (\'queued\',\'retry\') AND next_run_at<=now()) OR (status=\'running\' AND lease_until<=now())) ORDER BY next_run_at,created_at LIMIT 1 FOR UPDATE SKIP LOCKED) UPDATE '+q('validation_jobs')+' j SET status=\'running\',run_count=run_count+1,lease_token=gen_random_uuid(),lease_until=now()+interval \'90 seconds\' FROM candidate c WHERE j.id=c.id RETURNING j.id AS job_id,j.lease_token,j.run_count');
  return job??{job_id:null};
 });}
 async function run(jobId,lease){
  validId(jobId);validId(lease);
  const job=await one(db,'SELECT j.*,a.user_id,a.task_id,a.rubric_revision,s.spreadsheet_id,s.sheet_id FROM '+q('validation_jobs')+' j JOIN '+q('attempts')+' a ON a.id=j.attempt_id JOIN '+q('sessions')+' s ON s.id=a.session_id WHERE j.id=$1',[jobId]);check(job,404,'JOB_NOT_FOUND');
  if(['completed','review','dead_letter'].includes(job.status))return {status:'already_applied'};
  check(job.status==='running'&&job.lease_token===lease&&new Date(job.lease_until)>new Date(),409,'STALE_LEASE');
  let grade,err,conn;
  try{
   await entitled(job.user_id);conn=await connection(job.user_id);check(conn,403,'POLICY_REVOKED');check(job.spreadsheet_id,409,'RESOURCE_MISSING');
   const token=await google.access(cfg.box.open(conn.refresh_sealed));const snapshot=await google.snapshot(token,job.spreadsheet_id);
   grade={...gradeSheets({taskId:job.task_id,spreadsheetId:job.spreadsheet_id,sheetId:job.sheet_id,snapshot}),evidence_read_at:new Date()};
  }catch(e){err=e;}
  return db.tx(async c=>{
   const locked=await one(c,'SELECT * FROM '+q('validation_jobs')+' WHERE id=$1 FOR UPDATE',[jobId]);if(['completed','review','dead_letter'].includes(locked.status))return {status:'already_applied'};
   check(locked.status==='running'&&locked.lease_token===lease&&new Date(locked.lease_until)>new Date(),409,'STALE_LEASE');
   const e=await entitlement(job.user_id,c),currentConn=await connection(job.user_id,c);
   if(!e?.allowed||!e.adult_test_participant||!e.notice_accepted_at||!currentConn||currentConn.refresh_sealed!==conn?.refresh_sealed)return finalize(c,job,{status:'unavailable',score:null,reason_code:'POLICY_REVOKED'},'dead_letter');
   if(err){
    const code=err instanceof ProviderError?err.code:err instanceof Fault?err.code:'VALIDATION_ERROR';
    if(code==='GOOGLE_AUTH_REVOKED')await c.query('UPDATE '+q('google_connections')+' SET status=\'revoked\' WHERE user_id=$1 AND refresh_sealed=$2',[job.user_id,conn.refresh_sealed]);
    if((err instanceof ProviderError&&err.retry)&&locked.run_count<3){const delay=Math.max(locked.run_count*3,err.retryAfter||0);await c.query('UPDATE '+q('validation_jobs')+' SET status=\'retry\',lease_token=NULL,lease_until=NULL,next_run_at=now()+($2::int*interval \'1 second\'),error_code=$3 WHERE id=$1',[jobId,delay,code]);return {status:'retry',retry_in:delay}}
    return finalize(c,job,{status:'unavailable',score:null,reason_code:code},'dead_letter');
   }
   return finalize(c,job,grade,grade.status==='review'?'review':'completed');
  });
 }
 async function sync(){const r=await db.query('WITH batch AS (SELECT id FROM '+q('grade_outbox')+' WHERE status=\'pending\' ORDER BY created_at LIMIT 20 FOR UPDATE SKIP LOCKED) UPDATE '+q('grade_outbox')+' o SET status=\'mock_ack\',acknowledged_at=now() FROM batch WHERE o.id=batch.id RETURNING o.id');return {mock_acknowledged:r.rowCount??r.rows.length};}
 return {overview,trackerKey,trackerSession,trackerEvents,gmailDisconnect,gmailSessions,gmailSnapshot,timeline,unexported,markExported,activities,publish,archive,history,resume,googleProgress,sheetSession,loadSheet,saveSheet,consumeSheetTicket,recordCheck,progress,track,googleSessions,googleSnapshot,entitled,me,oauthStart,oauthCallback,disconnect,current,start,getSession,event,systemEvent,submit,result,analytics,end,issueTicket,consumeTicket,viewerAllowed,operatorSessions,remoteReady,confirmCleanup,reconcile,maintenance,claim,run,sync,owned,active,connection};
}
