
import {
  demoAdmin,
  isMockAdmin
} from '../data/users.mock.js';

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
  otpMessages as M
} from '../data/otp.mock.js';

import {
  loadUsers,
  saveUsers,
  createSession,
  mockReviewEnabled
} from './session.mock.js';

import {
  customerApi,
  clearCustomerSession
} from './customerApi.js';

import {
  synchronizeCustomer
} from './customerProfileSync.js';

const K = C.keys.challenge;

// Normalize Indian mobile numbers.

function normalizeMobile(value) {

  const digits = String(value || '')
    .replace(/\D/g, '');

  if (
    digits.length === 10 &&
    /^[6-9]\d{9}$/.test(digits)
  ) {
    return '+91' + digits;
  }

  if (
    digits.length === 12 &&
    /^91[6-9]\d{9}$/.test(digits)
  ) {
    return '+' + digits;
  }

  return null;
}

// Reserved development reviewer.

function isReviewerMobile(mobile) {

  return mobile ===
    normalizeMobile(demoAdmin.mobileNumber);
}

// Preserve existing demo admin OTP.

const otpFor = mobile =>

  isReviewerMobile(mobile)

    ? C.demoAdminOtp

    : C.demoOtp;

// Provision only the reserved demo reviewer.
// No customer can choose their own privileged role.

function provisionDemoReviewer() {

  const rows = loadUsers();

  const existing = rows.find(

    user =>

      user.id === demoAdmin.id ||

      user.mobileNumber ===
        demoAdmin.mobileNumber
  );

  if (existing) {

    if (!isMockAdmin(existing)) {
      throw Error('booking.access');
    }

    return existing;
  }

  const row = {

    ...demoAdmin,

    roles: [...demoAdmin.roles]
  };

  mockStorage.set(

    C.keys.users,

    [...rows, row]
  );

  return row;
}

// Mask mobile number.

function mask(mobile) {

  return mobile.slice(0, 3) +

    '******' +

    mobile.slice(-4);
}

// Store login challenge.

function storeChallenge(challenge) {

  const previous =
    mockStorage.get(K);

  if (previous?.status === 'ACTIVE') {

    mockStorage.set(K, {

      ...previous,

      status: 'INVALIDATED'
    });
  }

  mockStorage.set(
    K,
    challenge
  );

  return challenge;
}

// Generate local OTP challenge for
// the reserved demo reviewer only.

function newReviewerChallenge(mobile) {

  const now = Date.now();

  return storeChallenge({

    challengeId:

      'CH' +

      now.toString(36) +

      Math.random()
        .toString(36)
        .slice(2, 9),

    type: 'MOBILE_LOGIN',

    source: 'LOCAL_REVIEWER',

    mobileNumber: mobile,

    createdAt: now,

    expiresAt:

      now + C.otpValiditySec * 1000,

    resendAfterAt:

      now + C.resendCooldownSec * 1000,

    attempts: 0,

    status: 'ACTIVE',

    maskedMobile: mask(mobile)
  });
}

// Convert backend OTP response into
// the existing frontend challenge structure.

function newBackendChallenge(
  mobile,
  data
) {

  const expiresIn =
    Number(data?.expiresIn);

  const resendAfter =
    Number(data?.resendAfter);

  if (

    !data ||

    typeof data.challengeId !== 'string' ||

    !data.challengeId.trim() ||

    !Number.isFinite(expiresIn) ||

    expiresIn <= 0 ||

    !Number.isFinite(resendAfter) ||

    resendAfter < 0 ||

    typeof data.demoMode !== "boolean" ||

    data.smsSent !== !data.demoMode

  ) {

    return null;
  }

  const now = Date.now();

  return storeChallenge({

    challengeId: data.challengeId,

    type: 'MOBILE_LOGIN',

    source: 'SPRING_BOOT',

    demoMode: data.demoMode,

    smsSent: data.smsSent,

    mobileNumber: mobile,

    createdAt: now,

    expiresAt:

      now +

      Math.floor(expiresIn * 1000),

    resendAfterAt:

      now +

      Math.floor(resendAfter * 1000),

    attempts: 0,

    status: 'ACTIVE',

    maskedMobile:

      data.maskedMobile ||

      mask(mobile)
  });
}

// Return challenge in the existing UI format.

function sendData(challenge) {

  const now = Date.now();

  return {

    challengeId:
      challenge.challengeId,

    expiresIn:

      Math.max(

        0,

        Math.ceil(
          (challenge.expiresAt - now) / 1000
        )
      ),

    resendAfter:

      Math.max(

        0,

        Math.ceil(
          (challenge.resendAfterAt - now) / 1000
        )
      ),

    maskedMobile:

      challenge.maskedMobile ||

      mask(challenge.mobileNumber),

    expiresAt:
      challenge.expiresAt,

    resendAfterAt:
      challenge.resendAfterAt,

    demoMode: challenge.source === 'LOCAL_REVIEWER' || challenge.demoMode === true,

    smsSent: challenge.source === 'SPRING_BOOT' && challenge.smsSent === true
  };
}

// Request OTP from the Spring Boot backend.

async function requestCustomerOtp(mobile) {

  const response =
    await customerApi.sendOtp(mobile);

  if (!response.success) {

    return response;
  }

  const challenge = newBackendChallenge(

    mobile,

    response.data
  );

  if (!challenge) {

    return fail(

      'INVALID_RESPONSE',

      'Invalid customer OTP response.'
    );
  }

  await mockStorage.ready();

  return ok(

    M.sent,

    sendData(challenge)
  );
}

// Separate reviewer authentication.
// Reviewer accounts never receive
// customer backend JWT credentials.

async function verifyReviewer(
  challenge,
  otp
) {

  if (!mockReviewEnabled()) {

    return fail(

      'ACCESS_DENIED',

      'Authorized demo reviewer only.'
    );
  }

  const attempts =
    challenge.attempts + 1;

  if (otp !== otpFor(challenge.mobileNumber)) {

    mockStorage.set(K, {

      ...challenge,

      attempts,

      status:

        attempts >= C.maxAttempts

          ? 'MAX_ATTEMPTS'

          : 'ACTIVE'
    });

    await mockStorage.ready();

    return attempts >= C.maxAttempts

      ? fail(
          'MAX_ATTEMPTS',
          M.maxAttempts
        )

      : fail(

          'INVALID_OTP',

          M.invalid,

          {
            attemptsLeft:
              C.maxAttempts - attempts
          }
        );
  }

  let reviewer;

  try {

    reviewer = provisionDemoReviewer();

  } catch {

    return fail(

      'ACCESS_DENIED',

      'Reserved demo reviewer account unavailable.'
    );
  }

  if (

    reviewer.accountStatus &&

    reviewer.accountStatus !== 'ACTIVE'

  ) {

    return fail(

      'ACCESS_DENIED',

      'Reviewer account unavailable.'
    );
  }

  if (customerApi.hasSession()) {

    await customerApi.logout();

  } else {

    clearCustomerSession();
  }

  const updated = {

    ...reviewer,

    lastLoginAt:
      new Date().toISOString()
  };

  saveUsers(

    loadUsers().map(

      user =>

        user.id === updated.id

          ? updated

          : user
    )
  );

  mockStorage.set(K, {

    ...challenge,

    attempts,

    status: 'CONSUMED'
  });

  const session =
    createSession(updated);

  await mockStorage.ready();

  return ok(

    M.verified,

    {

      isNewUser: false,

      sessionId:
        session.sessionId,

      user: updated
    }
  );
}

// Verify customer OTP through Spring Boot.

async function verifyCustomer(
  challenge,
  otp
) {

  // Clear the previous local login before
  // switching to another backend account.

  mockStorage.remove(
    C.keys.session
  );

  if (customerApi.hasSession()) {

    await customerApi.logout();
  }

  const response =
    await customerApi.verifyOtp(

      challenge.challengeId,

      otp
    );

  if (!response.success) {

    const attempts = Math.min(

      C.maxAttempts,

      challenge.attempts +

        (response.code === 'INVALID_OTP' ? 1 : 0)
    );

    let status = 'ACTIVE';

    if (response.code === 'OTP_EXPIRED') {

      status = 'EXPIRED';

    } else if (

      response.code === 'MAX_ATTEMPTS' ||

      attempts >= C.maxAttempts

    ) {

      status = 'MAX_ATTEMPTS';

    } else if (

      response.code === 'CHALLENGE_NOT_FOUND' ||

      response.code === 'CHALLENGE_INVALID'

    ) {

      status = 'INVALIDATED';
    }

    mockStorage.set(K, {

      ...challenge,

      attempts,

      status
    });

    await mockStorage.ready();

    return response;
  }

  // The backend has consumed the OTP.

  mockStorage.set(K, {

    ...challenge,

    status: 'CONSUMED'
  });

  const customer =
    response.data?.customer;

  if (

    !customer ||

    normalizeMobile(customer.mobileNumber) !==
      challenge.mobileNumber ||

    customer.role !== 'CUSTOMER' ||

    !customer.id?.startsWith('CUS_') ||

    typeof challenge.demoMode !== "boolean" ||

    customer.demoMode !== challenge.demoMode

  ) {

    await customerApi.logout();

    return fail(

      'INVALID_CUSTOMER',

      'Customer authentication response mismatch.'
    );
  }

  // Synchronize the backend account and any
  // existing confirmed Aadhaar identity.

  let synchronized;

  try {

    synchronized =
      await synchronizeCustomer(customer);

  } catch (error) {

    await customerApi.logout();

    // Preserve the existing storage recovery
    // mechanism rather than hiding corruption.

    throw error;
  }

  if (!synchronized.success) {

    await customerApi.logout();

    return synchronized;
  }

  const user =
    synchronized.data?.user;

  if (

    !user ||

    user.id !== customer.id ||

    isMockAdmin(user)

  ) {

    await customerApi.logout();

    return fail(

      'INVALID_SESSION',

      'Customer synchronization failed.'
    );
  }

  // Preserve the existing frontend session format.
  // JWT credentials are managed by customerApi.

  const session =
    createSession(user);

  await mockStorage.ready();

  return ok(

    M.verified,

    {

      isNewUser:

        synchronized.data.isNewUser === true,

      sessionId:
        session.sessionId,

      user
    }
  );
}

// Existing authentication service interface.
// Screen and service-provider imports remain unchanged.

export const authMock = {

  // 1. Request login or registration OTP.

  async sendOtp(mobile) {

    await mockStorage.ready();

    await mockDelay();

    if (C.simulateServiceFailure) {

      return fail(
        'SERVICE_FAILURE',
        M.failure
      );
    }

    const normalized =
      normalizeMobile(mobile);

    if (!normalized) {

      return fail(

        'INVALID_MOBILE',

        'Enter a valid Indian mobile number.'
      );
    }

    // Keep reviewer login separate.

    if (isReviewerMobile(normalized)) {

      if (!mockReviewEnabled()) {

        return fail(

          'ACCESS_DENIED',

          'Authorized demo reviewer only.'
        );
      }

      const challenge =
        newReviewerChallenge(normalized);

      await mockStorage.ready();

      return ok(

        M.sent,

        sendData(challenge)
      );
    }

    // All ordinary customers use Spring Boot.

    return requestCustomerOtp(normalized);
  },

  // 2. Resend mobile OTP.

  async resendOtp(challengeId) {

    await mockStorage.ready();

    await mockDelay();

    if (C.simulateServiceFailure) {

      return fail(

        'SERVICE_FAILURE',

        M.failure
      );
    }

    const challenge =
      mockStorage.get(K);

    if (

      !challenge ||

      challenge.challengeId !== challengeId ||

      !['ACTIVE', 'EXPIRED'].includes(
        challenge.status
      )

    ) {

      return fail(

        'CHALLENGE_NOT_FOUND',

        M.notFound
      );
    }

    if (

      Date.now() <
        challenge.resendAfterAt

    ) {

      return fail(

        'RESEND_COOLDOWN',

        M.cooldown
      );
    }

    // Local demo admin resend.

    if (

      challenge.source === 'LOCAL_REVIEWER' &&

      isReviewerMobile(challenge.mobileNumber)

    ) {

      if (!mockReviewEnabled()) {

        return fail(

          'ACCESS_DENIED',

          'Authorized demo reviewer only.'
        );
      }

      const next =
        newReviewerChallenge(
          challenge.mobileNumber
        );

      await mockStorage.ready();

      return ok(

        M.resent,

        sendData(next)
      );
    }

    if (challenge.source !== 'SPRING_BOOT') {

      return fail(

        'CHALLENGE_INVALID',

        'Please request a new login OTP.'
      );
    }

    // The backend uses send-otp for resend.
    // Its own cooldown and rate limits apply.

    const response =
      await requestCustomerOtp(
        challenge.mobileNumber
      );

    if (!response.success) {

      return response;
    }

    return ok(

      M.resent,

      response.data
    );
  },

  // 3. Verify login OTP.

  async verifyOtp(challengeId, otp) {

    await mockStorage.ready();

    await mockDelay();

    if (C.simulateServiceFailure) {

      return fail(

        'SERVICE_FAILURE',

        M.failure
      );
    }

    const challenge =
      mockStorage.get(K);

    if (

      !challenge ||

      challenge.challengeId !== challengeId ||

      challenge.status !== 'ACTIVE'

    ) {

      return fail(

        'CHALLENGE_NOT_FOUND',

        M.notFound
      );
    }

    if (

      Date.now() >= challenge.expiresAt

    ) {

      mockStorage.set(K, {

        ...challenge,

        status: 'EXPIRED'
      });

      await mockStorage.ready();

      return fail(

        'OTP_EXPIRED',

        M.expired
      );
    }

    if (

      challenge.attempts >= C.maxAttempts

    ) {

      return fail(

        'MAX_ATTEMPTS',

        M.maxAttempts
      );
    }

    const normalizedOtp =
      String(otp || '').trim();

    if (

      !/^\d{6}$/.test(normalizedOtp)

    ) {

      return fail(

        'INVALID_OTP',

        M.invalid
      );
    }

    if (

      challenge.source === 'LOCAL_REVIEWER' &&

      isReviewerMobile(challenge.mobileNumber)

    ) {

      return verifyReviewer(

        challenge,

        normalizedOtp
      );
    }

    if (

      challenge.source !== 'SPRING_BOOT' ||

      isReviewerMobile(challenge.mobileNumber)

    ) {

      return fail(

        'CHALLENGE_INVALID',

        'Please request a new login OTP.'
      );
    }

    return verifyCustomer(

      challenge,

      normalizedOtp
    );
  },

  // 4. Restore active login challenge.

  async getActiveChallenge() {

    await mockStorage.ready();

    const challenge =
      mockStorage.get(K);

    if (

      !challenge ||

      challenge.status !== 'ACTIVE' ||

      ![
        'SPRING_BOOT',
        'LOCAL_REVIEWER'
      ].includes(challenge.source)

    ) {

      return fail(

        'CHALLENGE_NOT_FOUND',

        M.notFound
      );
    }

    if (

      Date.now() >= challenge.expiresAt

    ) {

      mockStorage.set(K, {

        ...challenge,

        status: 'EXPIRED'
      });

      return fail(

        'OTP_EXPIRED',

        M.expired
      );
    }

    return ok(

      'Active challenge',

      sendData(challenge)
    );
  },

  // 5. Cancel the current login challenge.

  async cancelChallenge() {

    await mockStorage.ready();

    const challenge =
      mockStorage.get(K);

    if (challenge?.status === 'ACTIVE') {

      mockStorage.set(K, {

        ...challenge,

        status: 'INVALIDATED'
      });
    }

    await mockStorage.ready();

    return ok('Cancelled');
  },

  // 6. Preserve development OTP hint.

  getDemoHint() {

    const challenge =
      mockStorage.get(K);

    if (!challenge || challenge.status !== "ACTIVE") {
      return null;
    }

    if (
      challenge.source === "SPRING_BOOT" &&
      challenge.demoMode !== true
    ) {
      return null;
    }

    if (
      challenge.source !== "SPRING_BOOT" &&
      challenge.source !== "LOCAL_REVIEWER"
    ) {
      return null;
    }

    return otpFor(challenge.mobileNumber);
  }
};

