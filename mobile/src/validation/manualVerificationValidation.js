// Stage 03A — manual verification validation. Returns translation-ready error CODES (resolved as manualVerification.errors.<CODE>).
const ISO = /^\d{4}-\d{2}-\d{2}$/;
export const GENDERS = ['MALE','FEMALE','OTHER','PREFER_NOT_TO_SAY'];
export const parseIsoDate = s => { if(!ISO.test(s||'')) return null; const [y,m,d] = s.split('-').map(Number); const dt = new Date(y,m-1,d); return dt.getFullYear()===y && dt.getMonth()===m-1 && dt.getDate()===d ? dt : null; };
const today = () => { const n = new Date(); return new Date(n.getFullYear(),n.getMonth(),n.getDate()); };
export const todayIso = () => { const n = today(); return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0'); };
export const sanitizePin = v => String(v||'').replace(/\D/g,'').slice(0,6);
export function validateDateOfBirth(v){ if(!v) return 'REQUIRED'; const d = parseIsoDate(v); if(!d) return 'INVALID_DATE'; const t = today(); if(d>t) return 'DOB_FUTURE';
  const min = new Date(t); min.setFullYear(min.getFullYear()-18); if(d>min) return 'DOB_UNDERAGE'; const max = new Date(t); max.setFullYear(max.getFullYear()-120); if(d<max) return 'INVALID_DATE'; return null; }
export function validatePersonalDetails(v){ v = v||{}; const errors = {}; const s = k => String(v[k]==null?'':v[k]).trim();
  ['fullName','addressLine1','villageCity','district','state'].forEach(k=>{ if(!s(k)) errors[k] = 'REQUIRED'; });
  if(s('fullName') && (s('fullName').length<2 || s('fullName').length>80 || /[0-9<>]/.test(s('fullName')))) errors.fullName = 'INVALID_NAME';
  const dob = validateDateOfBirth(s('dateOfBirth')); if(dob) errors.dateOfBirth = dob;
  if(s('gender') && !GENDERS.includes(s('gender'))) errors.gender = 'INVALID_GENDER';
  if(!s('pinCode')) errors.pinCode = 'REQUIRED'; else if(!/^\d{6}$/.test(s('pinCode'))) errors.pinCode = 'INVALID_PIN';
  return { valid:Object.keys(errors).length===0, errors }; }
export const normalizePersonalDetails = v => { const o = {}; ['fullName','dateOfBirth','gender','addressLine1','addressLine2','villageCity','district','state','pinCode'].forEach(k=>{ o[k] = String(v[k]==null?'':v[k]).trim(); }); return o; };
