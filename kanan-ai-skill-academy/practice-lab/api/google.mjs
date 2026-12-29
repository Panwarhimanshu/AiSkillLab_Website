import { setDefaultResultOrder } from 'node:dns';
import { Fault, check, hash, random } from './config.mjs';
import { gmailAdapter } from './gmail.mjs';
import { fieldMask } from './sheets-validator.mjs';
export const SCOPE='https://www.googleapis.com/auth/drive.file';
export class ProviderError extends Error{
 constructor(code,{retry=false,status=0,retryAfter=0}={}){super(code);this.code=code;this.retry=retry;this.status=status;this.retryAfter=retryAfter;}
}
// Some networks advertise IPv6 to Google without it working, which stalls requests for seconds.
setDefaultResultOrder('ipv4first');
const base='https://sheets.googleapis.com/v4/spreadsheets';
const tokenUrl='https://oauth2.googleapis.com/token';
async function request(fetcher,url,options={}){
 const read=!options.method||options.method==='GET';let res;
 // Reads are safe to repeat, so give up early and try once more. Writes are sent only once.
 for(let i=0;!res;i++)try{res=await fetcher(url,{...options,signal:AbortSignal.timeout(read?6000:18000)})}catch{if(!read||i>0)throw new ProviderError('GOOGLE_NETWORK',{retry:true})}
 if(!res.ok){let data;try{data=await res.json()}catch{};const off=/SERVICE_DISABLED|accessNotConfigured|has not been used in project/.test(JSON.stringify(data??''));const auth=data?.error==='invalid_grant'||res.status===401;throw new ProviderError(auth?'GOOGLE_AUTH_REVOKED':off?'GOOGLE_API_DISABLED':res.status===403?'GOOGLE_ACCESS_DENIED':res.status===404?'GOOGLE_FILE_NOT_FOUND':'GOOGLE_HTTP_'+res.status,{retry:res.status===429||res.status>=500,status:res.status,retryAfter:Math.min(60,Math.max(0,Number(res.headers.get('Retry-After'))||0))})}
 try{return await res.json()}catch{throw new ProviderError('GOOGLE_BAD_RESPONSE',{retry:true})}
}
export function googleAdapter(cfg,fetcher=fetch){
 const form=values=>({method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams(values)});
 function authUrl(state,verifier,scopes=[SCOPE],choose=false){
  const url=new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search=new URLSearchParams({client_id:cfg.clientId,redirect_uri:cfg.redirect,response_type:'code',scope:scopes.join(' '),access_type:'offline',prompt:choose?'consent select_account':'consent',state,code_challenge_method:'S256',code_challenge:hash(verifier).toString('base64url')}).toString();return url.href;
 }
 async function exchange(code,verifier,scopes=[SCOPE]){const t=await request(fetcher,tokenUrl,form({client_id:cfg.clientId,client_secret:cfg.clientSecret,code,code_verifier:verifier,redirect_uri:cfg.redirect,grant_type:'authorization_code'}));
  const given=String(t.scope||'').split(/\s+/);if(!t.refresh_token||!scopes.every(s=>given.includes(s)))throw new ProviderError('GOOGLE_SCOPE_OR_REFRESH_MISSING');return t.refresh_token;
 }
 async function access(refresh){const t=await request(fetcher,tokenUrl,form({client_id:cfg.clientId,client_secret:cfg.clientSecret,refresh_token:refresh,grant_type:'refresh_token'}));if(!t.access_token)throw new ProviderError('GOOGLE_BAD_TOKEN');return t.access_token;}
 const headers=token=>({authorization:'Bearer '+token,'content-type':'application/json'});
 // RAW everywhere: text from instructors or hints is never run as a formula.
 const put=(token,id,range,values)=>request(fetcher,base+'/'+encodeURIComponent(id)+'/values/'+encodeURIComponent(range)+'?valueInputOption=RAW',{method:'PUT',headers:headers(token),body:JSON.stringify({values})});
 const column=n=>String.fromCharCode(64+n);
 function tasksTab({tasks}){
  const wrap={wrapStrategy:'WRAP',verticalAlignment:'TOP'},text=(v,bold)=>({userEnteredValue:{stringValue:String(v)},userEnteredFormat:{...wrap,...(bold?{textFormat:{bold:true},backgroundColor:{red:.91,green:.94,blue:.99}}:{})}});
  return {properties:{title:'Tasks',gridProperties:{rowCount:tasks.length+5,columnCount:6,frozenRowCount:1}},data:[{columnMetadata:[40,190,380,100,300,420].map(pixelSize=>({pixelSize})),rowData:[{values:['#','Task','What to do in the Practice tab','Status','What to fix','Hints'].map(v=>text(v,true))},...tasks.map((t,i)=>({values:[i+1,t.title,t.instructions,'Not started','',''].map(v=>text(v))}))]}]};
 }
 const STATUS={passed:'Correct',in_progress:'In progress',not_started:'Not started'};
 async function writeTasks(token,id,{tasks},view){return put(token,id,'Tasks!D2:F'+(tasks.length+1),view.tasks.map(t=>[STATUS[t.status],t.feedback??(t.status==='passed'?'':view.notice??''),t.status==='passed'?'':t.hints.map((h,i)=>`Hint ${i+1}: ${h}`).join('\n')]))}
 async function create(token,sessionId,activity){
  const out=await request(fetcher,base+'?fields=spreadsheetId,sheets(properties(sheetId,title))',{method:'POST',headers:headers(token),body:JSON.stringify({properties:{title:'Academy Sheets Lab - '+sessionId.slice(0,8)},sheets:[{properties:{title:'Practice',gridProperties:{rowCount:100,columnCount:15}}},...(activity?[tasksTab(activity)]:[])]})});
  const practice=out.sheets?.find(s=>s.properties?.title==='Practice');
  if(!/^[\w-]{20,120}$/.test(out.spreadsheetId||'')||!Number.isInteger(practice?.properties?.sheetId))throw new ProviderError('GOOGLE_CREATE_UNCERTAIN');
  return {spreadsheetId:out.spreadsheetId,sheetId:practice.properties.sheetId};
 }
 async function seed(token,id,activity){if(activity?.id)return put(token,id,'Practice!A1:'+column(activity.data[0].length)+activity.data.length,activity.data);return request(fetcher,base+'/'+encodeURIComponent(id)+'/values/'+encodeURIComponent('Practice!A1:E5')+'?valueInputOption=RAW',{method:'PUT',headers:headers(token),body:JSON.stringify({values:[['Product','Revenue','','Task','Answer'],['Laptop',50000,'','Total (SUM)',''],['Mouse',12500,'','Average (AVERAGE)',''],['Keyboard',22500,'','Maximum (MAX)',''],['Monitor',40000,'','','']]})});}
 async function snapshot(token,id,range='Practice!A1:E5'){const url=new URL(base+'/'+encodeURIComponent(id));url.searchParams.set('ranges',range);url.searchParams.set('fields',fieldMask.replace('userEnteredValue,effectiveValue','userEnteredValue,effectiveValue,userEnteredFormat(backgroundColor,borders,horizontalAlignment,numberFormat,textFormat,wrapStrategy)'));return request(fetcher,url,{headers:headers(token)});}
 async function revoke(refresh){const r=await fetcher('https://oauth2.googleapis.com/revoke',{...form({token:refresh}),signal:AbortSignal.timeout(10000)});if(!r.ok)throw new ProviderError('GOOGLE_REVOCATION_UNCONFIRMED');}
 return {authUrl,exchange,access,create,seed,snapshot,writeTasks,revoke,mail:gmailAdapter(request,fetcher)};
}
export const linkFor=s=>s.spreadsheet_id?'https://docs.google.com/spreadsheets/d/'+encodeURIComponent(s.spreadsheet_id)+'/edit#gid='+s.sheet_id:null;
