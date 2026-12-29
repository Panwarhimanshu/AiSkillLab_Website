import pg from 'pg';
export function postgres(config){
 const pool=new pg.Pool({connectionString:config.db,ssl:config.dbSsl?{rejectUnauthorized:true}:undefined,max:10,statement_timeout:15000});
 return {query:(q,p)=>pool.query(q,p),async tx(fn){const c=await pool.connect();try{await c.query('BEGIN');const out=await fn(c);await c.query('COMMIT');return out}catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}},close:()=>pool.end()};
}
export const one=async(c,q,p)=> (await c.query(q,p)).rows[0]??null;
export const many=async(c,q,p)=> (await c.query(q,p)).rows;
export const S='academy_lab_poc';
