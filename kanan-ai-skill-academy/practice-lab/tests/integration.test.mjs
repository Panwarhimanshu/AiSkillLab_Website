import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {once} from 'node:events';
import {WebSocket,WebSocketServer} from 'ws';
import {fixtureDb,fixtureProvider,sampleConfig,authFixture,sampleToken,testTokenB,userA,userB} from './fixture.mjs';
import {createServer} from '../api/server.mjs';
import {ProviderError,googleAdapter,SCOPE} from '../api/google.mjs';
import {cryptoBox} from '../api/config.mjs';
const listen=server=>new Promise((r,j)=>{server.once('error',j);server.listen(0,'127.0.0.1',()=>r(server.address().port))});
const key=()=>randomUUID();
test('Database migrations + authenticated HTTP API + queue + scoped remote gateway (isolated test provider)',async t=>{
 const upstream=new WebSocketServer({host:'127.0.0.1',port:0,handleProtocols:p=>p.has('binary')?'binary':false});
 await once(upstream,'listening');
 upstream.on('connection',ws=>{ws.send(Buffer.from('RFB test frame'));ws.on('message',(b,isBinary)=>ws.send(b,{binary:isBinary}));});
 const cfg=sampleConfig({demo:false,remote:true,upstream:'ws://127.0.0.1:'+upstream.address().port});
 const db=await fixtureDb(cfg.box),provider=fixtureProvider(),app=createServer({cfg,db,google:provider.adapter,authenticate:authFixture});
 const port=await listen(app.server);cfg.api='http://127.0.0.1:'+port;cfg.redirect=cfg.api+'/v1/oauth/google/callback';
 t.after(async()=>{await app.close();await new Promise(r=>upstream.close(r));await db.close()});
 async function req(path,{method='GET',token=sampleToken,body,idem,service,headers={},redirect='follow'}={}){
  const res=await fetch(cfg.api+path,{method,redirect,headers:{...(token?{authorization:'Bearer '+token}:{}),...(body!==undefined?{'content-type':'application/json'}:{}),...(idem?{'idempotency-key':idem}:{}),...(service?{'x-internal-key':service}:{}),...headers},...(body!==undefined?{body:JSON.stringify(body)}:{})});
  let json;try{json=await res.json()}catch{};return {status:res.status,json,headers:res.headers};
 }
 const post=(p,body={},opts={})=>req(p,{method:'POST',body,...opts});
 const internal=(p,body={})=>post(p,body,{token:null,service:cfg.n8nKey});
 let session,first,job;
 await t.test('private schema and runtime role restrictions',async()=>{
  await db.admin(async pg=>{await pg.exec('SET ROLE authenticated');await assert.rejects(pg.query('SELECT * FROM academy_lab_poc.sessions'),/permission denied/);await pg.exec('RESET ROLE');});
  const r=await db.query('SELECT count(*)::int n FROM academy_lab_poc.task_revisions WHERE task_id LIKE \'GS%\'');assert.equal(r.rows[0].n,5);
  await assert.rejects(db.query("UPDATE academy_lab_poc.task_revisions SET title='tampered'"),/permission denied/);
 });
 await t.test('auth and service keys are separated',async()=>{
  assert.equal((await req('/v1/me',{token:null})).status,401);assert.equal((await req('/v1/me',{token:'invalid'})).status,401);
  const me=await req('/v1/me');assert.equal(me.json.allowed,true);assert.equal(me.json.remote_available,true);
  assert.equal((await post('/internal/jobs/claim',{}, {service:cfg.operatorKey})).status,401);
  assert.equal((await req('/internal/operator/sessions',{service:cfg.n8nKey})).status,401);
 });
 await t.test('OAuth state is browser-bound and one-use',async()=>{
  const s=await post('/v1/oauth/google/start');assert.equal(s.status,200);
  const state=new URL(s.json.authorization_url).searchParams.get('state'),cookie=s.headers.get('set-cookie').split(';')[0];
  const url='/v1/oauth/google/callback?state='+state+'&code=test-code';
  const bad=await req(url,{token:null,redirect:'manual'});assert.equal(bad.status,303);assert.match(bad.headers.get('location'),/google=error/);
  const good=await req(url,{token:null,headers:{cookie},redirect:'manual'});assert.match(good.headers.get('location'),/google=connected/);
  const replay=await req(url,{token:null,headers:{cookie},redirect:'manual'});assert.match(replay.headers.get('location'),/google=error/);
  const c=await db.query('SELECT refresh_sealed FROM academy_lab_poc.google_connections WHERE user_id=$1',[userA]);assert.notEqual(c.rows[0].refresh_sealed,'fixture-refresh');assert.equal(cfg.box.open(c.rows[0].refresh_sealed),'fixture-refresh');
 });
 await t.test('assigned sheet creation, isolation, session idempotency',async()=>{
  const idem=key();const s=await post('/v1/labs/sheets-essentials-v1/sessions',{mode:'official'},{idem});assert.equal(s.status,201,JSON.stringify(s.json));session=s.json;
  assert.equal(session.tasks.length,5);assert.equal(session.status,'active');assert.match(session.launch_url,/docs.google.com\/spreadsheets\/d\//);
  assert.equal((await post('/v1/labs/sheets-essentials-v1/sessions',{mode:'official'},{idem})).json.id,session.id);assert.equal(provider.created,1);
  assert.equal((await post('/v1/labs/sheets-essentials-v1/sessions',{mode:'official'},{idem:key()})).status,409);
  assert.equal((await req('/v1/sessions/'+session.id,{token:testTokenB})).status,404);
  assert.equal((await req('/v1/sessions/'+session.id+'/analytics',{token:testTokenB})).status,404);
 });
 const assigned=()=>[...provider.files.keys()][0];
 const submit=(task,idem=key(),opts={})=>post('/v1/sessions/'+session.id+'/tasks/'+task+'/attempts',{}, {idem,...opts});
 const process=async()=>{const j=(await internal('/internal/jobs/claim')).json;assert.ok(j.job_id);const out=await internal('/internal/jobs/'+j.job_id+'/run',{lease_token:j.lease_token});assert.equal(out.status,200,JSON.stringify(out.json));return {j,out:out.json}};
 await t.test('submit, durable queue, hardcode rejected, idempotent result',async()=>{
  provider.edit(assigned(),{kind:'formula',cell:'E2',value:'125000'});
  const idem=key();first=(await submit('GS_SUM_01',idem)).json;assert.ok(first.attempt_id);
  assert.equal((await submit('GS_SUM_01',idem)).json.attempt_id,first.attempt_id);
  assert.equal((await submit('GS_SUM_01')).status,409);
  assert.equal((await submit('GS_SUM_01',key(),{token:testTokenB})).status,404);
  const {j,out}=await process();job=j;assert.equal(out.result_status,'failed');
  assert.equal((await req('/v1/attempts/'+first.attempt_id+'/result')).json.reason_code,'FORMULA_REQUIRED');
  assert.equal((await req('/v1/attempts/'+first.attempt_id+'/result',{token:testTokenB})).status,404);
  assert.equal((await internal('/internal/jobs/'+j.job_id+'/run',{lease_token:j.lease_token})).json.status,'already_applied');
  assert.equal((await internal('/internal/grades/sync')).json.mock_acknowledged,1);assert.equal((await internal('/internal/grades/sync')).json.mock_acknowledged,0);
 });
 await t.test('all five actual rubric paths pass with fixture evidence',async()=>{
  for(const [task,edit] of [['GS_SUM_01',{kind:'formula',cell:'E2',value:'=SUM(B2:B5)'}],['GS_AVG_02',{kind:'formula',cell:'E3',value:'=AVERAGE(B2:B5)'}],['GS_MAX_03',{kind:'formula',cell:'E4',value:'=MAX(B2:B5)'}],['GS_CHART_04',{kind:'chart',enabled:true,type:'BAR'}],['GS_FORMAT_05',{kind:'format',enabled:true,threshold:30000}]]){
   provider.edit(assigned(),edit);const a=await submit(task);assert.equal(a.status,202,JSON.stringify(a.json));assert.equal((await process()).out.result_status,'passed');assert.equal((await req('/v1/attempts/'+a.json.attempt_id+'/result')).json.score,100);
  }
  const a=(await req('/v1/sessions/'+session.id+'/analytics')).json;assert.equal(a.passed,5);assert.equal(a.attempts.length,6);
 });
 await t.test('stale leases, transient retry, permanent failure and dead letter',async()=>{
  provider.setError(new ProviderError('GOOGLE_RATE_LIMIT',{retry:true}));
  const a=await submit('GS_MAX_03');assert.equal(a.status,202);const j=(await internal('/internal/jobs/claim')).json;assert.equal((await internal('/internal/jobs/'+j.job_id+'/run',{lease_token:key()})).status,409);
  const retry=(await internal('/internal/jobs/'+j.job_id+'/run',{lease_token:j.lease_token})).json;assert.equal(retry.status,'retry');
  assert.equal((await internal('/internal/jobs/claim')).json.job_id,null);
  await db.query("UPDATE academy_lab_poc.validation_jobs SET next_run_at=now()-interval '1 second' WHERE id=$1",[j.job_id]);
  const j2=(await internal('/internal/jobs/claim')).json;assert.equal(j2.job_id,j.job_id);assert.notEqual(j2.lease_token,j.lease_token);assert.equal((await internal('/internal/jobs/'+j.job_id+'/run',{lease_token:j.lease_token})).status,409);
  provider.setError(new ProviderError('GOOGLE_ACCESS_DENIED'));assert.equal((await internal('/internal/jobs/'+j2.job_id+'/run',{lease_token:j2.lease_token})).json.status,'dead_letter');
  const result=(await req('/v1/attempts/'+a.json.attempt_id+'/result')).json;assert.equal(result.status,'unavailable');assert.equal(result.score,null);provider.setError(null);
 });
 await t.test('bounded activity events and opt-out',async()=>{
  const path='/v1/sessions/'+session.id+'/events',event={event_id:key(),event_type:'hint_requested',task_id:'GS_SUM_01',metadata:{secret:'ignored'},active_ms:999999};assert.equal((await post(path,event)).json.accepted,true);assert.equal((await post(path,event)).json.accepted,false);
  assert.equal((await post(path,{event_id:key(),event_type:'password',task_id:'GS_SUM_01'})).status,400);
  await db.admin(pg=>pg.query('UPDATE academy_lab_poc.entitlements SET monitoring_allowed=false WHERE user_id=$1',[userA]));
  assert.equal((await post(path,{...event,event_id:key()})).json.reason,'MONITORING_DISABLED');
  const rows=await db.query('SELECT metadata,active_ms FROM academy_lab_poc.events');assert.deepEqual(rows.rows[0].metadata,{});assert.equal(rows.rows[0].active_ms,0);
  await db.admin(pg=>pg.query('UPDATE academy_lab_poc.entitlements SET monitoring_allowed=true WHERE user_id=$1',[userA]));
 });
 await t.test('remote slot, operator readiness, wrong origin, one-use tickets, relay and cleanup',async()=>{
  assert.equal((await post('/v1/sessions/'+session.id+'/end')).json.status,'ended');
  const r=await post('/v1/labs/sheets-essentials-v1/sessions',{mode:'remote'},{idem:key(),token:testTokenB});assert.equal(r.status,202,JSON.stringify(r.json));const remote=r.json;assert.equal(remote.status,'provisioning');
  assert.equal((await post('/v1/labs/sheets-essentials-v1/sessions',{mode:'remote'},{idem:key()})).status,409);
  const route='/internal/operator/sessions/'+remote.id;
  assert.equal((await post(route+'/remote-ready',{worker_ref:'test-worker',isolated_worker_confirmed:true},{service:cfg.n8nKey})).status,401);
  assert.equal((await post(route+'/remote-ready',{worker_ref:'test-worker',isolated_worker_confirmed:true},{service:cfg.operatorKey})).json.status,'active');
  assert.equal((await post('/v1/sessions/'+remote.id+'/viewer-token',{}, {token:sampleToken})).status,404);
  const tok=await post('/v1/sessions/'+remote.id+'/viewer-token',{}, {token:testTokenB});assert.equal(tok.status,200);
  const denied=new WebSocket(tok.json.ws_url,['binary'],{origin:'https://wrong.example'});denied.on('error',()=>{});assert.equal((await once(denied,'unexpected-response'))[1].statusCode,403);denied.terminate();
  const ws=new WebSocket(tok.json.ws_url,['binary'],{origin:cfg.origin});const message=once(ws,'message');await once(ws,'open');assert.equal((await message)[0].toString(),'RFB test frame');
  const echoed=once(ws,'message');ws.send(Buffer.from('opaque bytes'));assert.equal((await echoed)[0].toString(),'opaque bytes');
  assert.equal((await post('/v1/sessions/'+remote.id+'/viewer-token',{}, {token:testTokenB})).status,409);
  const closed=once(ws,'close');ws.close();await closed;await new Promise(r=>setTimeout(r,100));
  const replay=new WebSocket(tok.json.ws_url,['binary'],{origin:cfg.origin});replay.on('error',()=>{});assert.equal((await once(replay,'unexpected-response'))[1].statusCode,403);replay.terminate();
  const tok2=await post('/v1/sessions/'+remote.id+'/viewer-token',{}, {token:testTokenB});const ws2=new WebSocket(tok2.json.ws_url,['binary'],{origin:cfg.origin});await once(ws2,'open');const terminated=once(ws2,'close');
  assert.equal((await post('/v1/sessions/'+remote.id+'/end',{}, {token:testTokenB})).json.status,'ending');await terminated;
  assert.equal((await post(route+'/cleanup',{cleanup_confirmed:true},{service:cfg.operatorKey})).json.status,'ended');
 });
 await t.test('revocation and expired session cleanup',async()=>{
  const s=await post('/v1/labs/sheets-essentials-v1/sessions',{mode:'official'},{idem:key(),token:testTokenB});assert.equal(s.status,201);
  await db.query("UPDATE academy_lab_poc.sessions SET expires_at=now()-interval '1 second' WHERE id=$1",[s.json.id]);
  await internal('/internal/maintenance');assert.equal((await req('/v1/sessions/'+s.json.id,{token:testTokenB})).json.status,'expired');
  const disconnect=await post('/v1/oauth/google/disconnect',{}, {token:testTokenB});assert.equal(disconnect.json.connected,false);
  assert.equal((await post('/v1/labs/sheets-essentials-v1/sessions',{mode:'official'},{idem:key(),token:testTokenB})).status,409);
 });
});
test('Real Google adapter URL, PKCE, scope, create/seed/read request shapes (mock transport)',async()=>{
 const cfg=sampleConfig(),calls=[];
 const responses=[{refresh_token:'refresh',scope:SCOPE},{access_token:'access'}, {spreadsheetId:'valid_spreadsheet_id_1234',sheets:[{properties:{sheetId:7,title:'Practice'}}]}, {updatedCells:15},{spreadsheetId:'valid_spreadsheet_id_1234',sheets:[]}];
 const fake=async (url,options)=>{calls.push({url:String(url),options});return new Response(JSON.stringify(responses.shift()),{status:200,headers:{'content-type':'application/json'}})};
 const google=googleAdapter(cfg,fake),url=new URL(google.authUrl('opaque','verifier'));assert.equal(url.hostname,'accounts.google.com');assert.equal(url.searchParams.get('scope'),SCOPE);assert.equal(url.searchParams.get('code_challenge_method'),'S256');assert.equal(url.searchParams.get('access_type'),'offline');
 const token=await google.exchange('code','verifier');assert.equal(token,'refresh');assert.equal(await google.access(token),'access');const s=await google.create('access','some-session');assert.equal(s.sheetId,7);await google.seed('access',s.spreadsheetId);await google.snapshot('access',s.spreadsheetId);
 assert.equal(new URL(calls[0].url).hostname,'oauth2.googleapis.com');assert.equal(calls[0].options.body.get('code_verifier'),'verifier');assert.equal(calls[2].options.method,'POST');assert.equal(calls[3].options.method,'PUT');assert.equal(new URL(calls[4].url).searchParams.get('ranges'),'Practice!A1:E5');assert.match(new URL(calls[4].url).searchParams.get('fields'),/conditionalFormats/);
});
test('AES-GCM tamper resistance',()=>{const box=cryptoBox('ab'.repeat(32));const sealed=box.seal('confidential');assert.equal(box.open(sealed),'confidential');assert.throws(()=>box.open(sealed.slice(0,-6)+'123456'));});
