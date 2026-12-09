const raw={appEnv:process.env.EXPO_PUBLIC_APP_ENV,mode:process.env.EXPO_PUBLIC_API_MODE,baseUrl:process.env.EXPO_PUBLIC_API_BASE_URL,timeout:process.env.EXPO_PUBLIC_API_TIMEOUT_MS};
export function resolveConfig(r){
 const appEnv=r.appEnv||'development',mode=r.mode||'mock';
 if(!['development','staging','production'].includes(appEnv))throw new Error('Invalid app environment: '+appEnv);
 if(!['mock','backend'].includes(mode))throw new Error('Invalid API mode: '+mode);
 // Demo OTPs and the mock administrator must never ship as production.
 if(appEnv==='production'&&mode!=='backend')throw new Error('Production requires backend API mode.');
 return {appEnv,mode,baseUrl:r.baseUrl||'',timeoutMs:Number(r.timeout)>0?Number(r.timeout):15000};
}
export const appConfig=resolveConfig(raw);
