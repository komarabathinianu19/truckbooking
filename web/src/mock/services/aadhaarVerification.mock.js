
import {
  attachVerificationEvent,
  notifyVerificationEvent
} from './notifications.mock.js';

import {
  commitIdentity
} from './identityCommit.mock.js';

import {
  mockConfig as C
} from '../config/mockConfig.js';

import {
  mockStorage
} from '../storage/mockStorage.js';

import {
  mockDelay
} from '../utils/mockDelay.js';

import {
  ok,
  fail
} from '../utils/mockResponse.js';

import {
  aadhaarMessages as M
} from '../data/aadhaar.mock.js';

import {
  seedVerificationRecords
} from '../data/verificationRecords.mock.js';

import {
  loadUsers,
  saveUsers,
  getSessionUser,
  isMockAdmin
} from './session.mock.js';

import {
  customerApi,
  getCustomerSession
} from './customerApi.js';

import {
  syncConfirmedIdentity
} from './customerProfileSync.js';

// Development-only synthetic Aadhaar verification.
// This is not genuine UIDAI authentication.

const A = C.aadhaar;

const KS = C.keys.consents;

const KR = C.keys.verificationRecords;

const METHOD = 'AUTOMATIC_AADHAAR';

// Retrieve existing verification records.

const records = () =>

  mockStorage.get(KR) ||

  seedVerificationRecords;

// Preserve old export compatibility.
// Shared tester tokens are no longer used.

export function setAadhaarTesterToken() {}

// Check whether the current frontend and
// backend sessions belong to the same customer.

function sessionMatches(userId) {

  const currentUser =
    getSessionUser();

  const backendSession =
    getCustomerSession();

  return Boolean(

    currentUser &&

    currentUser.id === userId &&

    backendSession &&

    backendSession.customerId === userId
  );
}

// Update local progress status without
// overwriting a confirmed verified identity.

function setUserStatus(user, status) {

  if (!sessionMatches(user.id)) {

    return false;
  }

  const users = loadUsers();

  const index = users.findIndex(

    item => item.id === user.id
  );

  if (index < 0) {

    return false;
  }

  if (

    users[index].profileVerificationStatus ===
      'VERIFIED'

  ) {

    return false;
  }

  users[index] = {

    ...users[index],

    profileVerificationStatus: status
  };

  saveUsers(users);

  return true;
}

// Send requests using the authenticated
// customer's individual access token.

async function remote(
  userId,
  path,
  body
) {

  if (!sessionMatches(userId)) {

    return fail(

      'NO_SESSION',

      'Your session has changed. Please log in again.'
    );
  }

  const result =
    await customerApi.aadhaar(
      path,
      body
    );

  if (!sessionMatches(userId)) {

    return fail(

      'NO_SESSION',

      'Your session is no longer active.'
    );
  }

  return result;
}

// Preserve the existing eligibility checks
// and require a matching backend customer.

const guarded = fn => async (...args) => {

  await mockStorage.ready();

  const user =
    getSessionUser();

  if (!user) {

    return fail(

      'NO_SESSION',

      'No active session.'
    );
  }

  if (isMockAdmin(user)) {

    return fail(

      'ACCESS_DENIED',

      'Reviewer accounts cannot submit identity applications.'
    );
  }

  if (

    user.accountSource !== 'SPRING_BOOT' ||

    user.role !== 'CUSTOMER' ||

    !user.id?.startsWith('CUS_') ||

    !sessionMatches(user.id)

  ) {

    return fail(

      'ACCESS_DENIED',

      'Backend customer authentication is required.'
    );
  }

  if (

    user.profileVerificationStatus ===
      'PENDING_REVIEW'

  ) {

    return fail(

      'PENDING_REVIEW',

      'Your manual verification is pending review.'
    );
  }

  // Confirm that the API is running in
  // synthetic multi-customer mode.

  const health = await remote(

    user.id,

    'health'
  );

  if (!health.success) {

    return health;
  }

  if (

    health.data?.mode !== 'MOCK' ||

    health.data?.customerId !== user.id ||

    health.data?.authenticated !== true ||

    health.data?.multiCustomerEnabled !== true ||

    health.data?.isMockData !== true ||

    health.data?.isRealAadhaarVerified !== false

  ) {

    return fail(

      'ACCESS_DENIED',

      'Customer identity service could not be validated.'
    );
  }

  const result =
    await fn(user, ...args);

  await mockStorage.ready();

  return result;
};

// Persist the existing identity-approved
// notification through the identity journal.

async function publishApproval(
  userId,
  verificationId
) {

  if (!sessionMatches(userId)) {

    return fail(

      'NO_SESSION',

      'Your session has changed.'
    );
  }

  const currentRecords = records();

  const existingRecord =
    currentRecords.find(

      item =>

        item.verificationId === verificationId &&

        item.userId === userId
    );

  const currentUsers =
    loadUsers();

  const account =
    currentUsers.find(

      user => user.id === userId
    );

  if (

    !existingRecord ||

    !account ||

    account.verificationId !== verificationId ||

    existingRecord.status !== 'VERIFIED' ||

    account.profileVerificationStatus !== 'VERIFIED'

  ) {

    return fail(

      'INVALID_IDENTITY',

      'Confirmed identity record is unavailable.'
    );
  }

  // Do not create duplicate approval events.

  const existingEvent =
    existingRecord.notificationEvents?.some(

      event =>

        event.type === 'IDENTITY_APPROVED'
    );

  if (existingEvent) {

    await notifyVerificationEvent(

      'IDENTITY_APPROVED',

      existingRecord
    );

    return ok(

      'Demo verification complete',

      {

        user: getSessionUser(),

        record: existingRecord
      }
    );
  }

  const eventTime =
    new Date().toISOString();

  const consent =

    (mockStorage.get(KS, {}) || {})[userId];

  const record = {

    ...existingRecord,

    notificationEvents: [

      ...(existingRecord.notificationEvents || [])
    ],

    consentAccepted: true,

    consentVersion:

      consent?.consentVersion ||

      existingRecord.consentVersion ||

      A.consentVersion,

    consentAt:

      consent?.consentTimestamp ||

      existingRecord.consentAt ||

      null
  };

  attachVerificationEvent(

    'IDENTITY_APPROVED',

    record,

    eventTime
  );

  const updatedRecords =
    currentRecords.map(

      item =>

        item.verificationId === verificationId

          ? record

          : item
    );

  await commitIdentity(

    updatedRecords,

    currentUsers,

    verificationId,

    userId
  );

  await notifyVerificationEvent(

    'IDENTITY_APPROVED',

    record
  );

  if (!sessionMatches(userId)) {

    return fail(

      'NO_SESSION',

      'Your session has changed.'
    );
  }

  return ok(

    'Demo verification complete',

    {

      user: getSessionUser(),

      record: records().find(

        item =>

          item.verificationId === verificationId &&

          item.userId === userId
      )
    }
  );
}

// Existing Aadhaar service interface.
// All current screen imports remain compatible.

export const aadhaarMock = {

  // 1. Save mandatory customer consent.

  saveConsent: guarded(async user => {

    if (

      user.profileVerificationStatus ===
        'VERIFIED'

    ) {

      return fail(

        'ALREADY_VERIFIED',

        M.already
      );
    }

    const result = await remote(

      user.id,

      'consent',

      {
        accepted: true
      }
    );

    if (result.success) {

      const all =
        mockStorage.get(KS, {}) || {};

      mockStorage.set(KS, {

        ...all,

        [user.id]: {

          userId: user.id,

          method: METHOD,

          consentStatus: 'ACCEPTED',

          consentVersion:
            A.consentVersion,

          consentTimestamp:
            new Date().toISOString()
        }
      });
    }

    return result;
  }),

  // 2. Validate synthetic Aadhaar number.

  validate: guarded(async (
    user,
    aadhaarNumber
  ) => {

    if (

      user.profileVerificationStatus ===
        'VERIFIED'

    ) {

      return fail(

        'ALREADY_VERIFIED',

        M.already
      );
    }

    return remote(

      user.id,

      'validate',

      {
        aadhaarNumber
      }
    );
  }),

  // 3. Send Aadhaar OTP.
  //
  // Backend checks:
  // - Synthetic Aadhaar fixture validity
  // - Customer consent
  // - Duplicate Aadhaar linking
  // - Existing customer verification
  // - OTP request limits

  sendOtp: guarded(async (
    user,
    aadhaarNumber
  ) => {

    if (

      user.profileVerificationStatus ===
        'VERIFIED'

    ) {

      return fail(

        'ALREADY_VERIFIED',

        M.already
      );
    }

    const result = await remote(

      user.id,

      'send-otp',

      {
        aadhaarNumber
      }
    );

    if (result.success) {

      setUserStatus(

        user,

        'IN_PROGRESS'
      );
    }

    return result;
  }),

  // 4. Resend Aadhaar OTP.

  resendOtp: guarded(async (
    user,
    challengeId
  ) => {

    return remote(

      user.id,

      'resend-otp',

      {
        challengeId
      }
    );
  }),

  // 5. Verify Aadhaar OTP.

  verifyOtp: guarded(async (
    user,
    challengeId,
    otp
  ) => {

    return remote(

      user.id,

      'verify-otp',

      {

        challengeId,

        otp: String(otp || '').trim()
      }
    );
  }),

  // 6. Retrieve the current active
  // Aadhaar verification challenge.

  getActiveChallenge: guarded(async user => {

    const result = await remote(

      user.id,

      'status'
    );

    if (!result.success) {

      return result;
    }

    const allowed = [

      'ACTIVE',

      'OTP_VERIFIED'
    ];

    if (

      result.data &&

      allowed.includes(result.data.status)

    ) {

      return result;
    }

    return fail(

      'CHALLENGE_NOT_FOUND',

      'No active challenge.'
    );
  }),

  // 7. Automatically fetch identity details
  // after successful OTP verification.

  getIdentityDetails: guarded(async (
    user,
    challengeId
  ) => {

    const result = await remote(

      user.id,

      'fetch-details',

      {
        challengeId
      }
    );

    if (!result.success) {

      return result;
    }

    const identity =
      result.data?.identity;

    // The mock provider must never be
    // represented as genuine UIDAI verification.

    if (

      !identity ||

      identity.isMockData !== true ||

      identity.isRealAadhaarVerified !== false

    ) {

      return fail(

        'INVALID_IDENTITY',

        'Expected a synthetic demo identity.'
      );
    }

    return result;
  }),

  // 8. Confirm identity.
  //
  // Spring Boot and MySQL enforce one
  // Aadhaar identity per customer and prevent
  // the same identity linking to other customers.

  confirm: guarded(async (
    user,
    challengeId
  ) => {

    if (

      typeof challengeId !== 'string' ||

      !challengeId.trim()

    ) {

      return fail(

        'INVALID_REQUEST',

        'Verification challenge is required.'
      );
    }

    // The backend is the authoritative
    // source for consent and challenge ownership.

    const response = await remote(

      user.id,

      'confirm',

      {
        challengeId
      }
    );

    if (!response.success) {

      return response;
    }

    const confirmed =
      response.data;

    if (

      !confirmed ||

      confirmed.challengeId !== challengeId ||

      confirmed.verificationStatus !==
        'DEMO_VERIFIED' ||

      confirmed.isRealAadhaarVerified !== false ||

      confirmed.identity?.isMockData !== true ||

      confirmed.identity?.isRealAadhaarVerified !== false

    ) {

      return fail(

        'INVALID_IDENTITY',

        'Invalid backend confirmation response.'
      );
    }

    if (!sessionMatches(user.id)) {

      return fail(

        'NO_SESSION',

        'Your session has changed.'
      );
    }

    // Synchronize verified customer profile.
    // This uses the existing identity journal
    // rather than directly granting verification.

    const synchronized =
      await syncConfirmedIdentity(

        user.id,

        confirmed
      );

    if (!synchronized.success) {

      return synchronized;
    }

    const verificationId =
      synchronized.data?.record?.verificationId;

    if (!verificationId) {

      return fail(

        'INVALID_IDENTITY',

        'Local identity synchronization failed.'
      );
    }

    // Preserve the existing
    // identity-approved notification workflow.

    return publishApproval(

      user.id,

      verificationId
    );
  }),

  // 9. Cancel an unfinished verification.

  cancel: guarded(async (
    user,
    challengeId
  ) => {

    let id = challengeId;

    if (!id) {

      const status = await remote(

        user.id,

        'status'
      );

      if (!status.success) {

        return status;
      }

      if (

        ['ACTIVE', 'OTP_VERIFIED'].includes(
          status.data?.status
        )

      ) {

        id = status.data?.challengeId;
      }
    }

    if (id) {

      const result = await remote(

        user.id,

        'cancel',

        {
          challengeId: id
        }
      );

      if (!result.success) {

        return result;
      }
    }

    const current =
      getSessionUser();

    if (

      current?.id === user.id &&

      ['IN_PROGRESS', 'FAILED'].includes(
        current.profileVerificationStatus
      )

    ) {

      setUserStatus(

        current,

        'NOT_VERIFIED'
      );
    }

    return ok('Cancelled');
  }),

  // 10. Retrieve existing customer
  // verification history.

  getRecords: async () => {

    await mockStorage.ready();

    await mockDelay();

    const user =
      getSessionUser();

    if (!user) {

      return fail(

        'NO_SESSION',

        'No active session.'
      );
    }

    return ok(

      'Verification records',

      {

        records: records().filter(

          item =>
            item.userId === user.id
        )
      }
    );
  },

  // 11. Retrieve confirmed backend identity.

  getVerifiedProfile: guarded(async user => {

    const result = await remote(

      user.id,

      'profile'
    );

    if (!result.success) {

      return result;
    }

    return syncConfirmedIdentity(

      user.id,

      result.data
    );
  }),

  // Development-only synthetic testing details.

  getDemoNumber: () =>

    '2345 6789 0125',

  getDemoHint: () =>

    '123456'
};
