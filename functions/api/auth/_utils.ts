export interface Env { DB: D1Database; SESSION_TTL_HOURS?: string; }
const enc = new TextEncoder();
export function json(data: unknown, status = 200, headers: HeadersInit = {}) {
 return Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}});
}
export function cookie(name:string,value:string,maxAge:number) {
 return `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}
export function readCookie(req:Request,name:string) {
 const item=(req.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(name+'='));
 return item?item.slice(name.length+1):null;
}
export async function sha256(value:string) {
 const b=await crypto.subtle.digest('SHA-256',enc.encode(value));
 return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
export function randomToken(bytes=32) {
 return [...crypto.getRandomValues(new Uint8Array(bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
}
export async function passwordHash(password:string,salt:string) {
 const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:310000},key,256);
 return [...new Uint8Array(bits)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
export async function currentUser(req:Request,env:Env) {
 const token=readCookie(req,'lm_session'); if(!token)return null;
 return env.DB.prepare("SELECT u.id,u.full_name,u.email,u.role,u.status FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.id_hash=? AND s.expires_at>datetime('now') AND u.status='active'")
 .bind(await sha256(token)).first<{id:string;full_name:string;email:string;role:string;status:string}>();
}
export async function issueSession(userId:string,env:Env) {
 const token=randomToken(); const ttl=Math.max(1,Math.min(720,Number(env.SESSION_TTL_HOURS||168)))*3600;
 await env.DB.prepare("INSERT INTO sessions(id_hash,user_id,expires_at) VALUES(?,?,datetime('now',?))")
 .bind(await sha256(token),userId,`+${ttl} seconds`).run();
 return {token,ttl};
}
export async function bodyJson(req:Request) {
 if(Number(req.headers.get('Content-Length')||0)>12000)throw new Error('Request too large');
 return await req.json() as Record<string,unknown>;
}
