import { randomBytes, createHash, createCipheriv, createDecipheriv, timingSafeEqual } from 'node:crypto';
export const random = (n=32) => randomBytes(n).toString('base64url');
export const hash = value => createHash('sha256').update(value).digest();
export const uuid = value => typeof value==='string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
export class Fault extends Error { constructor(status,code,message){super(message||code);this.status=status;this.code=code;} }
export const check = (condition,status,code,message) => { if(!condition) throw new Fault(status,code,message); };
export function safeEqual(a,b){ if(typeof a!=='string'||typeof b!=='string')return false;return timingSafeEqual(hash(a),hash(b)); }
export function cryptoBox(hex){
  if(!/^[a-f0-9]{64}$/i.test(hex||''))throw Error('TOKEN_KEY_HEX must contain 32 random bytes in hex');
  const key=Buffer.from(hex,'hex');
  return {
    seal(text){const nonce=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,nonce);return [nonce, cipher.update(text,'utf8'),cipher.final(),cipher.getAuthTag()].map(v=>v.toString('base64url')).join('.')},
    open(box){const [iv,a,b,tag]=box.split('.').map(v=>Buffer.from(v,'base64url'));const d=createDecipheriv('aes-256-gcm',key,iv);d.setAuthTag(tag);return Buffer.concat([d.update(a),d.update(b),d.final()]).toString('utf8')}
  }
}
export function loadConfig(env=process.env){
  const required=k=>{if(!env[k])throw Error('Missing '+k);return env[k]};
  const origin=required('WEB_ORIGIN'),api=required('PUBLIC_API_URL');
  for(const s of [origin,api]){const u=new URL(s);if(u.origin!==s||(!['127.0.0.1','localhost'].includes(u.hostname)&&u.protocol!=='https:'))throw Error('Use an exact HTTPS origin (localhost HTTP permitted)');}
  const n8nKey=required('N8N_INTERNAL_KEY'),operatorKey=required('OPERATOR_KEY');
  if(n8nKey.length<32||operatorKey.length<32||n8nKey===operatorKey)throw Error('Use different random internal and operator secrets, at least 32 chars');
  const upstream=env.REMOTE_UPSTREAM_WS||'ws://127.0.0.1:6901';
  const u=new URL(upstream);if(u.protocol!=='ws:'||u.hostname!=='127.0.0.1'||u.username||u.password||u.search||u.hash)throw Error('Remote upstream must be a fixed loopback WebSocket');
  const db=required('DATABASE_URL');
  const cfg={origin,api,port:Number(env.API_PORT||4000),host:env.API_HOST||'127.0.0.1',db,dbSsl:env.DATABASE_SSL==='true',supabaseUrl:required('SUPABASE_URL'),supabaseKey:required('SUPABASE_ANON_KEY'),clientId:required('GOOGLE_CLIENT_ID'),clientSecret:required('GOOGLE_CLIENT_SECRET'),redirect:api+'/v1/oauth/google/callback',box:cryptoBox(required('TOKEN_KEY_HEX')),n8nKey,operatorKey,remote:env.REMOTE_MODE_APPROVED==='true',upstream,demo:false,xapi:env.XAPI_ENDPOINT?{endpoint:env.XAPI_ENDPOINT,key:required('XAPI_KEY'),secret:required('XAPI_SECRET')}:null,sheet:{max:Number(env.SHEET_MAX_SESSIONS||3),channel:env.SHEET_BROWSER_CHANNEL||'chrome',executablePath:env.SHEET_BROWSER_PATH||undefined}};
  if(!Number.isInteger(cfg.port)||cfg.port<1||cfg.port>65535)throw Error('Invalid API_PORT');
  return cfg;
}
