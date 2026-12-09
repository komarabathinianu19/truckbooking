// Format validation only. A well-formed number is NOT proof of identity; authentication happens in the (simulated) provider.
export const AADHAAR_LENGTH = 12;
export const sanitizeAadhaar = raw => String(raw||'').replace(/\D/g,'').slice(0,AADHAAR_LENGTH);
export const formatAadhaar = raw => sanitizeAadhaar(raw).replace(/(\d{4})(?=\d)/g,'$1 ');
export const validateAadhaar = raw => { const d = String(raw||'').replace(/\D/g,'');
  if(!d) return { valid:false, code:'EMPTY_AADHAAR' };
  return /^[2-9]\d{11}$/.test(d) ? { valid:true, normalized:d } : { valid:false, code:'INVALID_AADHAAR' }; };
