import {Env,readCookie,sha256,json,cookie} from './_utils';
export const onRequestPost:PagesFunction<Env>=async({request,env})=>{
 const token=readCookie(request,'lm_session');
 if(token)await env.DB.prepare('DELETE FROM sessions WHERE id_hash=?').bind(await sha256(token)).run();
 return json({ok:true},200,{'Set-Cookie':cookie('lm_session','',0)});
};
