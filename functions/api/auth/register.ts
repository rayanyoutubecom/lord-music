import {Env,bodyJson,json,passwordHash,randomToken,issueSession,cookie} from './_utils';
export const onRequestPost:PagesFunction<Env>=async({request,env})=>{
 try{
  const b=await bodyJson(request), fullName=String(b.fullName||'').trim().slice(0,100),email=String(b.email||'').trim().toLowerCase().slice(0,254),password=String(b.password||'');
  if(fullName.length<2||!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)||password.length<12||password.length>128)return json({error:'Enter a valid name/email and a password of 12–128 characters.'},400);
  if(await env.DB.prepare('SELECT id FROM users WHERE email=?').bind(email).first())return json({error:'An account with this email already exists.'},409);
  const id=crypto.randomUUID(),salt=randomToken(16),hash=await passwordHash(password,salt);
  await env.DB.prepare("INSERT INTO users(id,full_name,email,password_hash,password_salt,role) VALUES(?,?,?,?,?,'user')").bind(id,fullName,email,hash,salt).run();
  const session=await issueSession(id,env);
  return json({user:{id,fullName,email,role:'user'}},201,{'Set-Cookie':cookie('lm_session',session.token,session.ttl)});
 }catch{return json({error:'Unable to create account.'},400);}
};
