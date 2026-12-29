import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {fixtureDb,fixtureProvider,sampleConfig,authFixture,sampleToken,testTokenB,userA} from './fixture.mjs';
import {createServer} from '../api/server.mjs';
import {createCoach} from '../api/coach.mjs';
import {googleAdapter} from '../api/google.mjs';
import {buildActivity} from '../api/activities.mjs';
import {diagnose,ladder} from '../api/hints.mjs';
import {builtin} from '../api/tasks.mjs';
const data=[['Student','Score'],['Asha','72'],['Ben','58'],['Chen','1,091'],['Divya','84']];
const form={title:'Scores',data,tasks:[{kind:'formula',cell:'d2',function:'AVERAGE',range:'B2:B5',hint:'Think of the mean.'},{kind:'value',cell:'D3',expected:'Chen',instructions:'Who scored highest?'},{kind:'chart',chartType:'PIE',range:'A1:B5'},{kind:'conditional',range:'B2:B5',condition:'NUMBER_LESS',threshold:'60'}]};
test('instructor forms are checked and answers worked out',()=>{
 const a=buildActivity(form);assert.equal(a.data[3][1],1091);assert.equal(a.tasks[0].rule.expected,(72+58+1091+84)/4);assert.equal(a.tasks[0].instructions,'In D2, use AVERAGE on B2:B5.');
 const fail=(change,re)=>assert.throws(()=>buildActivity({...form,...change}),e=>re.test(e.message),String(re));const one=t=>({tasks:[{...form.tasks[0],...t}]});
 fail({title:' '},/title/);fail({data:[['A']]},/header row/);fail({data:[['A'],['=1+1']]},/formulas/);fail({tasks:[]},/between 1 and 12/);fail(one({cell:'B3'}),/inside the practice data/);fail(one({cell:'Z99'}),/answer cell/);fail(one({range:'B2:B9'}),/inside the practice data/);fail(one({range:'A2:A5'}),/no numbers/);fail(one({function:'constructor'}),/function/);fail({tasks:[form.tasks[0],form.tasks[0]]},/already used/);fail({tasks:[{kind:'chart',chartType:'BAR',range:'B1:B5'}]},/two columns/);fail({tasks:[{kind:'value',cell:'D3',expected:'x'}]},/question/);fail({tasks:[{kind:'x'}]},/task type/);
});
test('activities, reopening and Google Sheets',async t=>{
 const cfg=sampleConfig({demo:false}),db=await fixtureDb(cfg.box),provider=fixtureProvider(),app=createServer({cfg,db,google:provider.adapter,authenticate:authFixture}),{lab}=app;
 await new Promise(r=>app.server.listen(0,'127.0.0.1',r));cfg.api='http://127.0.0.1:'+app.server.address().port;t.after(async()=>{await app.close();await db.close()});
 const api=async(path,{body,token=sampleToken,key}={})=>{const r=await fetch(cfg.api+path,{method:body?'POST':'GET',headers:{authorization:'Bearer '+token,...(body?{'content-type':'application/json'}:{}),...(key?{'idempotency-key':key}:{})},...(body?{body:JSON.stringify(body)}:{})});return {status:r.status,json:await r.json()}};
 const begin=(mode,assignment_id,token)=>api('/v1/labs/sheets-essentials-v1/sessions',{body:{mode,assignment_id},key:randomUUID(),token});
 let made;
 await t.test('only instructors publish; answers never reach the browser',async()=>{
  assert.equal((await api('/v1/activities',{body:form,token:testTokenB})).status,403);assert.match((await api('/v1/activities',{body:{...form,title:''}})).json.message,/title/);
  made=(await api('/v1/activities',{body:form})).json;assert.ok(made.id);const seen=await api('/v1/activities',{token:testTokenB});assert.equal(seen.json.activities.length,3);assert.ok(!/expected|rule|1091|Think of/.test(JSON.stringify(seen.json)));
  await assert.rejects(db.query('UPDATE academy_lab_poc.entitlements SET instructor=true'),/permission denied/);await assert.rejects(db.query("UPDATE academy_lab_poc.assignments SET title='x'"),/permission denied/);
 });
 let s;
 await t.test('a session uses the instructor tasks, with the same hints',async()=>{
  s=(await begin('interactive',made.id)).json;assert.equal(s.title,'Scores');assert.equal(s.tasks.length,4);assert.ok(!('rule' in s.tasks[0]));
  const row=await lab.sheetSession(s.id),coach=createCoach({session:row,lab}),cells=(v,f)=>({effectiveValue:typeof v==='number'?{numberValue:v}:{stringValue:v},userEnteredValue:f?{formulaValue:f}:typeof v==='number'?{numberValue:v}:{stringValue:v}});
  const snap=x=>({spreadsheetId:row.spreadsheet_id,sheets:[{properties:{sheetId:1},data:[{rowData:Array.from({length:8},(_,r)=>({values:Array.from({length:6},(_,c)=>{const p=x['ABCDEF'[c]+(r+1)];return p?cells(...p):row.activity.data[r]?.[c]===undefined?{}:cells(row.activity.data[r][c])})}))}]}]});
  await coach.feed(snap({D2:[407,'=AVERAGE(B2:B4)'],D3:['Ben']}));let v=coach.view();assert.match(v.tasks[0].feedback,/stops at row 4, so it misses the last row/);assert.match(v.tasks[1].feedback,/not right yet/);
  await coach.act({action:'hint',task:s.tasks[0].id});assert.deepEqual(coach.view().tasks[0].hints,['Think of the mean.']);
  await coach.feed(snap({D2:[326.25,'=AVERAGE(B2:B5)'],D3:[' chen ']}));v=coach.view();assert.equal(v.tasks[0].status,'passed');assert.equal(v.tasks[1].status,'passed');
  await lab.saveSheet(s.id,{workbook:{kept:1},charts:[]});
 });
 await t.test('an ended session reopens with work and results; the other one closes',async()=>{
  await api('/v1/sessions/'+s.id+'/end',{body:{}});const other=(await begin('interactive',null)).json;assert.equal(other.title,builtin.title);
  assert.equal((await api('/v1/sessions/'+s.id+'/resume',{body:{},token:testTokenB})).status,404);
  const r=await api('/v1/sessions/'+s.id+'/resume',{body:{}});assert.equal(r.status,200,JSON.stringify(r.json));assert.equal(r.json.status,'active');assert.equal((await api('/v1/sessions/'+other.id)).json.status,'ended');assert.equal((await api('/v1/sessions/current')).json.session.id,s.id);
  assert.deepEqual((await lab.loadSheet(s.id)).workbook,{kept:1});const again=createCoach({session:await lab.sheetSession(s.id),lab});const v=await again.act({action:'focus',task:s.tasks[0].id});assert.equal(v.focus,s.tasks[0].id);assert.equal(v.tasks[0].status,'passed');assert.equal(v.tasks[2].status,'not_started');
  const h=(await api('/v1/sessions')).json.sessions;assert.equal(h.length,2);assert.equal(h.find(x=>x.id===s.id).passed,2);
  await db.query("UPDATE academy_lab_poc.sessions SET expires_at=now()-interval '1 second' WHERE id=$1",[s.id]);assert.equal((await api('/v1/sessions/'+s.id+'/resume',{body:{}})).json.status,'active');await api('/v1/sessions/'+s.id+'/end',{body:{}});
 });
 await t.test('Google Sheets: instructor tasks checked, results written to the Tasks tab, file reused',async()=>{
  const g=(await begin('official',made.id)).json;assert.equal(g.status,'active',JSON.stringify(g));assert.match(g.launch_url,/docs\.google\.com/);
  const file=[...provider.files.keys()].at(-1),sheet=provider.files.get(file).sheets[0];sheet.data[0].rowData[1].values[3]={userEnteredValue:{formulaValue:'=AVERAGE(B2:B5)'},effectiveValue:{numberValue:326.25}};
  const auto=app.automate({pollMs:0,stepMs:3600000});await auto.step();await auto.step();
  assert.equal(provider.adapter.written.length,1);assert.equal(provider.adapter.written[0].view.tasks[0].status,'passed');assert.equal((await api('/v1/sessions/'+g.id+'/analytics')).json.passed,1);
  await api('/v1/sessions/'+g.id+'/end',{body:{}});const n=provider.created;const r=(await api('/v1/sessions/'+g.id+'/resume',{body:{}})).json;assert.equal(r.launch_url,g.launch_url);assert.equal(provider.created,n);await api('/v1/sessions/'+g.id+'/end',{body:{}});
 });
 await t.test('hidden activities cannot be started; Google can be switched off',async()=>{
  assert.equal((await api('/v1/activities/'+made.id+'/archive',{body:{},token:testTokenB})).status,403);await api('/v1/activities/'+made.id+'/archive',{body:{}});assert.equal((await begin('interactive',made.id)).status,404);assert.equal((await api('/v1/activities',{token:testTokenB})).json.activities.length,2);
  cfg.googleReady=false;assert.equal((await begin('official',null)).json.error,'GOOGLE_NOT_CONFIGURED');assert.equal((await api('/v1/oauth/google/start',{body:{}})).json.error,'GOOGLE_NOT_CONFIGURED');
 });
});
test('Google requests: Tasks tab, plain-text writes and a clear refusal',async()=>{
 const calls=[],replies=[[200,{spreadsheetId:'valid_spreadsheet_id_1234',sheets:[{properties:{sheetId:0,title:'Practice'}},{properties:{sheetId:9,title:'Tasks'}}]}],[200,{}],[200,{}],[403,{error:{status:'PERMISSION_DENIED',details:[{reason:'SERVICE_DISABLED'}]}}]];
 const google=googleAdapter(sampleConfig(),async(url,o)=>{calls.push({url:new URL(url),body:o.body&&JSON.parse(o.body),method:o.method});const [status,b]=replies.shift();return new Response(JSON.stringify(b),{status})}),a={id:'x',...buildActivity(form)};
 assert.equal((await google.create('t','session-1',a)).sheetId,0);assert.deepEqual(calls[0].body.sheets.map(s=>s.properties.title),['Practice','Tasks']);assert.ok(!JSON.stringify(calls[0].body).includes('326.25'));
 await google.seed('t','valid_spreadsheet_id_1234',a);assert.match(decodeURIComponent(calls[1].url.pathname),/Practice!A1:B5$/);
 await google.writeTasks('t','valid_spreadsheet_id_1234',a,{notice:null,tasks:a.tasks.map(()=>({status:'in_progress',feedback:'=x',hints:['one','two']}))});assert.match(decodeURIComponent(calls[2].url.pathname),/Tasks!D2:F5$/);assert.equal(calls[2].url.searchParams.get('valueInputOption'),'RAW');assert.equal(calls[2].body.values[0][2],'Hint 1: one\nHint 2: two');
 await assert.rejects(google.create('t','session-2',a),e=>e.code==='GOOGLE_API_DISABLED'&&e.status===403);
 assert.match(ladder(builtin.tasks[4],{google:true})[2],/Format cells if/);assert.match(ladder(builtin.tasks[4])[2],/click Submit/);assert.equal(diagnose(a.tasks[2],{charts:[]}).code,'NOT_STARTED');
});
