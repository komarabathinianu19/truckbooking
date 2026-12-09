import React,{useEffect,useState} from 'react';
import {marketplace as api} from '../../services/marketplaceService.js';
import {Panel,Heading,Label,Field,Button,Actions} from './TruckUI';
export default function NoticeList({L,dateText,openBooking,version}){
 const [items,I]=useState([]),[error,E]=useState(false);
 useEffect(()=>{let live=true;api.notifications().then(x=>{if(live){I(x);E(false);}}).catch(()=>{if(live)E(true);});return()=>{live=false;};},[version]);
 const open=async n=>{try{await api.markNotificationsRead(n.requestId);}catch{}openBooking(n.requestId);};
 if(error)return <Label danger>{L('storageError')}</Label>;
 if(!items.length)return <Label>{L('noNotices')}</Label>;
 const unread=items.filter(n=>!n.read).length;
 return <>{!!unread&&<Label>{L('unreadNotices')}: {unread}</Label>}{items.slice(0,5).map(n=><Button key={n.id} tone="secondary" onPress={()=>open(n)}>{(n.read?'':'● ')+n.reg+' · '+L('notice_'+n.type)+' · '+dateText(n.at)}</Button>)}</>;
}
