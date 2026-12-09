import { mockConfig } from '../config/mockConfig.js';
import { mockStorage } from '../storage/mockStorage.js';
import { getSessionUser } from './session.mock.js';
import { ok, fail } from '../utils/mockResponse.js';

const KEY = mockConfig.keys.notifications;
const records = () => mockStorage.get(KEY, []);
let writeQueue = Promise.resolve();
function serialized(action) {
  const run = writeQueue.then(async () => { await mockStorage.ready(); return action(); });
  writeQueue = run.catch(() => {});
  return run;
}
const authorized = userId => Boolean(userId && getSessionUser()?.id === userId);
const denied = () => fail('NOTIFICATION_ACCESS_DENIED', 'Notification access denied.');
const copy = record => ({ ...record });
const nonempty = value => typeof value === 'string' && value.trim().length > 0;

// Internal event producer, intended for trusted mock decision services only.
// Do not expose through normal user-facing provider methods. This is demo storage,
// not a production authorization boundary.
const OUTBOX = mockConfig.keys.notificationOutbox;
const pending = () => mockStorage.get(OUTBOX, []);
// The event is already committed in its source ledger. Persist a retry intent before
// writing the notification, retaining its original ID and timestamp on retries.
async function deliver(n) {
  const existing=records().find(v=>v.id===n.id);
  if(!existing) await mockStorage.persist(KEY,[...records(),n]);
  if(pending().some(v=>v.id===n.id)) {
    try { await mockStorage.persist(OUTBOX,pending().filter(v=>v.id!==n.id)); }
    catch { /* already delivered; retry will deduplicate */ }
  }
  return ok('Notification saved',{notification:copy(existing||n),created:!existing});
}
async function retryPending(userId){
  let failed=0;
  // Reconcile only exact durable event metadata written with an authoritative record.
  const verificationEvents=mockStorage.get(mockConfig.keys.verificationRecords,[]).flatMap(r=>(r.notificationEvents||[]).filter(n=>n.applicationId===(r.verificationId||r.applicationId)&&n.recipientUserId===r.userId));
  const candidates=[...new Map([...verificationEvents,...pending()].filter(n=>n.recipientUserId===userId&&n.type?.startsWith('IDENTITY_')).map(n=>[n.id,n])).values()];
  for(const n of candidates.filter(n=>!records().some(v=>v.id===n.id)||pending().some(v=>v.id===n.id))) {
    try { await deliver(n); } catch { failed++; }
  }
  return failed;
}
export function createNotification(event) {
  return serialized(async () => {
    const { recipientUserId, type, titleKey, messageKey, applicationId, revision } = event || {};
    if (!type?.startsWith('IDENTITY_') || !mockStorage.get(mockConfig.keys.users,[]).some(u=>u.id===recipientUserId)||![recipientUserId,type,titleKey,messageKey,applicationId].every(nonempty) || !Number.isSafeInteger(revision) || revision < 0) return fail('INVALID_NOTIFICATION', 'Invalid notification event.');
    const id=JSON.stringify([recipientUserId,applicationId,revision,type]);
    const existing=records().find(n=>n.id===id);
    if(existing) return ok('Notification already exists',{notification:copy(existing),created:false});
    const notification=pending().find(n=>n.id===id)||{id,recipientUserId,type,titleKey,messageKey,applicationId,relatedRecordId:applicationId,bookingId:null,revision,parameters:{},issueId:null,destination:'profile',createdAt:typeof event.createdAt==='string'&&Number.isFinite(Date.parse(event.createdAt))?event.createdAt:new Date().toISOString(),read:false};
    let queued=false;
    try { if(!pending().some(n=>n.id===id)) await mockStorage.persist(OUTBOX,[...pending(),notification]); queued=true; } catch { /* attempt direct delivery if retry intent unavailable */ }
    try { return await deliver(notification); }
    catch { return fail(queued?'NOTIFICATION_RETRY_PENDING':'NOTIFICATION_WRITE_FAILED','Notification not saved.'); }
  });
}

export const notificationMock = {
  getNotifications(userId) { return serialized(async()=>{
    if (!authorized(userId)) return denied();
    const retryFailures=await retryPending(userId);
    const notifications = records().filter(n => n.recipientUserId === userId && n.type?.startsWith('IDENTITY_')).map(copy).sort((a,b) => b.createdAt.localeCompare(a.createdAt));
    return ok('Notifications retrieved', { notifications, retryFailures });
  }); },
  getUnreadCount(userId) { return serialized(async()=>{
    if (!authorized(userId)) return denied();
    const retryFailures=await retryPending(userId);
    return ok('Unread count', { count: records().filter(n => n.recipientUserId === userId && n.type?.startsWith('IDENTITY_') && !n.read).length, retryFailures });
  }); },
  markAsRead(userId, notificationId) {
    return serialized(async () => {
      if (!authorized(userId)) return denied();
      const all = records();
      const record = all.find(n => n.id === notificationId && n.recipientUserId === userId && n.type?.startsWith('IDENTITY_'));
      if (!record) return fail('NOTIFICATION_NOT_FOUND', 'Notification not found.');
      if (!record.read) await mockStorage.persist(KEY, all.map(n => n.id === record.id ? { ...n, read: true, readAt: new Date().toISOString() } : n));
      return ok('Notification marked as read');
    });
  },
  markAllAsRead(userId) {
    return serialized(async () => {
      if (!authorized(userId)) return denied();
      const all = records();
      const count = all.filter(n => n.recipientUserId === userId && n.type?.startsWith('IDENTITY_') && !n.read).length;
      if (count) {
        const readAt = new Date().toISOString();
        await mockStorage.persist(KEY, all.map(n => n.recipientUserId === userId && n.type?.startsWith('IDENTITY_') && !n.read ? { ...n, read: true, readAt } : n));
      }
      return ok('Notifications marked as read', { count });
    });
  },
};

// Embed exact notification intent in the authoritative application before commit.
// A decision is never inferred from a historical status. Reconciliation only uses saved intents.
export function attachVerificationEvent(type,record,createdAt=new Date().toISOString()) {
  const applicationId=record.verificationId,revision=Number(record.revisionNumber??0),recipientUserId=record.userId;
  const id=JSON.stringify([recipientUserId,applicationId,revision,type]);
  const titleKey=type==='IDENTITY_SUBMITTED'?'finalCEvents.IDENTITY_SUBMITTED':`verificationNotifications.${type}.title`;
  const messageKey=type==='IDENTITY_SUBMITTED'?'finalCEvents.IDENTITY_SUBMITTED':`verificationNotifications.${type}.message`;
  const prior=record.notificationEvents||[];
  if(!prior.some(n=>n.id===id))record.notificationEvents=[...prior,{id,recipientUserId,type,titleKey,messageKey,applicationId,relatedRecordId:applicationId,bookingId:null,revision,parameters:{},issueId:null,destination:'profile',createdAt,read:false}];
  return record;
}
export async function notifyVerificationEvent(type, record) {
  const revision=Number(record.revisionNumber??0),intent=(record.notificationEvents||[]).find(n=>n.type===type&&n.revision===revision);
  // New producers must supply committed intent. Legacy callers cannot invent historical notifications.
  if(!intent)return false;
  try {const result=await createNotification(intent);if(!result.success)console.warn('Mock notification event not saved',type);return result.success===true;}
  catch {console.warn('Mock notification event not saved',type);return false;}
}
