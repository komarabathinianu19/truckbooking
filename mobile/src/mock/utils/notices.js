// In-app booking notifications, stored with the booking. Ids are stable; no codes or private data inside.
export function addNotice(r,to,type,at=new Date().toISOString()){
 const seq=(r.noticeSeq||0)+1;r.noticeSeq=seq;
 r.notices=[...(r.notices||[]),{id:r.id+':'+seq,to,type,at,read:false}].slice(-60);
}
export const noticeOther=(r,actorId,type)=>addNotice(r,r.ownerId===actorId?r.customerId:r.ownerId,type);
export const noticesFor=(requests,userId)=>requests.flatMap(r=>(r.notices||[]).filter(n=>n.to===userId).map(n=>({...n,requestId:r.id,reg:r.reg}))).sort((a,b)=>b.at.localeCompare(a.at)||b.id.localeCompare(a.id,undefined,{numeric:true}));
