import pg from 'pg';
import {createClient} from '@supabase/supabase-js';
import {uuid} from '../api/config.mjs';
const [command,...args]=process.argv.slice(2);
const config=process.env;
const valid=x=>uuid(x);
async function operator(method,path,data){
 const r=await fetch(config.PUBLIC_API_URL+path,{method,headers:{'x-internal-key':config.OPERATOR_KEY,'content-type':'application/json'},...(data?{body:JSON.stringify(data)}:{})});
 const out=await r.json();if(!r.ok)throw Error(out.error||'Operator request failed');console.log(JSON.stringify(out,null,2));
}
switch(command){
 case 'list':await operator('GET','/internal/operator/sessions');break;
 case 'ready':if(!valid(args[0])||!args[1]||args[2]!=='--confirm-isolated-worker')throw Error('admin ready SESSION_ID WORKER_REF --confirm-isolated-worker');await operator('POST','/internal/operator/sessions/'+args[0]+'/remote-ready',{worker_ref:args[1],isolated_worker_confirmed:true});break;
 case 'cleanup':if(!valid(args[0])||args[1]!=='--confirm-worker-destroyed')throw Error('admin cleanup SESSION_ID --confirm-worker-destroyed');await operator('POST','/internal/operator/sessions/'+args[0]+'/cleanup',{cleanup_confirmed:true});break;
 case 'reconcile':if(!valid(args[0])||args[1]!=='--confirm-provider-reconciled')throw Error('admin reconcile SESSION_ID --confirm-provider-reconciled');await operator('POST','/internal/operator/sessions/'+args[0]+'/reconcile',{reconciliation_confirmed:true});break;
 case 'instructor':{
  if(!valid(args[0])||!['on','off'].includes(args[1]))throw Error('admin instructor USER_UUID on|off');if(!config.ADMIN_DATABASE_URL)throw Error('Set ADMIN_DATABASE_URL for this one shell only.');
  const client=new pg.Client({connectionString:config.ADMIN_DATABASE_URL,ssl:config.DATABASE_SSL==='true'?{rejectUnauthorized:true}:undefined});await client.connect();
  try{const r=await client.query('UPDATE academy_lab_poc.entitlements SET instructor=$2 WHERE user_id=$1',[args[0],args[1]==='on']);if(!r.rowCount)throw Error('Run entitle for this user first.');console.log('Instructor '+args[1]+' for '+args[0])}finally{await client.end()}break;
 }
 case 'entitle':
 case 'revoke':{
  if(!valid(args[0])||(command==='entitle'&&!args.includes('--adult-consent-confirmed')))throw Error('admin entitle USER_UUID --adult-consent-confirmed [--monitoring-opt-in] | admin revoke USER_UUID');
  if(!config.ADMIN_DATABASE_URL)throw Error('Set ADMIN_DATABASE_URL for this one shell only.');
  const client=new pg.Client({connectionString:config.ADMIN_DATABASE_URL,ssl:config.DATABASE_SSL==='true'?{rejectUnauthorized:true}:undefined});await client.connect();try{
   if(command==='entitle')await client.query("INSERT INTO academy_lab_poc.entitlements(user_id,allowed,adult_test_participant,monitoring_allowed,policy_version,notice_accepted_at) VALUES($1,true,true,$2,'pilot-v1',now()) ON CONFLICT(user_id) DO UPDATE SET allowed=true,adult_test_participant=true,monitoring_allowed=excluded.monitoring_allowed,policy_version=excluded.policy_version,notice_accepted_at=excluded.notice_accepted_at",[args[0],args.includes('--monitoring-opt-in')]);
   else await client.query('UPDATE academy_lab_poc.entitlements SET allowed=false,monitoring_allowed=false WHERE user_id=$1',[args[0]]);
   console.log('Entitlement '+command+' completed for '+args[0]);
  }finally{await client.end()}break;
 }
 default:console.log('Commands: list | ready | cleanup | reconcile | entitle | instructor | revoke. Read README.md first.');process.exitCode=1;
}
