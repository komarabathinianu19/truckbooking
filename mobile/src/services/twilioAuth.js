// Real SMS login OTP through the TruckHive backend (Twilio Verify). Twilio generates, texts and checks the code.
// Users, sessions and everything else still use the existing local provider; only the OTP step is real.
import { createApiClient } from './apiClient.js';
import { mockConfig as C } from '../mock/config/mockConfig.js';
import { mockStorage } from '../mock/storage/mockStorage.js';
import { ok, fail } from '../mock/utils/mockResponse.js';
import { demoAdmin } from '../mock/data/users.mock.js';
import { loadUsers, saveUsers, createSession } from '../mock/services/session.mock.js';
import { authMock } from '../mock/services/auth.mock.js';
const K = C.keys.challenge;
const mask = m => m.slice(0,3)+'******'+m.slice(-4);
const M = { sent:'OTP sent successfully', resent:'A new OTP has been sent', verified:'Verification successful',
  invalid:'The entered OTP is incorrect.', expired:'The OTP has expired. Please request a new one.', maxAttempts:'Maximum attempts reached. Please request a new OTP.',
  cooldown:'Please wait before requesting another OTP.', notFound:'No active OTP request found. Please enter your mobile number again.',
  failure:'Service temporarily unavailable. Please try again.', limited:'Too many OTP requests. Please try again later.' };
const KNOWN = { INVALID_MOBILE:'Enter a valid 10-digit Indian mobile number.', RESEND_COOLDOWN:M.cooldown, RATE_LIMITED:M.limited, MAX_ATTEMPTS:M.maxAttempts,
  OTP_EXPIRED:M.expired, INVALID_OTP:M.invalid, OTP_INCOMPLETE:'Please enter the complete 6-digit OTP.' };
// Network, timeout, misconfiguration and unknown server errors all show the generic service message.
const toFail = e => {
  if (__DEV__) {
    console.warn('[TRUCKHIVE OTP ERROR]', {
      code: e?.code,
      status: e?.status,
      message: e?.message
    });
  }

  return e?.code && KNOWN[e.code]
    ? fail(e.code, KNOWN[e.code])
    : fail('SERVICE_FAILURE', M.failure);
};
export function createTwilioAuth({ baseUrl, timeoutMs = 15000, fetchImpl } = {}) {
  const api = createApiClient({ baseUrl, timeoutMs, ...(fetchImpl ? { fetchImpl } : {}) });
  const post = (path, body) => api.request('POST', path, body);
  const newChallenge = (mobile, info = {}) => {
    const prev = mockStorage.get(K); if (prev && prev.status === 'ACTIVE') mockStorage.set(K, { ...prev, status:'INVALIDATED' });
    const now = Math.trunc(Date.now());
    const c = { challengeId:'TW'+now.toString(36)+Math.random().toString(36).slice(2,7), type:'MOBILE_LOGIN', mobileNumber:mobile, createdAt:now,
      expiresAt:now+(Number(info.expiresIn)>0?Math.trunc(info.expiresIn):600)*1000, resendAfterAt:now+(Number(info.resendAfter)>0?Math.trunc(info.resendAfter):C.resendCooldownSec)*1000,
      attempts:0, status:'ACTIVE' };
    mockStorage.set(K, c); return c;
  };
  const sendData = c => ({ challengeId:c.challengeId, expiresIn:Math.round((c.expiresAt-c.createdAt)/1000), resendAfter:Math.round((c.resendAfterAt-c.createdAt)/1000), maskedMobile:mask(c.mobileNumber) });
  async function dispatch(mobile, okMessage) {
    await mockStorage.ready();
    let info; try { info = (await post('/auth/otp/send', { mobile })).data || {}; } catch (e) { return toFail(e); }
    const c = newChallenge(mobile, info); await mockStorage.ready(); return ok(okMessage, sendData(c));
  }
  function completeLogin(mobile) {
    if (mobile === demoAdmin.mobileNumber) return fail('ACCESS_DENIED', 'Account unavailable.'); // the demo reviewer never logs in through a real OTP
    const users = loadUsers(); let user = users.find(u => u.mobileNumber === mobile); let isNewUser = false; const nowIso = new Date().toISOString();
    if (!user) { isNewUser = true;
      user = { id:'USR'+String(users.length+1).padStart(6,'0'), mobileNumber:mobile, mobileVerified:true, fullName:null, email:null, profileImage:null,
        accountStatus:'ACTIVE', profileVerificationStatus:'NOT_VERIFIED', roles:[], createdAt:nowIso, lastLoginAt:nowIso };
      users.push(user);
    } else { if (user.accountStatus && user.accountStatus !== 'ACTIVE') return fail('ACCESS_DENIED', 'Account unavailable.');
      user = { ...user, lastLoginAt:nowIso }; users[users.findIndex(u => u.id === user.id)] = user; }
    saveUsers(users); const s = createSession(user);
    return ok(M.verified, { isNewUser, sessionId:s.sessionId, user });
  }
  return {
    sendOtp: mobile => dispatch(mobile, M.sent),
    async resendOtp(challengeId) { await mockStorage.ready();
      const c = mockStorage.get(K); if (!c || c.challengeId !== challengeId || c.status === 'CONSUMED') return fail('CHALLENGE_NOT_FOUND', M.notFound);
      if (Date.now() < c.resendAfterAt) return fail('RESEND_COOLDOWN', M.cooldown);
      return dispatch(c.mobileNumber, M.resent); },
    async verifyOtp(challengeId, otp) { await mockStorage.ready();
      const c = mockStorage.get(K);
      if (!c || c.challengeId !== challengeId || c.status !== 'ACTIVE') return fail('CHALLENGE_NOT_FOUND', M.notFound);
      if (Date.now() > c.expiresAt) { mockStorage.set(K, { ...c, status:'EXPIRED' }); await mockStorage.ready(); return fail('OTP_EXPIRED', M.expired); }
      if (c.attempts >= C.maxAttempts) return fail('MAX_ATTEMPTS', M.maxAttempts);
      try { await post('/auth/otp/verify', { mobile:c.mobileNumber, code:otp }); }
      catch (e) {
        if (e?.code === 'INVALID_OTP') { const attempts = c.attempts + 1; const done = attempts >= C.maxAttempts;
          mockStorage.set(K, { ...c, attempts, ...(done ? { status:'MAX_ATTEMPTS' } : {}) }); await mockStorage.ready();
          return done ? fail('MAX_ATTEMPTS', M.maxAttempts) : fail('INVALID_OTP', M.invalid, { attemptsLeft:C.maxAttempts-attempts }); }
        if (e?.code === 'MAX_ATTEMPTS' || e?.code === 'OTP_EXPIRED') { mockStorage.set(K, { ...c, status:e.code === 'OTP_EXPIRED' ? 'EXPIRED' : 'MAX_ATTEMPTS' }); await mockStorage.ready(); }
        return toFail(e);
      }
      mockStorage.set(K, { ...c, attempts:Math.min(c.attempts + 1, 5), status:'CONSUMED' });
      const r = completeLogin(c.mobileNumber); await mockStorage.ready(); return r; },
    getActiveChallenge: () => authMock.getActiveChallenge(),
    cancelChallenge: () => authMock.cancelChallenge(),
    getDemoHint: () => null, // real codes arrive by SMS; nothing to show
  };
}
