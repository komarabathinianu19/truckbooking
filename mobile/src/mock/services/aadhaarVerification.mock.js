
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

// Synthetic Aadhaar verification for development only.
// This is not real UIDAI authentication.

const A = C.aadhaar;
const KS = C.keys.consents;
const KR = C.keys.verificationRecords;

const METHOD = 'AUTOMATIC_AADHAAR';

const EXPECTED_API_URL =
  'http://192.168.1.13:5173/aadhaar-local';

const API_TIMEOUT = 20000;

const records = () =>
  mockStorage.get(KR) || seedVerificationRecords;

// Update existing customer verification status.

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

// Compatibility with existing service exports.
// No manual tester token is required.

export function setAadhaarTesterToken() {}

// Read API URL from Expo environment.

const baseUrl = () =>
  String(
    process.env.EXPO_PUBLIC_AADHAAR_API_BASE_URL || ''
  ).trim().replace(/\/$/, '');

// Development-only diagnostic logging.

const debug = (...args) => {
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    console.log('[AADHAAR]', ...args);
  }
};

const debugError = (...args) => {
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    console.warn('[AADHAAR]', ...args);
  }
};

// Connect to the existing local development proxy.

async function remote(path, body) {
  const url = baseUrl();

  const development =
    typeof __DEV__ !== 'undefined' && __DEV__;

  debug('Development mode:', development);
  debug('Base URL:', url);
  debug('Endpoint:', path);

  if (!development) {
    debugError('Development mode is disabled.');

    return fail(
      'SERVICE_FAILURE',
      'Demo Aadhaar verification requires development mode.'
    );
  }

  if (url !== EXPECTED_API_URL) {
    debugError('Invalid API URL configuration.');

    return fail(
      'SERVICE_FAILURE',
      'Configure the local Aadhaar development proxy.'
    );
  }

  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, API_TIMEOUT);

  try {

    debug(
      'Request method:',
      body === undefined ? 'GET' : 'POST'
    );

    const response = await fetch(
      url + '/' + path,
      {
        method: body === undefined
          ? 'GET'
          : 'POST',

        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },

        signal: controller.signal,

        ...(body === undefined
          ? {}
          : {
              body: JSON.stringify(body)
            })
      }
    );

    debug('HTTP status:', response.status);

    const rawResponse = await response.text();

    let result;

    try {
      result = JSON.parse(rawResponse);
    } catch {
      debugError(
        'Backend returned a non-JSON response.'
      );

      return fail(
        'SERVICE_FAILURE',
        'Invalid backend response.'
      );
    }

    debug('API response:', {
      success: result?.success,
      code: result?.code
    });

    if (
      !result ||
      typeof result.success !== 'boolean'
    ) {
      debugError('Unexpected response format.');

      return fail(
        'SERVICE_FAILURE',
        'Invalid backend response.'
      );
    }

    if (!response.ok && result.success) {
      return fail(
        'SERVICE_FAILURE',
        'Unexpected backend HTTP status.'
      );
    }

    return result;

  } catch (error) {

    debugError(
      'Request failed:',
      error?.name,
      error?.message
    );

    if (error?.name === 'AbortError') {
      return fail(
        'SERVICE_FAILURE',
        'Aadhaar API request timed out.'
      );
    }

    return fail(
      'SERVICE_FAILURE',
      'Cannot reach the Aadhaar backend.'
    );

  } finally {
    clearTimeout(timeout);
  }
}

// Verify the local demo customer session.

const guarded = fn => async (...args) => {

  try {

    await mockStorage.ready();

    const user = getSessionUser();

    debug('Active session:', Boolean(user));

    if (!user) {
      return fail(
        'NO_SESSION',
        'No active session.'
      );
    }

    debug('Customer ID:', user.id);

    if (isMockAdmin(user)) {
      return fail(
        'ACCESS_DENIED',
        'Reviewer accounts cannot submit identity applications.'
      );
    }

    if (
      user.profileVerificationStatus === 'PENDING_REVIEW'
    ) {
      return fail(
        'PENDING_REVIEW',
        'Pending review.'
      );
    }

    const health = await remote('health');

    if (!health.success) {

      debugError(
        'Health check failed:',
        health.code
      );

      return health;
    }

    debug(
      'Backend mode:',
      health.data?.mode
    );

    debug(
      'Backend tester ID:',
      health.data?.testerId
    );

    if (
      health.data?.mode !== 'MOCK' ||
      health.data?.isRealAadhaarVerified !== false
    ) {
      return fail(
        'ACCESS_DENIED',
        'Expected a mock verification backend.'
      );
    }

    if (health.data?.testerId !== user.id) {

      debugError('Customer ID mismatch.');

      return fail(
        'ACCESS_DENIED',
        'This account is not configured for local demo verification.'
      );
    }

    const result = await fn(user, ...args);

    await mockStorage.ready();

    return result;

  } catch (error) {

    // Do not log identity details or credentials.

    debugError(
      'Verification service exception:',
      error?.name
    );

    if (
      error?.message === 'storage.recoveryRequired'
    ) {
      return fail(
        'storage.recoveryRequired',
        'Local storage recovery is required.'
      );
    }

    return fail(
      'SERVICE_FAILURE',
      'Unable to complete the verification request.'
    );
  }
};

export const aadhaarMock = {

  // 1. Accept and save consent

  saveConsent: guarded(async user => {

    debug('Submitting consent.');

    if (
      user.profileVerificationStatus === 'VERIFIED'
    ) {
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

      const all =
        mockStorage.get(KS, {}) || {};

      mockStorage.set(KS, {
        ...all,

        [user.id]: {
          userId: user.id,
          method: METHOD,
          consentStatus: 'ACCEPTED',
          consentVersion: A.consentVersion,
          consentTimestamp:
            new Date().toISOString()
        }
      });

      debug('Consent saved successfully.');
    }

    return result;
  }),

  // 2. Send Aadhaar OTP

  sendOtp: guarded(async (
    user,
    aadhaarNumber
  ) => {

    if (
      user.profileVerificationStatus === 'VERIFIED'
    ) {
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

      setUserStatus(
        user,
        'IN_PROGRESS'
      );

      debug('OTP request successful.');
    }

    return result;
  }),

  // 3. Resend OTP

  resendOtp: guarded(async (
    user,
    challengeId
  ) => {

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

    const result = await remote(
      'verify-otp',
      {
        challengeId,
        otp
      }
    );

    if (result.success) {
      debug('OTP verified successfully.');
    }

    return result;

  }),

  // 5. Retrieve active verification session

  getActiveChallenge: guarded(async () => {

    const result = await remote('status');

    if (!result.success) {
      return result;
    }

    if (
      ['ACTIVE', 'OTP_VERIFIED'].includes(
        result.data?.status
      )
    ) {
      return result;
    }

    return fail(
      'CHALLENGE_NOT_FOUND',
      'No active challenge.'
    );

  }),

  // 6. Fetch Aadhaar identity details

  getIdentityDetails: guarded(async (
    user,
    challengeId
  ) => {

    const result = await remote(
      'fetch-details',
      {
        challengeId
      }
    );

    if (result.success) {
      debug('Identity details retrieved.');
    }

    return result;

  }),

  // 7. Confirm verification and update profile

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

    if (!challengeId) {
      return fail(
        'CHALLENGE_NOT_FOUND',
        'Verification session not found.'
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

      debugError(
        'Invalid demo verification response.'
      );

      return fail(
        'SERVICE_FAILURE',
        'Expected a demo-only profile.'
      );
    }

    const currentUser = getSessionUser();

    if (
      !currentUser ||
      currentUser.id !== user.id
    ) {
      return fail(
        'NO_SESSION',
        'Your session has changed. Please log in again.'
      );
    }

    const list = [...records()];

    const prior = list.find(
      r =>
        r.verificationId ===
          'KYC_AUTO_' + challengeId &&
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

    const verifiedAt =
      new Date().toISOString();

    const record = {

      verificationId:
        'KYC_AUTO_' + challengeId,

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

      consentVersion:
        consent.consentVersion,

      consentAt:
        consent.consentTimestamp,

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

    // Update the existing customer account.
    // Registered mobile number remains unchanged.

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

      maskedAadhaar:
        id.maskedAadhaar,

      profileVerificationStatus:
        'VERIFIED',

      verificationStatus:
        'DEMO_VERIFIED',

      isRealAadhaarVerified:
        false,

      verificationMethod:
        METHOD,

      approvalType:
        'AUTOMATIC',

      identitySource:
        'MOCK_AADHAAR',

      verifiedAt,

      verificationId:
        record.verificationId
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

    debug(
      'Verification confirmed and local profile updated.'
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

      const status =
        await remote('status');

      if (
        status.success &&
        ['ACTIVE', 'OTP_VERIFIED'].includes(
          status.data?.status
        )
      ) {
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

    debug('Verification cancelled.');

    return ok('Cancelled');

  }),

  // 9. Verification history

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

  // Synthetic demo credentials

  getDemoNumber: () =>
    '2345 6789 0125',

  getDemoHint: () =>
    '123456'

};
