import { mockConfig as C } from '../config/mockConfig.js';
import { mockStorage } from '../storage/mockStorage.js';
import { mockDelay } from '../utils/mockDelay.js';
import { ok, fail } from '../utils/mockResponse.js';
import { getSessionUser } from './session.mock.js';
// Read-only projection of the current user's linked verification record.
export function identityStatus(user){
  const record=(mockStorage.get(C.keys.verificationRecords,[])||[]).find(r=>r.userId===user.id&&r.verificationId===user.verificationId);
  return { status:user.profileVerificationStatus||'NOT_VERIFIED', method:user.verificationMethod||record?.method||null, applicationId:user.verificationId||null,
    submittedAt:record?.submittedAt||null, approvedAt:user.profileVerificationStatus==='VERIFIED'?(record?.verifiedAt||user.verifiedAt||null):null,
    rejectionReason:user.profileVerificationStatus==='REJECTED'?(record?.rejectionReason||user.verificationReason||null):null,
    requestedCorrections:user.profileVerificationStatus==='ACTION_REQUIRED'?(record?.requestedCorrections||user.requestedCorrections||[]):[], reviewerRemarks:record?.reviewerRemarks||null };
}
export const profileMock = {
  async getProfile(){ await mockStorage.ready(); await mockDelay();
    const user = getSessionUser(); if(!user) return fail('NO_SESSION','No active session.');
    return ok('Profile',{ user:{...user, identityStatus:identityStatus(user)}, eligibleForServices: user.profileVerificationStatus==='VERIFIED' }); },
  async getVerificationStatus(){ await mockStorage.ready();
    const user = getSessionUser(); if(!user) return fail('NO_SESSION','No active session.');
    const consent = (mockStorage.get(C.keys.consents,{})||{})[user.id];
    const ch = mockStorage.get(C.keys.aadhaarChallenge);
    return ok('Verification status',{ status:user.profileVerificationStatus||'NOT_VERIFIED', method:user.verificationMethod||null, verifiedAt:user.verifiedAt||null,
      verificationId:user.verificationId||null, consentAccepted:!!(consent&&consent.consentStatus==='ACCEPTED'&&consent.consentVersion===C.aadhaar.consentVersion),
      hasActiveChallenge:!!(ch&&ch.userId===user.id&&(ch.status==='ACTIVE'||ch.status==='OTP_VERIFIED')) }); },
};
