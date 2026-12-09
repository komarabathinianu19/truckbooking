import {demoAdmin,isMockAdmin} from '../data/users.mock.js';
import { mockConfig as C } from '../config/mockConfig.js';
import { mockStorage } from '../storage/mockStorage.js';
import { mockDelay } from '../utils/mockDelay.js';
import { ok, fail } from '../utils/mockResponse.js';
import { otpMessages as M } from '../data/otp.mock.js';
import { loadUsers, saveUsers, createSession, mockReviewEnabled } from './session.mock.js';
const K = C.keys.challenge;
const otpFor = mobile => mobile===demoAdmin.mobileNumber?C.demoAdminOtp:C.demoOtp;
// Only the reserved reviewer login may provision this fictional account. No role input is accepted.
const provisionDemoReviewer = () => {const rows=loadUsers();const existing=rows.find(v=>v.id===demoAdmin.id||v.mobileNumber===demoAdmin.mobileNumber);if(existing){if(!isMockAdmin(existing))throw Error('booking.access');return existing;}const row={...demoAdmin,roles:[...demoAdmin.roles]};mockStorage.set(C.keys.users,[...rows,row]);return row;};
const mask = m => m.slice(0,3)+'******'+m.slice(-4);
const newChallenge = mobile => {
  const prev = mockStorage.get(K); if(prev && prev.status==='ACTIVE') mockStorage.set(K,{...prev,status:'INVALIDATED'});
  const now = Date.now();
  const c = { challengeId:'CH'+now.toString(36)+Math.random().toString(36).slice(2,7), type:'MOBILE_LOGIN', mobileNumber:mobile, createdAt:now,
    expiresAt:now+C.otpValiditySec*1000, resendAfterAt:now+C.resendCooldownSec*1000, attempts:0, status:'ACTIVE' };
  mockStorage.set(K,c); return c;
};
const sendData = c => ({ challengeId:c.challengeId, expiresIn:C.otpValiditySec, resendAfter:C.resendCooldownSec, maskedMobile:mask(c.mobileNumber) });
export const authMock = {
  async sendOtp(mobile){ await mockStorage.ready(); await mockDelay();
    if(C.simulateServiceFailure) return fail('SERVICE_FAILURE',M.failure);
    const c=newChallenge(mobile); await mockStorage.ready(); return ok(M.sent, sendData(c)); },
  async resendOtp(challengeId){ await mockStorage.ready(); await mockDelay();
    if(C.simulateServiceFailure) return fail('SERVICE_FAILURE',M.failure);
    const c = mockStorage.get(K); if(!c||c.challengeId!==challengeId||c.status==='CONSUMED') return fail('CHALLENGE_NOT_FOUND',M.notFound);
    if(Date.now()<c.resendAfterAt) return fail('RESEND_COOLDOWN',M.cooldown);
    const next=newChallenge(c.mobileNumber); await mockStorage.ready(); return ok(M.resent, sendData(next)); },
  async verifyOtp(challengeId, otp){ await mockStorage.ready(); await mockDelay();
    if(C.simulateServiceFailure) return fail('SERVICE_FAILURE',M.failure);
    const c = mockStorage.get(K);
    if(!c||c.challengeId!==challengeId||c.status!=='ACTIVE') return fail('CHALLENGE_NOT_FOUND',M.notFound);
    if(Date.now()>c.expiresAt){ mockStorage.set(K,{...c,status:'EXPIRED'}); await mockStorage.ready(); return fail('OTP_EXPIRED',M.expired); }
    if(c.attempts>=C.maxAttempts) return fail('MAX_ATTEMPTS',M.maxAttempts);
    const attempts = c.attempts+1;
    if(otp!==otpFor(c.mobileNumber)){ mockStorage.set(K,{...c,attempts}); await mockStorage.ready();
      return attempts>=C.maxAttempts ? fail('MAX_ATTEMPTS',M.maxAttempts) : fail('INVALID_OTP',M.invalid,{attemptsLeft:C.maxAttempts-attempts}); }
    mockStorage.set(K,{...c,attempts,status:'CONSUMED'});
    if(c.mobileNumber===demoAdmin.mobileNumber){if(!mockReviewEnabled())return fail('ACCESS_DENIED','Authorized demo reviewer only.');try{provisionDemoReviewer();}catch{return fail('ACCESS_DENIED','Reserved demo reviewer account unavailable.');}}
    const users = loadUsers(); let user = users.find(u=>u.mobileNumber===c.mobileNumber); let isNewUser=false; const nowIso=new Date().toISOString();
    if(!user){ isNewUser=true;
      user = { id:'USR'+String(users.length+1).padStart(6,'0'), mobileNumber:c.mobileNumber, mobileVerified:true, fullName:null, email:null, profileImage:null,
        accountStatus:'ACTIVE', profileVerificationStatus:'NOT_VERIFIED', roles:[], createdAt:nowIso, lastLoginAt:nowIso };
      users.push(user);
    } else { if(user.accountStatus&&user.accountStatus!=='ACTIVE')return fail('ACCESS_DENIED','Account unavailable.'); user = {...user, lastLoginAt:nowIso}; users[users.findIndex(u=>u.id===user.id)] = user; }
    saveUsers(users);
    const s = createSession(user);
    await mockStorage.ready();
    return ok(M.verified,{ isNewUser, sessionId:s.sessionId, user }); },
  async getActiveChallenge(){ await mockStorage.ready(); const c = mockStorage.get(K);
    if(!c||c.status!=='ACTIVE') return fail('CHALLENGE_NOT_FOUND',M.notFound);
    return ok('Active challenge',{ ...sendData(c), resendAfterAt:c.resendAfterAt, expiresAt:c.expiresAt }); },
  async cancelChallenge(){ await mockStorage.ready(); const c = mockStorage.get(K); if(c&&c.status==='ACTIVE') mockStorage.set(K,{...c,status:'INVALIDATED'}); await mockStorage.ready(); return ok('Cancelled'); },
  getDemoHint(){ const c=mockStorage.get(K);return otpFor(c?.mobileNumber); },
};
