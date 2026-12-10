
import {
  attachVerificationEvent,
  notifyVerificationEvent
} from './notifications.mock.js';

import { commitIdentity } from './identityCommit.mock.js';
import { mockConfig as C } from '../config/mockConfig.js';
import { mockStorage } from '../storage/mockStorage.js';
import { mockDelay } from '../utils/mockDelay.js';
import { ok, fail } from '../utils/mockResponse.js';
import { aadhaarMessages as M } from '../data/aadhaar.mock.js';
import { seedVerificationRecords } from '../data/verificationRecords.mock.js';

import {
  loadUsers,
  saveUsers,
  getSessionUser,
  isMockAdmin
} from './session.mock.js';

// Development-only synthetic Aadhaar verification.
// This is not genuine UIDAI authentication.

const A = C.aadhaar;
const KS = C.keys.consents;
const KR = C.keys.verificationRecords;

const METHOD = 'AUTOMATIC_AADHAAR';

const records = () =>
  mockStorage.get(KR) || seedVerificationRecords;

const setUserStatus = (user, status) => {
  const users = loadUsers();

  const index = users.findIndex(
    u => u.id === user.id
  );

  if (index >= 0) {
    users[index] = {
      ...users[index],
      profileVerificationStatus: status
    };

    saveUsers(users);
  }
};

// Retained temporarily for compatibility with existing exports.
// No credentials are stored or submitted by the frontend.
export function setAadhaarTesterToken() {}

const baseUrl = () =>
  String(
    import.meta.env?.VITE_AADHAAR_API_BASE_URL || ''
  ).replace(/\/$/, '');

// Automatic authorization through the local Vite proxy.

async function remote(path, body) {

  const url = baseUrl();

  if (!import.meta.env.DEV || url !== '/aadhaar-local') {
    return fail(
      'SERVICE_FAILURE',
      'Automatic demo verification requires the local development proxy.'
    );
  }

  try {

    const response = await fetch(
      url + '/' + path,
      {
        method: body === undefined ? 'GET' : 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        ...(body === undefined
          ? {}
          : {
              body: JSON.stringify(body)
            })
      }
    );

    const result = await response.json();

    if (
      result &&
      typeof result.success === 'boolean'
    ) {
      return result;
    }

    return fail(
      'SERVICE_FAILURE',
      'Invalid backend response.'
    );

  } catch {

    return fail(
      'SERVICE_FAILURE',
      'Cannot reach the Aadhaar backend.'
    );

  }
}

// Preserve existing customer eligibility and account checks.

const guarded = fn => async (...args) => {

  await mockStorage.ready();

  const user = getSessionUser();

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

  if (user.profileVerificationStatus === 'PENDING_REVIEW') {
    return fail(
      'PENDING_REVIEW',
      'Pending review.'
    );
  }

  // Ensure the local demo account matches the configured backend tester.
  // Never allow different customer accounts to share verification records.

  const health = await remote('health');

  if (!health.success) {
    return health;
  }

  if (
    health.data?.mode !== 'MOCK' ||
    health.data?.testerId !== user.id
  ) {
    return fail(
      'ACCESS_DENIED',
      'This customer account is not configured for local demo verification.'
    );
  }

  const result = await fn(user, ...args);

  await mockStorage.ready();

  return result;
};

export const aadhaarMock = {

  // 1. Save mandatory consent

  saveConsent: guarded(async user => {

    if (user.profileVerificationStatus === 'VERIFIED') {
      return fail(
        'ALREADY_VERIFIED',
        M.already
      );
    }

    const result = await remote(
      'consent',
      {
        accepted: true
      }
    );

    if (result.success) {

      const all = mockStorage.get(KS, {}) || {};

      mockStorage.set(KS, {
        ...all,

        [user.id]: {
          userId: user.id,
          method: METHOD,
          consentStatus: 'ACCEPTED',
          consentVersion: A.consentVersion,
          consentTimestamp: new Date().toISOString()
        }
      });

    }

    return result;
  }),

  // 2. Send OTP through Spring Boot

  sendOtp: guarded(async (user, aadhaarNumber) => {

    if (user.profileVerificationStatus === 'VERIFIED') {
      return fail(
        'ALREADY_VERIFIED',
        M.already
      );
    }

    const result = await remote(
      'send-otp',
      {
        aadhaarNumber
      }
    );

    if (result.success) {
      setUserStatus(user, 'IN_PROGRESS');
    }

    return result;
  }),

  // 3. Resend OTP

  resendOtp: guarded(async (user, challengeId) => {

    return remote(
      'resend-otp',
      {
        challengeId
      }
    );

  }),

  // 4. Verify OTP

  verifyOtp: guarded(async (
    user,
    challengeId,
    otp
  ) => {

    return remote(
      'verify-otp',
      {
        challengeId,
        otp
      }
    );

  }),

  // 5. Retrieve active challenge

  getActiveChallenge: guarded(async () => {

    const result = await remote('status');

    if (!result.success) {
      return result;
    }

    const allowed = [
      'ACTIVE',
      'OTP_VERIFIED'
    ];

    if (allowed.includes(result.data.status)) {
      return result;
    }

    return fail(
      'CHALLENGE_NOT_FOUND',
      'No active challenge.'
    );

  }),

  // 6. Automatically fetch identity details

  getIdentityDetails: guarded(async (
    user,
    challengeId
  ) => {

    return remote(
      'fetch-details',
      {
        challengeId
      }
    );

  }),

  // 7. Confirm identity and update customer profile

  confirm: guarded(async (
    user,
    challengeId
  ) => {

    const consent =
      (mockStorage.get(KS, {}) || {})[user.id];

    if (!consent) {
      return fail(
        'CONSENT_REQUIRED',
        M.consentRequired
      );
    }

    const response = await remote(
      'confirm',
      {
        challengeId
      }
    );

    if (!response.success) {
      return response;
    }

    const id = response.data?.identity;

    if (
      !id ||
      id.isMockData !== true ||
      id.isRealAadhaarVerified !== false ||
      response.data.verificationStatus !== 'DEMO_VERIFIED'
    ) {

      return fail(
        'SERVICE_FAILURE',
        'Expected a demo-only profile.'
      );

    }

    // Ensure the original customer session is still active.

    const currentUser = getSessionUser();

    if (!currentUser || currentUser.id !== user.id) {
      return fail(
        'NO_SESSION',
        'Your session has changed. Please log in again.'
      );
    }

    const list = [...records()];

    const prior = list.find(
      r =>
        r.verificationId === 'KYC_AUTO_' + challengeId &&
        r.userId === user.id
    );

    if (prior) {

      return ok(
        'Demo verification complete',
        {
          user: getSessionUser(),
          record: prior
        }
      );

    }

    const verifiedAt = new Date().toISOString();

    const record = {

      verificationId: 'KYC_AUTO_' + challengeId,
      userId: user.id,
      fullName: id.fullName,
      mobileNumber: user.mobileNumber,

      method: METHOD,
      status: 'VERIFIED',
      approvalType: 'AUTOMATIC',

      identitySource: 'MOCK_AADHAAR',
      maskedAadhaar: id.maskedAadhaar,

      authenticationReference:
        'DEMO_AUTH_' + challengeId,

      consentAccepted: true,
      consentVersion: consent.consentVersion,
      consentAt: consent.consentTimestamp,

      verifiedAt,
      adminVisible: true,
      demoMode: true,

      verificationStatus: 'DEMO_VERIFIED',
      isRealAadhaarVerified: false

    };

    const users = loadUsers();

    const index = users.findIndex(
      u => u.id === user.id
    );

    if (index < 0) {
      return fail(
        'NO_SESSION',
        'Customer account not found.'
      );
    }

    // Update existing customer.
    // Registered login mobile number remains unchanged.

    const updated = {

      ...users[index],

      fullName: id.fullName,
      dateOfBirth: id.dateOfBirth,
      gender: id.gender,
      profileImage: id.photo,

      address: {
        ...id.address,
        pinCode:
          id.address?.pinCode ||
          id.address?.pincode ||
          ''
      },

      maskedAadhaar: id.maskedAadhaar,

      profileVerificationStatus: 'VERIFIED',
      verificationStatus: 'DEMO_VERIFIED',
      isRealAadhaarVerified: false,

      verificationMethod: METHOD,
      approvalType: 'AUTOMATIC',
      identitySource: 'MOCK_AADHAAR',

      verifiedAt,
      verificationId: record.verificationId

    };

    users[index] = updated;

    attachVerificationEvent(
      'IDENTITY_APPROVED',
      record,
      verifiedAt
    );

    await commitIdentity(
      [...list, record],
      users,
      record.verificationId,
      user.id
    );

    await notifyVerificationEvent(
      'IDENTITY_APPROVED',
      record
    );

    return ok(
      'Demo verification complete',
      {
        user: updated,
        record
      }
    );

  }),

  // 8. Cancel verification

  cancel: guarded(async (
    user,
    challengeId
  ) => {

    let id = challengeId;

    if (!id) {

      const status = await remote('status');

      if (status.success) {
        id = status.data.challengeId;
      }

    }

    if (id) {

      const result = await remote(
        'cancel',
        {
          challengeId: id
        }
      );

      if (!result.success) {
        return result;
      }

    }

    if (
      ['IN_PROGRESS', 'FAILED'].includes(
        user.profileVerificationStatus
      )
    ) {

      setUserStatus(
        user,
        'NOT_VERIFIED'
      );

    }

    return ok('Cancelled');

  }),

  // 9. Retrieve customer verification history

  getRecords: async () => {

    await mockStorage.ready();
    await mockDelay();

    const user = getSessionUser();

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
          r => r.userId === user.id
        )
      }
    );

  },

  // Synthetic testing details

  getDemoNumber: () => '2345 6789 0125',

  getDemoHint: () => '123456'

};
