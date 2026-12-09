import {assertIdentityRecovery,reconcileIdentityJournal} from './identityCommit.mock.js';
import { mockConfig } from '../config/mockConfig.js';
import { mockStorage } from '../storage/mockStorage.js';
import { mockDelay } from '../utils/mockDelay.js';
import { ok, fail } from '../utils/mockResponse.js';
import { seedUsers, demoAdmin, isMockAdmin } from '../data/users.mock.js';
const K = mockConfig.keys;
export const loadUsers = () => { let u = mockStorage.get(K.users); if(!u){ u = seedUsers; mockStorage.set(K.users,u);} return u; };
// A linked verified identity must agree with the authoritative verification record.
export function trustedIdentity(u){if(!u||u.profileVerificationStatus!=='VERIFIED')return false;if(!u.verificationId)return false;return mockStorage.get(K.verificationRecords,[]).some(r=>r.verificationId===u.verificationId&&r.userId===u.id&&r.status==='VERIFIED');}
export const saveUsers = u => { const previous=loadUsers(); for(const row of u){const old=previous.find(v=>v.id===row.id);if(isMockAdmin(row)&&!isMockAdmin(old))throw Error('booking.access');if(!isMockAdmin(row)&&[row.role,...(Array.isArray(row.roles)?row.roles:[])].some(r=>['MOCK_ADMIN','ADMIN','SUPER_ADMIN','SUPERADMIN'].includes(String(r).toUpperCase())) )throw Error('booking.access');}return mockStorage.set(K.users,u); };
export {isMockAdmin};
export const mockReviewEnabled = () => (import.meta.env?.DEV===true||typeof __DEV__!=='undefined'&&__DEV__===true);
export const isAuthorizedReviewer = () => mockReviewEnabled()&&isMockAdmin(getSessionUser());
export const createSession = user => { const s={ sessionId:'mock-'+Date.now().toString(36)+Math.random().toString(36).slice(2,8), userId:user.id, expiresAt:Date.now()+mockConfig.sessionTtlMs }; mockStorage.set(K.session,s); return s; };
const usable=u=>!!u&&(!u.accountStatus||u.accountStatus==='ACTIVE');
export const getSessionUser = () => { assertIdentityRecovery(); const s = mockStorage.get(K.session); if(!s||Date.now()>s.expiresAt) return null; const u=loadUsers().find(u=>u.id===s.userId);if(usable(u)&&u.profileVerificationStatus==='VERIFIED'&&!trustedIdentity(u))throw Error('storage.recoveryRequired');return usable(u)?u:null; };
export const sessionMock = {
  async restoreSession(){ await mockStorage.ready(); await reconcileIdentityJournal(); await mockDelay();
    const s = mockStorage.get(K.session); if(!s) return fail('NO_SESSION','No active session.');
    if(Date.now()>s.expiresAt){ mockStorage.remove(K.session); return fail('SESSION_EXPIRED','Your session has expired. Please log in again.'); }
    const user = loadUsers().find(u=>u.id===s.userId);
    if(!usable(user)){ mockStorage.remove(K.session); return fail('INVALID_SESSION','Invalid session. Please log in again.'); }
    if(user.profileVerificationStatus==='VERIFIED'&&!trustedIdentity(user))throw Error('storage.recoveryRequired');return ok('Session restored',{ sessionId:s.sessionId, user }); },
  async logout(){ mockStorage.remove(K.session); await mockStorage.ready(); return ok('Logged out'); },
};
