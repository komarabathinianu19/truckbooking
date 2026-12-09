import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import en from '../translations/en'; import te from '../translations/te'; import hi from '../translations/hi';
const dict = { en, te, hi };
const lookup = (d,k) => k in d ? d[k] : k.split('.').reduce((o,p)=>o && typeof o==='object' ? o[p] : undefined, d);
const LOCALES = { en:'en-IN', te:'te-IN', hi:'hi-IN' };
const warned = new Set();
const report = k => { if(typeof __DEV__!=='undefined' && __DEV__ && !warned.has(k)){ warned.add(k); console.warn('[i18n] missing translation key: '+k); } };
const interp = (s,v) => v ? s.replace(/\{\{(\w+)\}\}/g,(m,n)=>v[n]!=null?String(v[n]):m) : s;
// Date-only strings (YYYY-MM-DD) are parsed as local dates so they never shift by timezone.
const toDate = v => { if(v instanceof Date) return v; const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v)); return m ? new Date(+m[1],+m[2]-1,+m[3]) : new Date(v); };
const fmtDate = (lang,v,withTime) => { if(!v) return ''; const d = toDate(v); if(isNaN(d)) return String(v);
  try{ return new Intl.DateTimeFormat(LOCALES[lang]||'en-IN', withTime?{ day:'numeric', month:'long', year:'numeric', hour:'2-digit', minute:'2-digit' }:{ day:'numeric', month:'long', year:'numeric' }).format(d); }
  catch{ return withTime?d.toLocaleString():d.toLocaleDateString(); } };

export const LANGUAGES = [{ code:'en', label:'English' },{ code:'te', label:'తెలుగు' },{ code:'hi', label:'हिन्दी' }];
const KEY = 'truckhive_mobile_language';
const Ctx = createContext(null);
export function LanguageProvider({ children }){
  const [lang,setLang] = useState(null); const [ready,setReady] = useState(false);
  useEffect(()=>{ AsyncStorage.getItem(KEY).then(v=>{ if(v) setLang(v); }).catch(()=>{}).finally(()=>setReady(true)); },[]);
  const setLanguage = useCallback(c=>{ setLang(c); AsyncStorage.setItem(KEY,c).catch(()=>{}); },[]);
  const active = Object.hasOwn(dict,lang)?lang:'en';
  const t = useCallback((k,v) => { let s = lookup(dict[active],k);
    if(typeof s!=='string'){ s = lookup(dict.en,k); if(typeof s!=='string'){ report(k); return lookup(dict[active],'finalC.unknownLabel') || lookup(dict.en,'finalC.unknownLabel'); } if(active!=='en') report(active+':'+k); }
    return interp(s,v); },[active]);
  const err = useCallback((code,fallback) => { for(const k of ['err.'+code,'errors.'+code,'manualErrors.'+code]){ const s = lookup(dict[active],k); if(typeof s==='string') return s; const e = lookup(dict.en,k); if(typeof e==='string') return e; }
    return fallback ?? dict.en['err.UNEXPECTED_ERROR']; },[active]);
  const formatDate = useCallback((v,withTime) => fmtDate(active,v,withTime),[active]);
  return <Ctx.Provider value={{ lang:active, hasChosen:Object.hasOwn(dict,lang), ready, setLanguage, t, err, formatDate }}>{children}</Ctx.Provider>;
}
export const useLanguage = () => useContext(Ctx);
