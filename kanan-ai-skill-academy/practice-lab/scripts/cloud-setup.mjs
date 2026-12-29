// One-time setup of a NEW, EMPTY, disposable Supabase cloud project. Replaces the
// local CLI + psql steps. Reads private values from .env.admin; never prints them.
//   node scripts/cloud-setup.mjs
import {readFile,writeFile,readdir,access} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {parseEnv} from 'node:util';
import {resolve} from 'node:path';
import {randomBytes,pbkdf2Sync,createHmac,createHash} from 'node:crypto';
import pg from 'pg';

const root=fileURLToPath(new URL('../',import.meta.url));
const placeholder=v=>!v||/REPLACE/.test(v);

// Same as psql \password: the server (and its DDL logs) only ever see the verifier.
export function scramVerifier(password,salt=randomBytes(16),iterations=4096){
 const salted=pbkdf2Sync(password,salt,iterations,32,'sha256');
 const mac=(k,s)=>createHmac('sha256',k).update(s).digest();
 const stored=createHash('sha256').update(mac(salted,'Client Key')).digest();
 return `SCRAM-SHA-256$${iterations}:${salt.toString('base64')}$${stored.toString('base64')}:${mac(salted,'Server Key').toString('base64')}`;
}

export function readSettings(env){
 for(const k of ['SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY','SESSION_POOLER_URL','DB_PASSWORD','DB_CA_CERT'])
  if(placeholder(env[k]))throw Error(`Fill in ${k} in .env.admin`);
 const ref=env.SUPABASE_URL.match(/^https:\/\/([a-z0-9]+)\.supabase\.co\/?$/)?.[1];
 if(!ref)throw Error('SUPABASE_URL should look like https://<project-ref>.supabase.co');
 const key=env.SUPABASE_PUBLISHABLE_KEY;
 let role;try{role=JSON.parse(Buffer.from(key.split('.')[1],'base64url').toString()).role}catch{}
 if(!key.startsWith('sb_publishable_')&&role!=='anon')throw Error('SUPABASE_PUBLISHABLE_KEY must be the publishable (or legacy anon) key, never a secret/service_role key');
 // Only the user, host, port and database are taken; the password comes from DB_PASSWORD.
 const m=env.SESSION_POOLER_URL.match(/^postgres(?:ql)?:\/\/([^:@/]+)(?::.*)?@([^@/:]+):(\d+)\/([^?]+)/);
 if(!m)throw Error('SESSION_POOLER_URL is not a PostgreSQL connection string');
 const [,user,host,port,database]=m;
 if(!host.endsWith('.pooler.supabase.com')||port!=='5432')throw Error('Use the "Session pooler" string (port 5432, host ending .pooler.supabase.com)');
 if(user!=='postgres.'+ref)throw Error('SESSION_POOLER_URL and SUPABASE_URL are from different projects');
 return {ref,url:`https://${ref}.supabase.co`,key,host,port,database,password:env.DB_PASSWORD};
}

export function connectionUrl(s,user,password,ca){
 return `postgresql://${user}.${s.ref}:${encodeURIComponent(password)}@${s.host}:${s.port}/${s.database}?sslmode=verify-full&sslrootcert=${encodeURIComponent(ca.replaceAll('\\','/'))}`;
}

export function setEnv(text,values){
 for(const [k,v] of Object.entries(values)){
  const line=new RegExp('^'+k+'=.*$','m');
  text=line.test(text)?text.replace(line,()=>`${k}=${v}`):text.replace(/\n*$/,()=>`\n${k}=${v}\n`);
 }
 return text;
}

// run(sql) executes one or more statements and returns the rows of a single SELECT.
export async function setupDatabase(run,password,log=()=>{}){
 const [state]=await run("SELECT to_regclass('academy_lab_poc.task_revisions') IS NOT NULL AS migrated, EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='academy_lab_poc' AND table_name='sessions' AND column_name='seeded_at') AS seeded, to_regclass('academy_lab_poc.sheet_states') IS NOT NULL AS interactive, to_regclass('academy_lab_poc.assignments') IS NOT NULL AS activities, EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='academy_lab_poc' AND table_name='sessions' AND column_name='app') AS mail, to_regclass('academy_lab_poc.gmail_connections') IS NOT NULL AS gmail, to_regclass('academy_lab_poc.tracker_keys') IS NOT NULL AS tracker");
 if(!state.migrated){
  const [used]=await run("SELECT (SELECT count(*)::int FROM auth.users) AS users, (SELECT count(*)::int FROM pg_tables WHERE schemaname='public') AS tables");
  if(used.users||used.tables)throw Error(`Stopped: this project is not empty (${used.users} users, ${used.tables} public tables). Use a new test project.`);
 }
 const dir=new URL('../supabase/migrations/',import.meta.url);
 const files=(await readdir(dir)).filter(f=>f.endsWith('.sql')).sort();
 if(files.length!==7)throw Error('Expected exactly seven migrations; review this script before continuing');
 for(const [i,file] of files.entries()){
  if([state.migrated,state.seeded,state.interactive,state.activities,state.mail,state.gmail,state.tracker][i]){log('already applied: '+file);continue}
  await run(await readFile(new URL(file,dir),'utf8'));log('applied: '+file);
 }
 await run("DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='academy_lab_api') THEN CREATE ROLE academy_lab_api LOGIN INHERIT; END IF; END $$");
 await run('GRANT academy_lab_runtime TO academy_lab_api');
 await run(`ALTER ROLE academy_lab_api PASSWORD '${scramVerifier(password)}'`);
 log('restricted login ready: academy_lab_api');
}

async function withClient(connectionString,fn){
 const client=new pg.Client({connectionString,connectionTimeoutMillis:15000,statement_timeout:30000});
 client.on('error',()=>{});
 await client.connect();
 try{return await fn(async sql=>(await client.query(sql)).rows)}finally{await client.end()}
}

async function main(){
 const adminFile=resolve(root,'.env.admin'),envFile=resolve(root,'.env');
 const env=parseEnv(await readFile(adminFile,'utf8')),s=readSettings(env);
 const ca=resolve(root,env.DB_CA_CERT);
 await access(ca).catch(()=>{throw Error('Certificate not found: '+ca)});
 const adminUrl=connectionUrl(s,'postgres',s.password,ca),password=randomBytes(32).toString('hex');
 await withClient(adminUrl,run=>setupDatabase(run,password,m=>console.log(m)));
 const runtimeUrl=connectionUrl(s,'academy_lab_api',password,ca);
 await writeFile(envFile,setEnv(await readFile(envFile,'utf8'),{SUPABASE_URL:s.url,SUPABASE_ANON_KEY:s.key,VITE_SUPABASE_URL:s.url,VITE_SUPABASE_ANON_KEY:s.key,DATABASE_URL:runtimeUrl,DATABASE_SSL:'true'}));
 await writeFile(adminFile,setEnv(await readFile(adminFile,'utf8'),{ADMIN_DATABASE_URL:adminUrl}));
 console.log('.env updated');
 await withClient(runtimeUrl,async run=>{
  const [r]=await run("SELECT current_user AS who, (SELECT count(*)::int FROM academy_lab_poc.task_revisions) AS tasks, has_table_privilege('academy_lab_poc.entitlements','INSERT') AS can_entitle");
  if(r.who!=='academy_lab_api'||r.tasks<11||r.can_entitle)throw Error('Restricted login check failed');
  console.log('verified: restricted login reads the tasks and cannot grant entitlements');
 });
 const res=await fetch(s.url+'/auth/v1/settings',{headers:{apikey:s.key},signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw Error('Supabase Auth rejected the publishable key (HTTP '+res.status+')');
 const auth=await res.json();
 console.log('verified: Supabase Auth reachable; public sign-ups '+(auth.disable_signup?'disabled':'ENABLED - turn them off in Authentication settings'));
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 main().catch(e=>{console.error('Setup failed:',e.message);process.exitCode=1});
