// HTTP client for backend mode. Errors are Error(message = UI label key). Never falls back to mock data.
export function createApiClient({baseUrl,timeoutMs=15000,getToken=()=>null,fetchImpl=(...a)=>globalThis.fetch(...a)}={}){
 const make=(code,status,key)=>Object.assign(new Error(key),{code,status});
 const keyFor=s=>s===401||s===403?'access':s===409?'stale':'apiUnavailable';
 async function once(method,path,body,{signal,idempotencyKey,headers}={}){
  if(!baseUrl)throw make('NOT_CONFIGURED',0,'apiNotConfigured');
  const ctl=new AbortController();let timedOut=false;const timer=setTimeout(()=>{timedOut=true;ctl.abort();},timeoutMs);
  const abort=()=>ctl.abort();signal?.addEventListener('abort',abort);
  try{
   const token=await getToken(),form=typeof FormData!=='undefined'&&body instanceof FormData;
   const res=await fetchImpl(baseUrl.replace(/\/$/,'')+path,{method,signal:ctl.signal,body:body===undefined?undefined:form?body:JSON.stringify(body),
    headers:{Accept:'application/json',...(body!==undefined&&!form?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{}),...(idempotencyKey?{'Idempotency-Key':idempotencyKey}:{}),...headers}});
   let data=null;const raw=await res.text();if(raw){try{data=JSON.parse(raw);}catch{throw make('BAD_RESPONSE',res.status,'apiUnavailable');}}
   if(!res.ok)throw make(data?.code||'HTTP_'+res.status,res.status,data?.messageKey||keyFor(res.status));
   return data;
  }catch(e){if(e.code)throw e;throw timedOut?make('TIMEOUT',0,'apiTimeout'):make(signal?.aborted?'CANCELLED':'NETWORK',0,'apiUnavailable');}
  finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
 }
 // Only reads are retried. Writes carry an idempotency key and are never retried automatically.
 async function request(method,path,body,opts={}){
  try{return await once(method,path,body,opts);}
  catch(e){if(method==='GET'&&(e.code==='NETWORK'||e.status>=502))return once(method,path,body,opts);throw e;}
 }
 return {request};
}
