import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  customerApi,
  getCustomerSession
} from './customerApi.js';

import {
  commitIdentity,
  reconcileIdentityJournal
} from './identityCommit.mock.js';

import {
  mockConfig as C
} from '../config/mockConfig.js';

import {
  mockStorage
} from '../storage/mockStorage.js';

import {
  seedUsers,
  isMockAdmin
} from '../data/users.mock.js';

import {
  seedVerificationRecords
} from '../data/verificationRecords.mock.js';

const K = C.keys;

const METHOD = 'AUTOMATIC_AADHAAR';

const RESERVED_ADMIN_MOBILE = '+919000000001';

// Standard responses.

function fail(code, message) {
  return {
    success: false,
    code,
    message
  };
}

function ok(message, data) {
  return {
    success: true,
    message,
    data
  };
}

// Load existing customer records.

function users() {
  const existing = mockStorage.get(K.users);

  if (existing) {
    return existing;
  }

  const initial = seedUsers.map(user => ({
    ...user
  }));

  mockStorage.set(K.users, initial);

  return initial;
}

// Load existing verification records.

function records() {
  return mockStorage.get(
    K.verificationRecords
  ) || seedVerificationRecords;
}

// Normalize mobile numbers for comparison.

function normalizeMobile(value) {

  const digits = String(value || '')
    .replace(/\D/g, '');

  if (digits.length === 10) {
    return '+91' + digits;
  }

  if (
    digits.length === 12 &&
    digits.startsWith('91')
  ) {
    return '+' + digits;
  }

  return '';
}

// Validate backend customer data.

function validCustomer(customer) {

  return Boolean(

    customer &&

    typeof customer.id === 'string' &&

    customer.id.startsWith('CUS_') &&

    /^\+91[6-9]\d{9}$/.test(
      customer.mobileNumber
    ) &&

    customer.mobileNumber !==
      RESERVED_ADMIN_MOBILE &&

    customer.role === 'CUSTOMER' &&

    customer.accountStatus === 'ACTIVE' &&

    customer.mobileVerified === true &&

    typeof customer.demoMode === "boolean" &&

    [
      'NOT_VERIFIED',
      'DEMO_VERIFIED'
    ].includes(
      customer.profileVerificationStatus
    )
  );
}

// Ensure the backend session still belongs
// to the customer being synchronized.

function sessionMatches(customerId) {

  const session = getCustomerSession();

  return Boolean(
    session &&
    session.customerId === customerId
  );
}

// Retrieve locally synchronized customer.

export function getCachedCustomer(customerId) {

  return users().find(
    user => user.id === customerId
  ) || null;
}

// Validate backend-confirmed synthetic identity.

function validIdentity(data) {

  const identity = data?.identity;

  return Boolean(

    data &&

    typeof data.challengeId === 'string' &&

    data.challengeId.length > 0 &&

    data.verificationStatus ===
      'DEMO_VERIFIED' &&

    data.isRealAadhaarVerified === false &&

    identity &&

    identity.isMockData === true &&

    identity.isRealAadhaarVerified === false &&

    typeof identity.profileId === 'string' &&

    typeof identity.fullName === 'string' &&

    identity.fullName.trim().length > 0 &&

    typeof identity.maskedAadhaar === 'string' &&

    /^XXXX XXXX \d{4}$/.test(
      identity.maskedAadhaar
    )
  );
}

// Retire ONLY the exact never-used preloaded demo account. Do not migrate
// identity or business records. Archive the original row before removing it.
// Any actual account, additional fields or referenced seed remains blocked.
async function archiveLegacyAccounts(rows) {

  for (const row of rows) {

    if (
      !row.id ||
      isMockAdmin(row) ||
      row.id.startsWith('CUS_')
    ) {
      throw new Error('Invalid legacy account.');
    }

    const archiveKey =
      'truckhive_legacy_account_archive_' +
      encodeURIComponent(row.id);

    const previous =
      await AsyncStorage.getItem(archiveKey);

    const history = previous
      ? JSON.parse(previous)
      : [];

    if (!Array.isArray(history)) {
      throw new Error('Invalid legacy archive.');
    }

    const alreadyArchived = history.some(
      item =>
        JSON.stringify(item.row) ===
        JSON.stringify(row)
    );

    if (!alreadyArchived) {

      history.push({
        row,
        archivedAt: new Date().toISOString(),
        reason: 'BACKEND_ACCOUNT_TRANSITION'
      });

      await AsyncStorage.setItem(
        archiveKey,
        JSON.stringify(history)
      );
    }
  }
}

// Synchronize a basic authenticated customer account.

async function syncAccount(customer) {

  if (!validCustomer(customer)) {

    return fail(
      'INVALID_CUSTOMER',
      'Invalid backend customer account.'
    );
  }

  if (!sessionMatches(customer.id)) {

    return fail(
      'NO_SESSION',
      'Your authentication session has changed.'
    );
  }

  await mockStorage.ready();

  await reconcileIdentityJournal();

  if (!sessionMatches(customer.id)) {

    return fail(
      'NO_SESSION',
      'Your authentication session has changed.'
    );
  }

  let rows = users();

  const existing = rows.find(
    user => user.id === customer.id
  );

  const conflicts = rows.filter(

    user =>

      user.id !== customer.id &&

      normalizeMobile(user.mobileNumber) ===
        customer.mobileNumber
  );

  // Never overwrite the reserved reviewer.

  if (
    isMockAdmin(existing) ||
    conflicts.some(isMockAdmin)
  ) {

    return fail(
      'ACCESS_DENIED',
      'Reserved reviewer account cannot be modified.'
    );
  }

  // Preserve all real legacy accounts and linked records. Only the exact
  // unused demo seed can be archived after checking application storage.
  // Backend authentication is authoritative.
  // Retire conflicting legacy local accounts
  // without transferring their identities.

  if (conflicts.length > 0) {

    if (conflicts.some(row =>
      isMockAdmin(row) ||
      row.id.startsWith('CUS_')
    )) {

      return fail(
        'INVALID_CUSTOMER',
        'Customer account consistency check failed.'
      );
    }

    try {

      await archiveLegacyAccounts(conflicts);

    } catch {

      return fail(
        'STORAGE_FAILURE',
        'Unable to synchronize customer storage. Please try again.'
      );
    }

    if (!sessionMatches(customer.id)) {

      return fail(
        'NO_SESSION',
        'Your authentication session has changed.'
      );
    }

    const latest = users();

    if (JSON.stringify(latest) !== JSON.stringify(rows)) {

      return fail(
        'SERVICE_FAILURE',
        'Customer storage changed. Please try again.'
      );
    }

    const retiredIds = new Set(
      conflicts.map(row => row.id)
    );

    rows = latest.filter(
      row => !retiredIds.has(row.id)
    );
  }

  const now = new Date().toISOString();

  // Retain existing locally reviewed manual workflows,
  // without treating them as backend Aadhaar verification.

  const manualStatus =

    existing?.verificationMethod !== METHOD &&

    [
      'PENDING_REVIEW',
      'ACTION_REQUIRED',
      'REJECTED',
      'VERIFIED'
    ].includes(
      existing?.profileVerificationStatus
    )

      ? existing.profileVerificationStatus

      : 'NOT_VERIFIED';

  const preserveAutomaticIdentity =

    customer.profileVerificationStatus ===
      'DEMO_VERIFIED' &&

    existing?.verificationMethod === METHOD &&

    existing?.profileVerificationStatus ===
      'VERIFIED';

  const updated = {

    ...(existing || {

      fullName: null,

      email: null,

      profileImage: null,

      createdAt: now
    }),

    id: customer.id,

    mobileNumber: customer.mobileNumber,

    mobileVerified: true,

    accountStatus: customer.accountStatus,

    role: 'CUSTOMER',

    roles: [],

    accountSource: 'SPRING_BOOT',

    backendVerificationStatus:
      customer.profileVerificationStatus,

    profileVerificationStatus:

      preserveAutomaticIdentity

        ? 'VERIFIED'

        : manualStatus,

    demoMode: customer.demoMode,

    lastLoginAt: now,

    lastBackendSyncAt: now
  };

  // An old local automatic verification must not
  // override an unverified backend account.

  if (

    customer.profileVerificationStatus ===
      'NOT_VERIFIED' &&

    updated.verificationMethod === METHOD

  ) {

    updated.profileVerificationStatus =
      'NOT_VERIFIED';

    updated.verificationStatus =
      'NOT_VERIFIED';

    updated.verificationId = null;

    updated.maskedAadhaar = null;

    updated.verificationMethod = null;

    updated.identitySource = null;

    updated.approvalType = null;

    updated.verifiedAt = null;

    updated.isRealAadhaarVerified = false;

    updated.fullName = null;

    updated.dateOfBirth = null;

    updated.gender = null;

    updated.address = null;

    updated.profileImage = null;
  }

  const nextUsers = existing

    ? rows.map(user =>

        user.id === customer.id

          ? updated

          : user
      )

    : [...rows, updated];

  await mockStorage.persist(
    K.users,
    nextUsers
  );

  return ok(
    'Customer account synchronized.',
    {
      user: updated,

      isNewUser: !existing
    }
  );
}

// Synchronize backend-confirmed Aadhaar identity.
//
// Backend confirmation is authoritative.
// The local journal mirrors the confirmed result.

export async function syncConfirmedIdentity(

  customerId,

  data

) {

  if (!sessionMatches(customerId)) {

    return fail(
      'NO_SESSION',
      'Your authentication session has changed.'
    );
  }

  if (!validIdentity(data)) {

    return fail(
      'INVALID_IDENTITY',
      'Expected a backend-confirmed demo identity.'
    );
  }

  await mockStorage.ready();

  await reconcileIdentityJournal();

  if (!sessionMatches(customerId)) {

    return fail(
      'NO_SESSION',
      'Your authentication session has changed.'
    );
  }

  const identity = data.identity;

  const challengeId = data.challengeId;

  const verificationId =
    'KYC_AUTO_' + challengeId;

  const currentUsers = users();

  const account = currentUsers.find(
    user => user.id === customerId
  );

  if (
    !account ||
    isMockAdmin(account) ||
    account.accountStatus !== 'ACTIVE'
  ) {

    return fail(
      'INVALID_CUSTOMER',
      'Authenticated customer account not found.'
    );
  }

  const currentRecords = records();

  const previousRecord = currentRecords.find(
    record =>
      record.verificationId === verificationId
  );

  if (

    previousRecord &&

    previousRecord.userId !== customerId

  ) {

    return fail(
      'IDENTITY_CONFLICT',
      'Verification record ownership mismatch.'
    );
  }

  const syncedAt =
    new Date().toISOString();

  const verifiedAt =

    previousRecord?.verifiedAt ||

    account.verifiedAt ||

    null;

  const record = {

    ...(previousRecord || {}),

    verificationId,

    userId: customerId,

    fullName: identity.fullName,

    mobileNumber: account.mobileNumber,

    method: METHOD,

    status: 'VERIFIED',

    approvalType: 'AUTOMATIC',

    identitySource: 'MOCK_AADHAAR',

    maskedAadhaar:
      identity.maskedAadhaar,

    authenticationReference:
      'DEMO_AUTH_' + challengeId,

    backendProfileId:
      identity.profileId,

    consentAccepted: true,

    verifiedAt,

    syncedAt,

    adminVisible: true,

    demoMode: true,

    isMockData: true,

    verificationStatus:
      'DEMO_VERIFIED',

    isRealAadhaarVerified: false
  };

  // Preserve the registered login mobile.
  // Aadhaar-linked masked mobile is separate.

  const updatedUser = {

    ...account,

    fullName: identity.fullName,

    firstName: identity.firstName || '',

    middleName: identity.middleName || '',

    lastName: identity.lastName || '',

    dateOfBirth:
      identity.dateOfBirth || null,

    gender:
      identity.gender || null,

    nationality:
      identity.nationality || null,

    preferredLanguage:
      identity.preferredLanguage || null,

    profileImage:
      identity.photo || null,

    address: {

      ...(identity.address || {}),

      pinCode:

        identity.address?.pinCode ||

        identity.address?.pincode ||

        ''
    },

    maskedAadhaar:
      identity.maskedAadhaar,

    maskedAadhaarMobile:

      identity.maskedMobileNumber ||

      null,

    backendProfileId:
      identity.profileId,

    backendVerificationStatus:
      'DEMO_VERIFIED',

    profileVerificationStatus:
      'VERIFIED',

    verificationStatus:
      'DEMO_VERIFIED',

    verificationMethod:
      METHOD,

    approvalType:
      'AUTOMATIC',

    identitySource:
      'MOCK_AADHAAR',

    verificationId,

    verifiedAt,

    lastBackendSyncAt: syncedAt,

    demoMode: account.demoMode,

    isMockData: true,

    isRealAadhaarVerified: false
  };

  const nextRecords = previousRecord

    ? currentRecords.map(record =>

        record.verificationId ===
          verificationId

          ? {
              ...record,

              ...recordForSync()
            }

          : record
      )

    : [...currentRecords, record];

  function recordForSync() {
    return record;
  }

  const nextUsers = currentUsers.map(
    user =>

      user.id === customerId

        ? updatedUser

        : user
  );

  if (!sessionMatches(customerId)) {

    return fail(
      'NO_SESSION',
      'Your authentication session has changed.'
    );
  }

  // Use the existing identity journal to keep
  // customer and verification records consistent.

  await commitIdentity(

    nextRecords,

    nextUsers,

    verificationId,

    customerId
  );

  if (!sessionMatches(customerId)) {

    return fail(
      'NO_SESSION',
      'Your authentication session has changed.'
    );
  }

  return ok(

    'Backend identity synchronized.',

    {

      user: getCachedCustomer(customerId),

      record: records().find(

        item =>
          item.verificationId === verificationId &&

          item.userId === customerId
      )
    }
  );
}

// Serialize account synchronization operations.

let syncQueue = Promise.resolve();

export function synchronizeCustomer(
  backendCustomer
) {

  const operation = syncQueue.then(

    async () => {

      if (!validCustomer(backendCustomer)) {

        return fail(
          'INVALID_CUSTOMER',
          'Invalid backend customer account.'
        );
      }

      if (!sessionMatches(backendCustomer.id)) {

        return fail(
          'NO_SESSION',
          'No matching authenticated customer.'
        );
      }

      // For a verified backend account, retrieve
      // the authoritative identity before local updates.

      let confirmedProfile = null;

      if (

        backendCustomer.profileVerificationStatus ===
          'DEMO_VERIFIED'

      ) {

        const response =
          await customerApi.profile();

        if (!response.success) {
          return response;
        }

        if (!validIdentity(response.data)) {

          return fail(
            'INVALID_IDENTITY',
            'Backend verification profile is invalid.'
          );
        }

        confirmedProfile = response.data;
      }

      const account =
        await syncAccount(backendCustomer);

      if (!account.success) {
        return account;
      }

      if (!confirmedProfile) {

        return account;
      }

      const confirmed =
        await syncConfirmedIdentity(

          backendCustomer.id,

          confirmedProfile
        );

      if (!confirmed.success) {

        return confirmed;
      }

      return ok(

        'Customer and identity synchronized.',

        {

          ...confirmed.data,

          isNewUser:
            account.data.isNewUser
        }
      );
    }
  );

  syncQueue = operation.catch(() => {});

  return operation;
}

// Retrieve the latest account and synchronize
// its verification profile from Spring Boot.

export async function restoreCustomerProfile() {

  const response =
    await customerApi.restoreSession();

  if (!response.success) {

    return response;
  }

  return synchronizeCustomer(
    response.data
  );
}

