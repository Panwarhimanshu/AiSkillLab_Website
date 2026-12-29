import http from 'node:http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import net from 'node:net';
import {check,Fault,safeEqual,uuid} from './config.mjs';
import {createLab} from './lab.mjs';
import {installGateway} from './gateway.mjs';
import {ProviderError} from './google.mjs';
import {createSheetHost} from './sheet-host.mjs';
import {startAutomation} from './automation.mjs';

function limit({windowMs,max,key}){const buckets=new Map();let last=0;return (req,res,next)=>{const now=Date.now();if(now-last>windowMs){for(const [k,x] of buckets)if(x.end<=now)buckets.delete(k);last=now;}const k=key(req);let b=buckets.get(k);if(!b||b.end<=now){b={end:now+windowMs,count:0};buckets.set(k,b)}if(++b.count>max)return res.status(429).json({error:'RATE_LIMITED'});next();};}
export function createServer({cfg,db,google,authenticate}){
 const app=express(),lab=createLab({cfg,db,google});app.disable('x-powered-by');
 app.use(helmet({crossOriginResourcePolicy:{policy:'same-site'}}));
 app.use(cors({origin:(o,cb)=>cb(null,!o||o===cfg.origin),credentials:true,allowedHeaders:['Authorization','Content-Type','Idempotency-Key'],methods:['GET','POST','OPTIONS']}));
 app.use(express.json({limit:'64kb'}),cookieParser());
 app.use((req,res,next)=>{res.set('Cache-Control','no-store');next()});
 app.get('/health',async(req,res)=>{await db.query('SELECT 1');res.json({status:'ok',mode:cfg.demo?'sample':'live',remote_enabled:cfg.remote,lms_sync:'mock_ack'});});
 const auth=async(req,res,next)=>{const h=req.get('authorization')??'';check(h.startsWith('Bearer ')&&h.length<=8192,401,'AUTH_REQUIRED');let id;try{id=await authenticate(h.slice(7))}catch{throw new Fault(503,'AUTH_SERVICE_UNAVAILABLE')}check(uuid(id),401,'AUTH_INVALID');req.userId=id;next()};
 const apiLimit=limit({windowMs:60000,max:180,key:r=>r.userId});
 const writeLimit=limit({windowMs:60000,max:30,key:r=>r.userId});
 const oauthLimit=limit({windowMs:60000,max:30,key:r=>r.socket.remoteAddress});
 const internal=(key)=>(req,res,next)=>{check(safeEqual(req.get('x-internal-key'),key),401,'SERVICE_AUTH_REQUIRED');next()};
 const operator=internal(cfg.operatorKey),worker=internal(cfg.n8nKey);
 const secure=cfg.api.startsWith('https://');const cookieOptions={httpOnly:true,secure,sameSite:'lax',path:'/v1/oauth/google/callback',maxAge:600000};
 app.get('/v1/oauth/google/callback',oauthLimit,async(req,res)=>{
  let state='error',purpose='google';try{const r=await lab.oauthCallback({state:req.query.state,code:req.query.code,binding:req.cookies.academy_oauth});state=r.result;if(r.purpose==='gmail')purpose='gmail'}catch{}
  res.clearCookie('academy_oauth',{httpOnly:true,secure,sameSite:'lax',path:cookieOptions.path});res.redirect(303,cfg.origin+'/?'+purpose+'='+state);
 });
 // Browser tracker for Google Sheets: its own key, nothing else in the API is reachable with it.
 const trackLimit=limit({windowMs:60000,max:120,key:r=>String(r.get('x-academy-tracker')).slice(0,100)});
 app.post('/tracker/status',trackLimit,async(req,res)=>res.json({active:!!await lab.trackerSession(req.get('x-academy-tracker'),req.body?.file)}));
 app.post('/tracker/events',trackLimit,async(req,res)=>res.json(await lab.trackerEvents(req.get('x-academy-tracker'),req.body?.file,req.body?.events,id=>automation?.coach(id)?.focus??null)));
 app.use('/v1',auth,apiLimit);
 app.post('/v1/tracker/key',writeLimit,async(req,res)=>res.json(await lab.trackerKey(req.userId)));
 app.get('/v1/me',async(req,res)=>{const me=await lab.me(req.userId);res.json({...me,tracking:me.instructor&&automation?.exporter.enabled?{state:automation.exporter.state(),url:new URL(cfg.xapi.endpoint).origin}:null})});
 app.get('/v1/oauth/google/status',async(req,res)=>res.json({connected:!!await lab.connection(req.userId)}));
 app.post('/v1/oauth/google/start',writeLimit,async(req,res)=>{const d=await lab.oauthStart(req.userId,req.body?.purpose);res.cookie('academy_oauth',d.binding,cookieOptions);res.json({authorization_url:d.authorization_url})});
 app.post('/v1/oauth/google/disconnect',writeLimit,async(req,res)=>{if(req.body?.purpose==='gmail')return res.json(await lab.gmailDisconnect(req.userId));const result=await lab.disconnect(req.userId);gateway.closeAllForUser?.(req.userId);res.json(result)});
 app.get('/v1/sessions/current',async(req,res)=>res.json({session:await lab.current(req.userId)}));
 app.post('/v1/labs/sheets-essentials-v1/sessions',writeLimit,async(req,res)=>{check(req.body?.mode!=='interactive'||!sheets.full(),503,'LAB_FULL');const s=await lab.start(req.userId,req.body?.mode,req.get('idempotency-key'),req.body?.assignment_id??null);res.status(s.status==='active'?201:202).json(s)});
 app.get('/v1/sessions',async(req,res)=>res.json({sessions:await lab.history(req.userId)}));
 app.post('/v1/sessions/:id/resume',writeLimit,async(req,res)=>{const r=await lab.resume(req.userId,req.params.id);if(r.closed)await sheets.drop(r.closed,'This session has ended.');res.json(r.session)});
 app.get('/v1/overview',async(req,res)=>res.json(await lab.overview(req.userId,{from:req.query.from,to:req.query.to})));
 app.get('/v1/activities',async(req,res)=>res.json({activities:await lab.activities(req.userId)}));
 app.post('/v1/activities',writeLimit,async(req,res)=>res.status(201).json(await lab.publish(req.userId,req.body)));
 app.post('/v1/activities/:id/archive',writeLimit,async(req,res)=>res.json(await lab.archive(req.userId,req.params.id)));
 app.get('/v1/sessions/:id',async(req,res)=>res.json(await lab.getSession(req.userId,req.params.id)));
 app.post('/v1/sessions/:id/events',async(req,res)=>res.status(202).json(await lab.event(req.userId,req.params.id,req.body??{})));
 app.post('/v1/sessions/:id/tasks/:taskId/attempts',writeLimit,async(req,res)=>res.status(202).json(await lab.submit(req.userId,req.params.id,req.params.taskId,req.get('idempotency-key'))));
 app.get('/v1/attempts/:id/result',async(req,res)=>res.json(await lab.result(req.userId,req.params.id)));
 app.get('/v1/sessions/:id/timeline',async(req,res)=>res.json({events:await lab.timeline(req.userId,req.params.id)}));
 app.get('/v1/sessions/:id/analytics',async(req,res)=>res.json(await lab.analytics(req.userId,req.params.id)));
 app.post('/v1/sessions/:id/end',async(req,res)=>{const s=await lab.end(req.userId,req.params.id);gateway.closePair(req.params.id);await sheets.drop(req.params.id,'This session has ended.');res.status(s.status==='ending'?202:200).json(s)});
 app.post('/v1/sessions/:id/viewer-token',writeLimit,async(req,res)=>{check(!gateway.has(req.params.id),409,'VIEWER_ALREADY_CONNECTED');res.json(await lab.issueTicket(req.userId,req.params.id))});
 const coach=async(req,res)=>{await lab.entitled(req.userId);await lab.active(req.params.id,req.userId);const c=sheets.coach(req.params.id)??automation?.coach(req.params.id);const view=!c?null:req.method==='POST'?await c.act({action:req.body?.action,task:req.body?.task}):c.view();if(view&&req.body?.action==='focus')await sheets.select(req.params.id,view.focus);res.json({coach:view})};
 app.get('/v1/sessions/:id/coach',coach);app.post('/v1/sessions/:id/coach',coach);
 app.post('/internal/jobs/claim',worker,async(req,res)=>res.json(await lab.claim()));
 app.post('/internal/jobs/:id/run',worker,async(req,res)=>res.json(await lab.run(req.params.id,req.body?.lease_token)));
 app.post('/internal/grades/sync',worker,async(req,res)=>res.json(await lab.sync()));
 app.post('/internal/maintenance',worker,async(req,res)=>res.json(await lab.maintenance()));
 app.get('/internal/operator/sessions',operator,async(req,res)=>res.json(await lab.operatorSessions()));
 app.post('/internal/operator/sessions/:id/remote-ready',operator,async(req,res)=>{
  check(cfg.remote,403,'REMOTE_NOT_APPROVED');check(req.body?.isolated_worker_confirmed===true,400,'WORKER_CONFIRMATION_REQUIRED');
  const u=new URL(cfg.upstream);const healthy=await new Promise(resolve=>{const c=net.connect({host:u.hostname,port:Number(u.port||80)});const end=ok=>{c.destroy();resolve(ok)};c.setTimeout(2000,()=>end(false));c.once('error',()=>end(false));c.once('connect',()=>end(true));});check(healthy,503,'WORKER_UNREACHABLE');check(!gateway.has(req.params.id),409,'VIEWER_EXISTS');res.json(await lab.remoteReady(req.params.id,req.body?.worker_ref));
 });
 app.post('/internal/operator/sessions/:id/cleanup',operator,async(req,res)=>{gateway.closePair(req.params.id);res.json(await lab.confirmCleanup(req.params.id,req.body?.cleanup_confirmed))});
 app.post('/internal/operator/sessions/:id/reconcile',operator,async(req,res)=>res.json(await lab.reconcile(req.params.id,req.body?.reconciliation_confirmed)));
 app.use((req,res)=>res.status(404).json({error:'NOT_FOUND'}));
 app.use((err,req,res,next)=>{
  if(res.headersSent)return next(err);
  const status=err instanceof Fault?err.status:err instanceof ProviderError?502:err.type==='entity.parse.failed'?400:err.type==='entity.too.large'?413:500;
  const code=err instanceof Fault||err instanceof ProviderError?err.code:status===400?'BAD_JSON':status===413?'BODY_TOO_LARGE':'INTERNAL_ERROR';
  // Never log URL query, auth headers, raw Google data or token-bearing exceptions.
  if(status===500)console.error('API internal error:',err.code||err.name||'unknown');
  res.status(status).json({error:code,message:err instanceof Fault?err.message:undefined});
 });
 const server=http.createServer(app),gateway=installGateway(server,lab,cfg),sheets=createSheetHost({server,lab,cfg});let automation=null;
 return {app,server,lab,gateway,sheets,automate(options){automation??=startAutomation({lab,cfg,...options});return automation},async close(){automation?.stop();gateway.closeAll();await sheets.close();await new Promise(resolve=>server.close(resolve));}};
}
