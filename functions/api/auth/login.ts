import {Env,bodyJson,json,passwordHash,issueSession,cookie} from './_utils';
export const onRequestPost:PagesFunction<Env>=async({request,env})=>{
 try{
  const b=await bodyJson(request),email=String(b.email||'').trim().toLowerCase(),password=String(b.password||'');
  if(!email||!password||password.length>128)return json({error:'Invalid email or password.'},400);
  const u=await env.DB.prepare('SELECT id,full_name,email,password_hash,password_salt,role,status FROM users WHERE email=?').bind(email).first<{id:string;full_name:string;email:string;password_hash:string;password_salt:string;role:string;status:string}>();
  if(!u||u.status!=='active'||await passwordHash(password,u.password_salt)!==u.password_hash)return json({error:'Invalid email or password.'},401);
  const s=await issueSession(u.id,env);
  return json({user:{id:u.id,fullName:u.full_name,email:u.email,role:u.role}},200,{'Set-Cookie':cookie('lm_session',s.token,s.ttl)});
 }catch{return json({error:'Unable to sign in.'},400);}
};
