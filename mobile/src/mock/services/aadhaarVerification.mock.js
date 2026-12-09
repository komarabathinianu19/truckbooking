import {attachVerificationEvent,notifyVerificationEvent} from './notifications.mock.js';
import {commitIdentity} from './identityCommit.mock.js';
// Simulated automatic Aadhaar verification. Nothing here is real UIDAI authentication.
import { mockConfig as C } from '../config/mockConfig.js';
import { mockStorage } from '../storage/mockStorage.js';
import { mockDelay } from '../utils/mockDelay.js';
import { ok, fail } from '../utils/mockResponse.js';
import { aadhaarMessages as M, findFixtureByNumber } from '../data/aadhaar.mock.js';
import { identityRecords } from '../data/identity.mock.js';
import { seedVerificationRecords } from '../data/verificationRecords.mock.js';
import { loadUsers, saveUsers, getSessionUser,isMockAdmin } from './session.mock.js';
const A = C.aadhaar, KC = C.keys.aadhaarChallenge, KS = C.keys.consents, KR = C.keys.verificationRecords;
const TYPE = 'AADHAAR_VERIFICATION', METHOD = 'AUTOMATIC_AADHAAR';
const records = () => mockStorage.get(KR) || seedVerificationRecords;
const getChallenge = (user, id) => { const c = mockStorage.get(KC); return c && c.type===TYPE && c.userId===user.id && (!id || c.challengeId===id) ? c : null; };
const setChallenge = (c, patch) => { const n = { ...c, ...patch }; mockStorage.set(KC, n); return n; };
const setUserStatus = (user, status) => { const us = loadUsers(); const i = us.findIndex(u=>u.id===user.id); if(i>=0){ us[i] = { ...us[i], profileVerificationStatus:status }; saveUsers(us); } };
const send = c => ({ challengeId:c.challengeId, expiresIn:A.otpValiditySec, resendAfter:A.resendCooldownSec, maskedMobile:c.linkedMobileMasked });
const resolveIdentity = c => c.identityRef === "CUSTOM_DEMO" && /^\d{4}$/.test(c.demoSuffix || "") ? { ...identityRecords.DEMO_ID_001, fullName: "Sample User Demo", maskedAadhaar: "XXXX XXXX " + c.demoSuffix, photo: {kind:"MOCK_AVATAR", initials:"SU", bgColor:"#1266B1"} } : identityRecords[c.identityRef];
const newChallenge = (user, identityRef, linkedMobileMasked, demoSuffix) => {
  const prev = getChallenge(user); if(prev && (prev.status==='ACTIVE'||prev.status==='OTP_VERIFIED')) setChallenge(prev,{ status:'INVALIDATED' });
  const now = Date.now();
  const c = { challengeId:'AH'+now.toString(36)+Math.random().toString(36).slice(2,7), userId:user.id, type:TYPE, identityRef, linkedMobileMasked, ...(demoSuffix ? {demoSuffix} : {}),
    createdAt:now, expiresAt:now+A.otpValiditySec*1000, resendAfterAt:now+A.resendCooldownSec*1000, attempts:0, status:'ACTIVE' };
  mockStorage.set(KC, c); return c;
};
// Wraps a handler: storage ready, simulated latency, simulated outage, authenticated user required.
const guarded = fn => async (...args) => { await mockStorage.ready(); await mockDelay();
  if(A.simulateServiceFailure) return fail('SERVICE_FAILURE',M.failure);
  const user = getSessionUser(); if(!user) return fail('NO_SESSION','No active session.');
  if(isMockAdmin(user)) return fail('ACCESS_DENIED','Reviewer accounts cannot submit identity applications.');
  if(user.profileVerificationStatus==='PENDING_REVIEW') return fail('PENDING_REVIEW','Pending review.');
  const result=await fn(user, ...args);await mockStorage.ready();return result; };
export const aadhaarMock = {
  saveConsent: guarded(async (user) => {
    if(user.profileVerificationStatus==='PENDING_REVIEW') return fail('PENDING_REVIEW','Pending review.');
  if(user.profileVerificationStatus==='VERIFIED') return fail('ALREADY_VERIFIED',M.already);
    const all = mockStorage.get(KS,{}) || {};
    const consent = { userId:user.id, method:METHOD, consentStatus:'ACCEPTED', consentVersion:A.consentVersion, consentTimestamp:new Date().toISOString() };
    mockStorage.set(KS,{ ...all, [user.id]:consent }); return ok('Consent recorded',{ consent }); }),
  sendOtp: guarded(async (user, aadhaarNumber) => {
    if(user.profileVerificationStatus==='PENDING_REVIEW') return fail('PENDING_REVIEW','Pending review.');
  if(user.profileVerificationStatus==='VERIFIED') return fail('ALREADY_VERIFIED',M.already);
    const consent = (mockStorage.get(KS,{})||{})[user.id];
    if(!consent || consent.consentStatus!=='ACCEPTED' || consent.consentVersion!==A.consentVersion) return fail('CONSENT_REQUIRED',M.consentRequired);
    const n = String(aadhaarNumber||'').replace(/\D/g,'');
    if(!/^[2-9]\d{11}$/.test(n)) return fail('INVALID_AADHAAR',M.invalidAadhaar);
    const fx = findFixtureByNumber(n);
    const c = fx ? newChallenge(user, fx.identityRef, fx.linkedMobileMasked) : newChallenge(user, 'CUSTOM_DEMO', 'XXXXXX' + String(user.mobileNumber).slice(-4), n.slice(-4)); setUserStatus(user,'IN_PROGRESS');
    return ok(M.sent, send(c)); }),
  resendOtp: guarded(async (user, challengeId) => {
    const c = getChallenge(user, challengeId); if(!c||c.status==='INVALIDATED'||c.status==='REJECTED') return fail('CHALLENGE_NOT_FOUND',M.notFound);
    if(c.status==='CONSUMED'||c.status==='OTP_VERIFIED') return fail('CHALLENGE_CONSUMED',M.consumed);
    if(Date.now()<c.resendAfterAt) return fail('RESEND_COOLDOWN',M.cooldown);
    const n = newChallenge(user, c.identityRef, c.linkedMobileMasked, c.demoSuffix); setUserStatus(user,'IN_PROGRESS');
    return ok(M.resent, send(n)); }),
  verifyOtp: guarded(async (user, challengeId, otp) => {
    const c = getChallenge(user, challengeId); if(!c||c.status==='INVALIDATED'||c.status==='REJECTED') return fail('CHALLENGE_NOT_FOUND',M.notFound);
    if(c.status==='CONSUMED') return fail('CHALLENGE_CONSUMED',M.consumed);
    if(c.status==='OTP_VERIFIED') return fail('DUPLICATE_SUBMISSION','Already verified.');
    if(c.status==='EXPIRED') return fail('OTP_EXPIRED',M.expired);
    if(c.status==='MAX_ATTEMPTS') return fail('MAX_ATTEMPTS',M.maxAttempts);
    if(Date.now()>c.expiresAt){ setChallenge(c,{ status:'EXPIRED' }); return fail('OTP_EXPIRED',M.expired); }
    const attempts = c.attempts+1;
    if(otp!==A.otp){
      if(attempts>=A.maxAttempts){ setChallenge(c,{ attempts, status:'MAX_ATTEMPTS' }); setUserStatus(user,'FAILED'); return fail('MAX_ATTEMPTS',M.maxAttempts); }
      setChallenge(c,{ attempts }); return fail('INVALID_OTP',M.invalid,{ attemptsLeft:A.maxAttempts-attempts }); }
    setChallenge(c,{ attempts, status:'OTP_VERIFIED', otpVerifiedAt:Date.now() });
    return ok(M.verified,{ challengeId:c.challengeId }); }),
  getActiveChallenge: async () => { await mockStorage.ready();
    const user = getSessionUser(); if(!user) return fail('NO_SESSION','No active session.');
  if(isMockAdmin(user)) return fail('ACCESS_DENIED','Reviewer accounts cannot submit identity applications.');
    const c = getChallenge(user); if(!c||(c.status!=='ACTIVE'&&c.status!=='OTP_VERIFIED')) return fail('CHALLENGE_NOT_FOUND',M.notFound);
    return ok('Active challenge',{ ...send(c), status:c.status, resendAfterAt:c.resendAfterAt, expiresAt:c.expiresAt }); },
  getIdentityDetails: guarded(async (user, challengeId) => {
    const c = getChallenge(user, challengeId); if(!c||c.status==='INVALIDATED'||c.status==='REJECTED'||c.status==='EXPIRED'||c.status==='MAX_ATTEMPTS') return fail('CHALLENGE_NOT_FOUND',M.notFound);
    if(c.status==='CONSUMED') return fail('CHALLENGE_CONSUMED',M.consumed);
    if(c.status!=='OTP_VERIFIED') return fail('CHALLENGE_INVALID','OTP not verified.');
    const id = resolveIdentity(c); if(A.simulateIdentityUnavailable||!id) return fail('IDENTITY_UNAVAILABLE',M.identityUnavailable);
    return ok('Identity details',{ challengeId:c.challengeId, identity:{ ...id, verificationMethod:METHOD } }); }),
  confirm: guarded(async (user, challengeId) => {
    const c = getChallenge(user, challengeId); if(!c||c.status==='INVALIDATED'||c.status==='REJECTED'||c.status==='EXPIRED'||c.status==='MAX_ATTEMPTS') return fail('CHALLENGE_NOT_FOUND',M.notFound);
    if(c.status==='CONSUMED') return fail('DUPLICATE_SUBMISSION','Already submitted.');
    if(c.status!=='OTP_VERIFIED') return fail('CHALLENGE_INVALID','OTP not verified.');
    const consent = (mockStorage.get(KS,{})||{})[user.id]; if(!consent) return fail('CONSENT_REQUIRED',M.consentRequired);
    const id = resolveIdentity(c); if(A.simulateIdentityUnavailable||!id) return fail('IDENTITY_UNAVAILABLE',M.identityUnavailable);
    setChallenge(c,{ status:'CONSUMED' }); // consume first so a double submit cannot create two records
    const list = [...records()]; let n = list.length+1; const pad = x => String(x).padStart(3,'0'); while(list.some(r=>r.verificationId==='KYC_AUTO_'+pad(n))) n++;
    const verifiedAt = new Date().toISOString();
    const record = { verificationId:'KYC_AUTO_'+pad(n), userId:user.id, fullName:id.fullName, mobileNumber:user.mobileNumber, method:METHOD, status:'VERIFIED', approvalType:'AUTOMATIC',
      identitySource:'MOCK_AADHAAR', maskedAadhaar:id.maskedAadhaar, authenticationReference:'DEMO_AUTH_'+pad(n), consentAccepted:true, consentVersion:consent.consentVersion,
      consentAt:consent.consentTimestamp, verifiedAt, adminVisible:true, demoMode:true };
    
    const us = loadUsers(); const i = us.findIndex(u=>u.id===user.id); // update in place: never a duplicate account, mobileNumber untouched
    const updated = { ...us[i], fullName:id.fullName, dateOfBirth:id.dateOfBirth, gender:id.gender, profileImage:id.photo, address:id.address, maskedAadhaar:id.maskedAadhaar,
      profileVerificationStatus:'VERIFIED', verificationMethod:METHOD, approvalType:'AUTOMATIC', identitySource:'MOCK_AADHAAR', verifiedAt, verificationId:record.verificationId };
    us[i] = updated; attachVerificationEvent('IDENTITY_APPROVED',record,verifiedAt);await commitIdentity([...list,record],us,record.verificationId,user.id);await notifyVerificationEvent('IDENTITY_APPROVED',record);
    return ok('Verification complete',{ user:updated, record }); }),
  cancel: guarded(async (user, challengeId, reason) => {
    const c = getChallenge(user, challengeId||undefined);
    if(c && (c.status==='ACTIVE'||c.status==='OTP_VERIFIED')) setChallenge(c,{ status: reason==='DETAILS_INCORRECT' ? 'REJECTED' : 'INVALIDATED', closeReason:reason||'USER_CANCELLED' });
    if(user.profileVerificationStatus==='IN_PROGRESS'||user.profileVerificationStatus==='FAILED') setUserStatus(user,'NOT_VERIFIED');
    return ok('Cancelled'); }),
  getRecords: async () => { await mockStorage.ready(); await mockDelay(); const u=getSessionUser();if(!u)return fail('NO_SESSION','No active session.');return ok('Verification records',{ records:records().filter(r=>r.userId===u.id) }); },
  getDemoNumber: () => '2000 0000 1234',
  getDemoHint: () => A.otp,
};
