import React,{useCallback,useEffect,useState} from 'react';
import {marketplace as api} from '../../services/marketplaceService.js';
import {Panel,Heading,Label,Field,Button} from './TruckUI.jsx';
function Issue({i,L,reload}){
 const [note,N]=useState(''),[error,E]=useState(''),[busy,B]=useState(false);
 const send=async resolve=>{if(busy)return;B(true);E('');try{await api.adminIssueReply(i.requestId,i.id,note,resolve);N('');await reload();}catch(e){E(e.message);}finally{B(false);}};
 return <Panel><Heading>{i.reg} · {i.requestId}</Heading><Label>{L(i.bookingStatus)}</Label>{i.messages.map((m,n)=><Label key={n}>{L(m.by==='owner'?'truckOwnerLabel':m.by==='admin'?'admin':'customer')}: {m.text}</Label>)}<Field L={L} label={L('tripRemarks')} value={note} onChange={N}/>{!!error&&<Label danger>{L(error)}</Label>}<div className="flex flex-wrap gap-2"><Button tone="secondary" onPress={()=>send(false)}>{L('act_replyIssue')}</Button><Button onPress={()=>send(true)}>{L('resolveIssue')}</Button></div></Panel>;
}
export default function AdminIssues({L}){
 const [items,I]=useState(null),[error,E]=useState(false);
 const reload=useCallback(()=>api.adminIssues().then(x=>{I(x);E(false);}).catch(()=>E(true)),[]);
 useEffect(()=>{reload();},[reload]);
 return <><Panel><Heading>{L('escalatedIssues')}</Heading><Label>{L('adminLimit')}</Label>{error?<Label danger>{L('storageError')}</Label>:items&&!items.length&&<Label>{L('empty')}</Label>}<Button tone="secondary" onPress={reload}>{L('refreshList')}</Button></Panel>{(items||[]).map(i=><Issue key={i.id} i={i} L={L} reload={reload}/>)}</>;
}
