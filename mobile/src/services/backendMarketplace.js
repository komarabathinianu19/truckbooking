// Backend adapter: same method names as the mock service, mapped to openapi.yaml.
const key=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);
const e=encodeURIComponent;
export function createBackendMarketplace(client){
 const get=p=>client.request('GET',p);
 const send=(m,p,b={})=>client.request(m,p,b,{idempotencyKey:key()});
 const list=async p=>{const items=[];let cursor='';do{const page=await get(p+(cursor?'?cursor='+e(cursor):''));if(!page||!Array.isArray(page.items))throw new Error('apiUnavailable');items.push(...page.items);cursor=page.nextCursor||'';}while(cursor);return items;};
 return {
  list:()=>list('/trucks'), draft:()=>send('POST','/trucks'), save:(id,data)=>send('PUT',`/trucks/${e(id)}`,data), submit:id=>send('POST',`/trucks/${e(id)}/submit`),
  reviews:()=>list('/admin/trucks'), decide:(id,revision,status,checks,remarks,targets=[])=>send('POST',`/admin/trucks/${e(id)}/decision`,{revision,status,checks,remarks,targets}),
  availability:()=>list('/listings/mine'), market:()=>list('/listings'), catalog:()=>list('/catalog'),
  checkAvailability:(truckId,data,listingId)=>send('POST',`/trucks/${e(truckId)}/availability/check`,{...data,listingId}),
  saveAvailabilityDraft:(truckId,data)=>send('PUT',`/trucks/${e(truckId)}/availability/draft`,data),
  publish:(truckId,data)=>send('POST','/listings',{...data,truckId}), updateListing:(id,data)=>send('PUT',`/listings/${e(id)}`,data), withdrawListing:id=>send('POST',`/listings/${e(id)}/withdraw`),
  makeAvailable:id=>send('POST',`/trucks/${e(id)}/make-available`), requests:()=>list('/bookings'),
  request:(listingId,data)=>send('POST',`/listings/${e(listingId)}/bookings`,data),
  respond:(id,action,amount)=>send('POST',`/bookings/${e(id)}/response`,{action,amount}),
  notifications:()=>list('/notifications'), markNotificationsRead:id=>send('POST',`/bookings/${e(id)}/notifications/read`),
  adminIssues:()=>list('/admin/issues'), adminIssueReply:(id,issueId,note,resolve=false)=>send('POST',`/admin/bookings/${e(id)}/issues/${e(issueId)}`,{note,resolve}),
  trip:(id,action,data={})=>send('POST',`/bookings/${e(id)}/trip/${e(action)}`,data),
  aftercare:(id,action,data={})=>send('POST',`/bookings/${e(id)}/aftercare/${e(action)}`,data),
 };
}
