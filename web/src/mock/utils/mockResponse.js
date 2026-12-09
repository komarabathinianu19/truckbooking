export const ok = (message, data={}) => ({ success:true, message, data });
export const fail = (code, message, extra={}) => ({ success:false, code, message, ...extra });
