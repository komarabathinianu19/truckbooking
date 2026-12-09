export const validateOtp = (otp,len=6) => new RegExp('^\\d{'+len+'}$').test(otp||'') ? { valid:true } : { valid:false, code:'OTP_INCOMPLETE' };
