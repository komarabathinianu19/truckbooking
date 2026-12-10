export { setAadhaarTesterToken } from '../mock/services/aadhaarVerification.mock.js';
import { provider } from './serviceProvider.js';
import { validateAadhaar } from '../validation/aadhaarValidation.js';
import { validateOtp } from '../validation/otpValidation.js';
const guard = async fn => { try{ return await fn(); }catch{ return { success:false, code:'UNEXPECTED_ERROR', message:'Something went wrong.' }; } };
const p = () => provider.aadhaar;
export const saveVerificationConsent = data => guard(async()=> data&&data.accepted ? p().saveConsent() : { success:false, code:'CONSENT_REQUIRED', message:'Consent is required.' });
export const sendAadhaarOtp = data => guard(async()=>{ const r = validateAadhaar(data&&data.aadhaarNumber); return r.valid ? p().sendOtp(r.normalized) : { success:false, code:r.code, message:'Invalid Aadhaar number.' }; });
export const verifyAadhaarOtp = (challengeId, otp) => guard(async()=>{ const r = validateOtp(otp); return r.valid ? p().verifyOtp(challengeId, otp) : { success:false, code:r.code, message:'Enter the 6-digit OTP.' }; });
export const resendAadhaarOtp = challengeId => guard(()=>p().resendOtp(challengeId));
export const getIdentityDetails = challengeId => guard(()=>p().getIdentityDetails(challengeId));
export const confirmAutomaticVerification = data => guard(()=>p().confirm(data&&data.challengeId));
export const getVerificationRecords = () => guard(()=>p().getRecords());
// Extras used by the UI: resume an in-flight challenge after refresh, cancel / reject, and development-only hints.
export const getActiveAadhaarChallenge = () => guard(()=>p().getActiveChallenge());
export const cancelAadhaarVerification = (challengeId, reason) => guard(()=>p().cancel(challengeId, reason));
export const getDemoAadhaarNumber = () => p().getDemoNumber();
export const getDemoAadhaarOtpHint = () => p().getDemoHint();

// Manual identity uses basic personal details and selfie video only.
export const getManualVerificationDraft = () => guard(()=>provider.manual.getDraft());
export const clearManualVerificationDraft = () => guard(()=>provider.manual.clearDraft());
