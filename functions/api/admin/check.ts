import {Env,currentUser,json} from '../auth/_utils';
export const onRequestGet:PagesFunction<Env>=async({request,env})=>{
 const u=await currentUser(request,env);
 if(!u)return json({error:'Authentication required.'},401);
 if(u.role!=='admin')return json({error:'Administrator access required.'},403);
 return json({ok:true,user:{id:u.id,fullName:u.full_name,email:u.email,role:u.role}});
};
