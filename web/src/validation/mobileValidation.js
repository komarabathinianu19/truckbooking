export function validateMobile(raw){
  const v=(raw||'').trim();
  if(!v) return { valid:false, code:'EMPTY_MOBILE' };
  if(/[^0-9]/.test(v)||v.length!==10||!/^[6-9]/.test(v)) return { valid:false, code:'INVALID_MOBILE' };
  return { valid:true, normalized:'+91'+v };
}
