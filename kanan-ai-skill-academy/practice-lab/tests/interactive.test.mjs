import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {once} from 'node:events';
import {WebSocket} from 'ws';
import {fixtureDb,fixtureProvider,sampleConfig,authFixture,sampleToken,testTokenB,userA} from './fixture.mjs';
import {createServer} from '../api/server.mjs';
import {createCoach} from '../api/coach.mjs';
import {diagnose,ladder} from '../api/hints.mjs';
import {tasks} from '../api/tasks.mjs';
import {gradeSheets} from '../api/sheets-validator.mjs';
const rows=[['Product','Revenue','','Task','Answer'],['Laptop',50000],['Mouse',12500],['Keyboard',22500],['Monitor',40000]];
const cell=(v,f)=>v===undefined||v===''?{}:{effectiveValue:typeof v==='number'?{numberValue:v}:{stringValue:v},userEnteredValue:f?{formulaValue:f}:typeof v==='number'?{numberValue:v}:{stringValue:v}};
function snap({cells={},charts=[],rules=[],id='lab',source=rows}={}){const g=Array.from({length:12},(_,r)=>({values:Array.from({length:10},(_,c)=>cell(source[r]?.[c]))}));for(const [k,[v,f]] of Object.entries(cells))g[+k.slice(1)-1].values[k.charCodeAt(0)-65]=cell(v,f);return {spreadsheetId:id,sheets:[{properties:{sheetId:1},data:[{startRow:0,startColumn:0,rowData:g}],charts,conditionalFormats:rules}]}}
const rg=(a,b,c,d)=>({sheetId:1,startRowIndex:a,endRowIndex:b,startColumnIndex:c,endColumnIndex:d}),src=r=>({sourceRange:{sources:[r]}});
const chart=(type='BAR',end=5,header=1)=>({spec:{basicChart:{chartType:type,headerCount:header,domains:[{domain:src(rg(0,end,0,1))}],series:[{series:src(rg(0,end,1,2))}]}}});
const rule=(type='NUMBER_GREATER',v='30000',fill=true,r=rg(1,5,1,2))=>({ranges:[r],booleanRule:{condition:{type,values:[{userEnteredValue:v}]},format:fill?{backgroundColor:{red:1}}:{}}});
test('hints name the actual mistake and agree with the grader',()=>{
 const cases=[
  ['GS_SUM_01',{},'NOT_STARTED'],['GS_SUM_01',{cells:{E2:[125000]}},'HARDCODED'],['GS_SUM_01',{cells:{E2:['SUM(B2:B5)']}},'NO_EQUALS'],
  ['GS_SUM_01',{cells:{E2:[85000,'=SUM(B2:B4)']}},'RANGE_END'],['GS_SUM_01',{cells:{E2:[75000,'=SUM(B3:B5)']}},'RANGE_START'],['GS_SUM_01',{cells:{E2:[0,'=SUM(A2:A5)']}},'WRONG_COLUMN'],['GS_SUM_01',{cells:{E2:[125000,'=SUM(B1:B5)']}},'RANGE_WIDE'],
  ['GS_SUM_01',{cells:{E2:['#NAME?','=SUMM(B2:B5)']}},'FUNCTION_NAME'],['GS_AVG_02',{cells:{E3:[125000,'=SUM(B2:B5)']}},'WRONG_FUNCTION'],['GS_MAX_03',{cells:{F4:[50000,'=MAX(B2:B5)']}},'WRONG_CELL'],['GS_SUM_01',{cells:{E2:[125000,'=B2+B3+B4+B5']}},'OTHER_FORMULA'],['GS_SUM_01',{cells:{E2:[125000,'=SUM(B2,B3,B4,B5)']}},'NOT_A_RANGE'],
  ['GS_SUM_01',{cells:{E2:[125000,'=sum($B$2:$B$5)']}},'OK'],
  ['GS_SUM_01',{cells:{E2:['#CALC!','=SUM(B2:B5)']}},'CALCULATING'],
  ['GS_CHART_04',{},'NOT_STARTED'],['GS_CHART_04',{charts:[chart('COLUMN')]},'CHART_TYPE'],['GS_CHART_04',{charts:[chart('BAR',4)]},'CHART_RANGE'],['GS_CHART_04',{charts:[chart('BAR',5,0)]},'CHART_HEADER'],['GS_CHART_04',{charts:[{spec:{pieChart:{}}}]},'CHART_TYPE'],['GS_CHART_04',{charts:[chart()]},'OK'],
  ['GS_FORMAT_05',{},'NOT_STARTED'],['GS_FORMAT_05',{rules:[rule('NUMBER_LESS')]},'FORMAT_OPERATOR'],['GS_FORMAT_05',{rules:[rule('NUMBER_GREATER_THAN_EQ')]},'FORMAT_OPERATOR'],['GS_FORMAT_05',{rules:[rule('NUMBER_GREATER','3000')]},'FORMAT_THRESHOLD'],['GS_FORMAT_05',{rules:[rule('NUMBER_GREATER','30000',false)]},'FORMAT_FILL'],['GS_FORMAT_05',{rules:[rule('NUMBER_GREATER','30000',true,rg(0,5,1,2))]},'FORMAT_RANGE'],['GS_FORMAT_05',{rules:[rule()]},'OK']];
 for(const [task,input,code] of cases){const snapshot=snap(input),d=diagnose(task,snapshot.sheets[0]);assert.equal(d.code,code,task+' '+code);assert.equal(!!d.text,!['OK','NOT_STARTED','CALCULATING'].includes(code));assert.equal(gradeSheets({taskId:task,spreadsheetId:'lab',sheetId:1,snapshot}).status==='passed',code==='OK',code)}
 for(const t of tasks)assert.equal(ladder(t.id).length,3);
});
test('interactive lab: automatic checks, hints, tracking, isolation and automation',async t=>{
 const cfg=sampleConfig({demo:false}),db=await fixtureDb(cfg.box),provider=fixtureProvider(),app=createServer({cfg,db,google:provider.adapter,authenticate:authFixture}),{lab}=app;
 await new Promise(r=>app.server.listen(0,'127.0.0.1',r));cfg.api='http://127.0.0.1:'+app.server.address().port;
 t.after(async()=>{await app.close();await db.close()});
 const api=async(path,{body,token=sampleToken,key}={})=>{const r=await fetch(cfg.api+path,{method:body?'POST':'GET',headers:{authorization:'Bearer '+token,...(body?{'content-type':'application/json'}:{}),...(key?{'idempotency-key':key}:{})},...(body?{body:JSON.stringify(body)}:{})});return {status:r.status,json:await r.json()}};
 const begin=(mode='interactive',token)=>api('/v1/labs/sheets-essentials-v1/sessions',{body:{mode},key:randomUUID(),token});
 const s=(await begin()).json;assert.equal(s.status,'active');assert.equal(s.launch_url,null);assert.equal(provider.created,0);
 const row=await lab.sheetSession(s.id);let clock=0;const coach=createCoach({session:row,lab,now:()=>clock});
 const feed=x=>coach.feed(snap({id:row.spreadsheet_id,...x})),stats=async()=>(await api('/v1/sessions/'+s.id+'/analytics')).json;
 await t.test('a wrong answer explains itself, then counts once after settling',async()=>{
  await feed({cells:{E2:[125000]}});assert.match(coach.view().tasks[0].feedback,/typed the answer/);
  await coach.tick();assert.equal((await stats()).attempts.length,0);clock=2000;await coach.tick();await coach.tick();
  const a=await stats();assert.equal(a.attempts.length,1);assert.equal(a.attempts[0].reason_code,'FORMULA_REQUIRED');assert.equal(coach.view().tasks[0].hints.length,1);
 });
 await t.test('a correct answer passes at once, moves on and stays passed',async()=>{
  await feed({cells:{E2:[125000,'=SUM(B2:B5)']}});assert.equal(coach.view().tasks[0].status,'passed');assert.equal(coach.view().focus,'GS_AVG_02');
  await feed({});assert.equal(coach.view().tasks[0].status,'passed');assert.equal((await stats()).tasks[0].score,100);
 });
 await t.test('stuck learners get escalating hints; asking gives the next one',async()=>{
  for(const [ms,n] of [[44000,0],[46000,1],[91000,2]]){clock=2000+ms;await coach.tick();assert.equal(coach.view().tasks[1].hints.length,n,String(ms))}
  await coach.act({action:'hint',task:'GS_AVG_02'});assert.equal(coach.view().tasks[1].hints.length,3);assert.equal(coach.view().tasks[1].more_hints,false);
 });
 await t.test('changed source data pauses checking without an instructor',async()=>{
  const n=(await stats()).attempts.length;await feed({source:[['Product','Revenue'],['Laptop',1]],cells:{E3:[1,'=AVERAGE(B2:B5)']}});assert.match(coach.view().notice,/Undo/);assert.equal((await stats()).attempts.length,n);
 });
 await t.test('chart and formatting pass; results survive a restart',async()=>{
  await feed({cells:{E3:[31250,'=AVERAGE(B2:B5)'],E4:[50000,'=MAX(B2:B5)']},charts:[chart()],rules:[rule()]});assert.equal(coach.view().complete,true);
  const again=createCoach({session:row,lab});await again.feed(snap({id:row.spreadsheet_id}));assert.equal(again.view().complete,true);
  const a=await stats();assert.equal(a.passed,5);assert.equal(a.attempts.length,6);assert.ok(a.tasks[1].hints>=3);
  assert.equal((await lab.sync()).mock_acknowledged,6);
 });
 await t.test('tracking honours consent and stores no cell contents',async()=>{
  await lab.track(s.id,userA,'sheet_edit',{task:'GS_SUM_01',meta:{kind:'cell',cell:'E2'}});assert.equal((await stats()).tasks[0].edits,1);
  await db.admin(pg=>pg.query('UPDATE academy_lab_poc.entitlements SET monitoring_allowed=false WHERE user_id=$1',[userA]));await lab.track(s.id,userA,'sheet_edit',{task:'GS_SUM_01'});assert.equal((await stats()).tasks[0].edits,1);
  await db.admin(pg=>pg.query('UPDATE academy_lab_poc.entitlements SET monitoring_allowed=true WHERE user_id=$1',[userA]));
  const e=await db.query('SELECT metadata::text m FROM academy_lab_poc.events');assert.ok(!e.rows.some(r=>/SUM\(|125000/.test(r.m)));
 });
 await t.test('sheet access: owner only, right origin, one use, no manual submit',async()=>{
  const path='/v1/sessions/'+s.id;assert.equal((await api(path+'/viewer-token',{body:{},token:testTokenB})).status,404);assert.equal((await api(path+'/coach',{token:testTokenB})).status,404);
  assert.equal((await api(path+'/tasks/GS_SUM_01/attempts',{body:{},key:randomUUID()})).json.error,'CHECKED_AUTOMATICALLY');
  const {ws_url}=(await api(path+'/viewer-token',{body:{}})).json,refused=async(url,origin)=>{const w=new WebSocket(url,{origin});w.on('error',()=>{});const code=(await once(w,'unexpected-response'))[1].statusCode;w.terminate();return code};
  assert.equal(await refused(ws_url,'https://wrong.example'),403);const ticket=new URL(ws_url).searchParams.get('ticket');
  assert.equal(await lab.consumeSheetTicket(randomUUID(),ticket),null);assert.equal((await lab.consumeSheetTicket(s.id,ticket)).id,s.id);assert.equal(await refused(ws_url,cfg.origin),403);
 });
 await t.test('saved sheet is private and ended sessions close',async()=>{
  await lab.saveSheet(s.id,{workbook:{a:1},charts:[]});assert.deepEqual((await lab.loadSheet(s.id)).workbook,{a:1});
  await db.admin(async pg=>{await pg.exec('SET ROLE authenticated');await assert.rejects(pg.query('SELECT * FROM academy_lab_poc.sheet_states'),/permission denied/);await pg.exec('RESET ROLE')});
  assert.equal((await api('/v1/sessions/'+s.id+'/end',{body:{}})).json.status,'ended');assert.equal(await lab.sheetSession(s.id),null);await assert.rejects(lab.recordCheck(s.id,userA,'GS_SUM_01',{status:'passed',score:100,reason_code:'X'}));
 });
 await t.test('Google Sheets sessions are also checked with no submit click',async()=>{
  const g=(await begin('official')).json;assert.equal(g.status,'active');provider.edit([...provider.files.keys()].at(-1),{kind:'formula',cell:'E2',value:'=SUM(B2:B5)'});
  const auto=app.automate({pollMs:0,stepMs:3600000});await auto.step();
  assert.equal((await api('/v1/sessions/'+g.id+'/coach')).json.coach.tasks[0].status,'passed');assert.equal((await api('/v1/sessions/'+g.id+'/analytics')).json.passed,1);
 });
});
