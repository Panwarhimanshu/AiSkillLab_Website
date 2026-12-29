// Local test/sandbox only. Never imported by api/index.mjs.
import {PGlite} from '@electric-sql/pglite';
import {readFile,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {randomUUID,randomBytes} from 'node:crypto';
import {cryptoBox,Fault} from '../api/config.mjs';
import {ProviderError,SCOPE} from '../api/google.mjs';
const migrations=new URL('../supabase/migrations/',import.meta.url);
export const userA='11111111-1111-4111-8111-111111111111',userB='22222222-2222-4222-8222-222222222222';
export const sampleToken='local-sample-token-ONLY';
export const testTokenB='local-sample-token-B-ONLY';
export async function fixtureDb(box,{connected=true,monitor=true,instructor=true,dataDir}={}){
 const pg=new PGlite(dataDir);await pg.waitReady;
 const fresh=!(await pg.query("SELECT to_regclass('auth.users') AS t")).rows[0].t;
 if(fresh)await pg.exec("CREATE SCHEMA auth; CREATE TABLE auth.users(id uuid PRIMARY KEY); CREATE ROLE anon; CREATE ROLE authenticated;");
 // Remember applied migrations, so a saved demo can be upgraded in place.
 await pg.exec('CREATE TABLE IF NOT EXISTS auth.demo_migrations(name text PRIMARY KEY)');const done=new Set((await pg.query('SELECT name FROM auth.demo_migrations')).rows.map(r=>r.name));
 for(const file of (await readdir(migrations)).sort())if(!done.has(file)){await pg.exec(await readFile(new URL(file,migrations),'utf8'));await pg.query('INSERT INTO auth.demo_migrations VALUES($1)',[file])}
 if(fresh) for(const id of [userA,userB]){
  await pg.query('INSERT INTO auth.users VALUES($1)',[id]);
  await pg.query("INSERT INTO academy_lab_poc.entitlements(user_id,allowed,adult_test_participant,monitoring_allowed,policy_version,notice_accepted_at) VALUES($1,true,true,$2,'pilot-v1',now())",[id,monitor]);
  if(connected)await pg.query("INSERT INTO academy_lab_poc.google_connections(user_id,refresh_sealed,key_version,scope,status) VALUES($1,$2,'v1',$3,'active')",[id,box.seal('sample-refresh-'+id),SCOPE]);
 }
 if(instructor&&fresh)await pg.query('UPDATE academy_lab_poc.entitlements SET instructor=true WHERE user_id=$1',[userA]);
 await pg.exec('SET ROLE academy_lab_runtime');
 // Serialize transactions and independent queries, like a small connection pool.
 let tail=Promise.resolve();function exclusive(fn){const p=tail.then(fn);tail=p.catch(()=>{});return p;}
 return {query:(q,p)=>exclusive(async()=>{const r=await pg.query(q,p);return {...r,rowCount:r.affectedRows};}),tx:fn=>exclusive(()=>pg.transaction(async tx=>fn({query:async(q,p)=>{const r=await tx.query(q,p);return {...r,rowCount:r.affectedRows}}}))),admin:fn=>exclusive(async()=>{await pg.exec('RESET ROLE');try{return await fn(pg);}finally{await pg.exec('SET ROLE academy_lab_runtime')}}),close:()=>exclusive(()=>pg.close())};
}
const c=(v,formula)=>({effectiveValue:typeof v==='number'?{numberValue:v}:{stringValue:v},userEnteredValue:formula?{formulaValue:formula}:typeof v==='number'?{numberValue:v}:{stringValue:v}});
const range=(sheetId,sr,er,sc,ec)=>({sheetId,startRowIndex:sr,endRowIndex:er,startColumnIndex:sc,endColumnIndex:ec});
export function fixtureProvider(){
 const files=new Map();
 let error=null,created=0,snapshotCount=0;
 const adapter={
  authUrl:(state,verifier)=>'https://accounts.google.com/o/oauth2/v2/auth?state='+encodeURIComponent(state),
  exchange:async(code,verifier)=>{if(code!=='test-code'||!verifier)throw new ProviderError('TEST_OAUTH_ERROR');return 'fixture-refresh';},
  access:async token=>{if(!token)throw new ProviderError('GOOGLE_AUTH_REVOKED');return 'fixture-access';},
  written:[],writeTasks:async(_,id,a,view)=>{adapter.written.push({id,view})},
  create:async()=>{const id='sample_'+randomUUID().replaceAll('-','');created++;files.set(id,{spreadsheetId:id,sheets:[{properties:{sheetId:1,title:'Practice'},data:[{startRow:0,startColumn:0,rowData:[['Product','Revenue','','Task','Answer'],['Laptop',50000,'','Total',''],['Mouse',12500,'','Average',''],['Keyboard',22500,'','Maximum',''],['Monitor',40000,'','','']].map(row=>({values:row.map(v=>c(v))}))}],charts:[],conditionalFormats:[]}]});return {spreadsheetId:id,sheetId:1};},
  seed:async(_,id,a)=>{if(!files.has(id))throw new Error('missing file');if(a?.id)files.get(id).sheets[0].data[0].rowData=Array.from({length:60},(_,r)=>({values:Array.from({length:15},(_,x)=>a.data[r]?.[x]===undefined||a.data[r][x]===''?{}:c(a.data[r][x]))}));},
  snapshot:async(_,id)=>{snapshotCount++;if(error)throw error;if(!files.has(id))throw new ProviderError('GOOGLE_FILE_NOT_FOUND');return structuredClone(files.get(id));},
  revoke:async()=>{},
 };
 function edit(id,b){
  const sheet=files.get(id)?.sheets[0];if(!sheet)throw new Fault(404,'SAMPLE_NOT_FOUND');
  if(b.kind==='formula'){
   if(!['E2','E3','E4'].includes(b.cell)||typeof b.value!=='string'||b.value.length>100)throw new Fault(400,'INVALID_SAMPLE_EDIT');
   const match=b.value.replace(/[\s$]/g,'').toUpperCase().match(/^=(SUM|AVERAGE|MAX)\(B2:B5\)$/);
   const v=match?{SUM:125000,AVERAGE:31250,MAX:50000}[match[1]]:b.value.trim()!==''&&Number.isFinite(Number(b.value))?Number(b.value):b.value.startsWith('=')?'#ERROR!':b.value;
   sheet.data[0].rowData[Number(b.cell[1])-1].values[4]=c(v,b.value.startsWith('=')?b.value:null);
  }else if(b.kind==='chart'){sheet.charts=b.enabled?[{chartId:1,spec:{basicChart:{chartType:b.type==='BAR'?'BAR':'COLUMN',headerCount:1,domains:[{domain:{sourceRange:{sources:[range(1,0,5,0,1)]}}}],series:[{series:{sourceRange:{sources:[range(1,0,5,1,2)]}}}]}}}]:[];
  }else if(b.kind==='format'){if(!Number.isFinite(b.threshold))throw new Fault(400,'INVALID_SAMPLE_EDIT');sheet.conditionalFormats=b.enabled?[{ranges:[range(1,1,5,1,2)],booleanRule:{condition:{type:'NUMBER_GREATER',values:[{userEnteredValue:String(b.threshold)}]},format:{backgroundColor:{red:.8,green:1,blue:.8}}}}]:[];
  }else throw new Fault(400,'INVALID_SAMPLE_EDIT');
 }
 function read(id){const sheet=files.get(id)?.sheets[0];if(!sheet)throw new Fault(404,'SAMPLE_NOT_FOUND');const values={};for(const cell of ['E2','E3','E4']){const v=sheet.data[0].rowData[Number(cell[1])-1].values[4].userEnteredValue;values[cell]=String(v.formulaValue??v.numberValue??v.stringValue??'');}return {values,chart:sheet.charts[0]?.spec?.basicChart?.chartType??'none',format:sheet.conditionalFormats.length>0,threshold:sheet.conditionalFormats[0]?.booleanRule?.condition?.values[0]?.userEnteredValue??'30000'};}
 return {adapter,edit,read,files,get created(){return created},get snapshotCount(){return snapshotCount},setError(e){error=e}};
}
export function sampleConfig({api='http://127.0.0.1:4000',origin='http://127.0.0.1:5173',demo=true,remote=false,upstream='ws://127.0.0.1:6901'}={}){
 return {api,origin,port:4000,host:'127.0.0.1',demo,remote,upstream,box:cryptoBox(randomBytes(32).toString('hex')),n8nKey:randomBytes(32).toString('hex'),operatorKey:randomBytes(32).toString('hex'),clientId:'fixture-id',clientSecret:'fixture-secret',redirect:api+'/v1/oauth/google/callback'};
}
export const authFixture=async t=>t===sampleToken?userA:t===testTokenB?userB:null;
