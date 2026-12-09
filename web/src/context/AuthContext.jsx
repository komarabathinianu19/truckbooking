import {mockStorage} from '../mock/storage/mockStorage.js';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import * as authService from '../services/authService.js';
import * as profileService from '../services/profileService.js';
const Ctx = createContext(null);
export function AuthProvider({ children }){
  const [user, setUser] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => { let live = true;
    authService.restoreSession().then(r => { if(!live) return; if(r.success){ setUser(r.data.user); setSessionId(r.data.sessionId); } else if(r.code!=='NO_SESSION') setError(r.code); setInitializing(false); }).catch(()=>{if(live){setError('storage.recoveryRequired');setInitializing(false);}});
    return () => { live = false; }; }, []);
  const retryStorage=useCallback(async()=>{setLoading(true);setUser(null);setSessionId(null);try{await mockStorage.retry();const r=await authService.restoreSession();if(r.success){setUser(r.data.user);setSessionId(r.data.sessionId);}if(r.code==='storage.recoveryRequired'){setError(r.code);return false;}setError(null);return true;}catch{setError('storage.recoveryRequired');return false;}finally{setLoading(false);}},[]);
  const reportStorageError=useCallback(()=>setError('storage.recoveryRequired'),[]);
  const login = useCallback(data => { setUser(data.user); setSessionId(data.sessionId); setError(null); }, []);
  const logout = useCallback(async()=>{setLoading(true);try{const r=await authService.logout();if(!r.success)return false;setUser(null);setSessionId(null);setError(null);return true;}finally{setLoading(false);}},[]);
  // Re-reads the persisted user (e.g. after identity verification) so Profile and Home update immediately.
  const refreshUser = useCallback(async () => { try{const r = await profileService.getProfile(); if(r.success) setUser(current=>current?.id===r.data.user.id?r.data.user:current); return r;}catch(e){if(e?.message==='storage.recoveryRequired')setError('storage.recoveryRequired');return {success:false,code:'storage.recoveryRequired'};} }, []);
  useEffect(()=>{ if(!sessionId) return; const refresh=()=>{refreshUser();}; window.addEventListener('focus',refresh); window.addEventListener('storage',refresh); return ()=>{window.removeEventListener('focus',refresh);window.removeEventListener('storage',refresh);}; },[sessionId,refreshUser]);
  return <Ctx.Provider value={{ user, sessionId, isAuthenticated:!!user, initializing, loading, error, login, logout, refreshUser, retryStorage, reportStorageError, recoveryReason:mockStorage.diagnostic().reason, recoveryCategory:mockStorage.diagnostic().category }}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
