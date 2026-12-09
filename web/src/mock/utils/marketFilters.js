const clean=v=>String(v??'').trim().toLowerCase();
export const emptyMarketFilters=()=>({location:'',destination:'',date:'',type:'all',wheels:'all',capacity:'',maxFare:'',fareMode:'all'});
export function filterMarket(rows,f){return rows.filter(x=>{
 if(clean(f.location)&&!clean(x.location).includes(clean(f.location)))return false;
 if(clean(f.destination)&&x.destinationMode==='preferred'&&!clean(x.destination).includes(clean(f.destination)))return false;
 if(f.date&&x.date!==f.date)return false;
 if(f.type&&f.type!=='all'&&x.spec?.type!==f.type)return false;
 if(f.wheels&&f.wheels!=='all'&&String(x.spec?.wheels)!==f.wheels)return false;
 if(f.fareMode&&f.fareMode!=='all'&&x.fareMode!==f.fareMode)return false;
 if(clean(f.capacity)&&(!Number.isFinite(Number(f.capacity))||Number(f.capacity)<0||Number(x.spec?.capacity)<Number(f.capacity)))return false;
 if(clean(f.maxFare)&&(!Number.isFinite(Number(f.maxFare))||Number(f.maxFare)<0||Number(x.fare)>Number(f.maxFare)))return false;
 return true;
}).sort((a,b)=>(a.date+' '+a.time).localeCompare(b.date+' '+b.time));}
