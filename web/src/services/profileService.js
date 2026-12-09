import { provider } from './serviceProvider.js';
const guard = async fn => { try{ return await fn(); }catch{ return { success:false, code:'UNEXPECTED_ERROR', message:'Something went wrong.' }; } };
export const getProfile = () => guard(()=>provider.profile.getProfile());
export const getVerificationStatus = () => guard(()=>provider.profile.getVerificationStatus());
