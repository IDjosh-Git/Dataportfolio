/* Private cloud recovery with optimistic concurrency. Never writes published project rows. */
(()=>{'use strict';
 const revisions=new Map();
 async function identity(){
  const client=window.supabaseClient;if(!client)throw Error('Sign in to enable cloud recovery.');
  const {data,error}=await client.auth.getUser();if(error||!data?.user?.id)throw Error('Sign in to enable cloud recovery.');
  return {client,user:data.user};
 }
 const recordKey=(user,key)=>`${user.id}:${key}`;
 async function read(key){
  const {client,user}=await identity();
  const {data,error}=await client.from('portfolio_workspace_state').select('value,revision,updated_at').eq('user_id',user.id).eq('key',key).maybeSingle();
  if(error)throw Error('Cloud recovery unavailable. Check the workspace migration and your connection.');
  revisions.set(recordKey(user,key),data?.revision??null);return data;
 }
 async function write(key,value){
  const {client,user}=await identity(),id=recordKey(user,key);
  if(!revisions.has(id))await read(key);
  const revision=revisions.get(id),next=crypto.randomUUID();
  const row={user_id:user.id,key,value,revision:next,updated_at:new Date().toISOString()};
  const result=revision===null?await client.from('portfolio_workspace_state').insert(row).select('revision'):
   await client.from('portfolio_workspace_state').update(row).eq('user_id',user.id).eq('key',key).eq('revision',revision).select('revision');
  if(result.error?.code==='23505'||(!result.error&&!result.data?.length))throw Object.assign(Error('A newer cloud draft exists. Restore it before saving more changes.'),{code:'conflict'});
  if(result.error)throw Error('Cloud save failed. Your local recovery is still available.');
  revisions.set(id,next);return next;
 }
 async function remove(key){
  const {client,user}=await identity(),id=recordKey(user,key);if(!revisions.has(id))await read(key);
  const revision=revisions.get(id);if(revision===null)return;
  const {data,error}=await client.from('portfolio_workspace_state').delete().eq('user_id',user.id).eq('key',key).eq('revision',revision).select('revision');
  if(error)throw Error('Cloud recovery could not be removed.');if(!data?.length)throw Object.assign(Error('Cloud recovery changed in another tab. Restore it before discarding.'),{code:'conflict'});
  revisions.set(id,null);
 }
 window.PortfolioCloudState=Object.freeze({read,write,remove,identity});
})();
