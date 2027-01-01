import {Env,currentUser,json} from './_utils';
export const onRequestGet:PagesFunction<Env>=async({request,env})=>{
 const u=await currentUser(request,env);
 return json({user:u?{id:u.id,fullName:u.full_name,email:u.email,role:u.role}:null});
};
