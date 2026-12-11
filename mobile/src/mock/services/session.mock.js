
import {
  assertIdentityRecovery,
  reconcileIdentityJournal
} from './identityCommit.mock.js';

import {
  mockConfig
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
  seedUsers,
  isMockAdmin
} from '../data/users.mock.js';

import {
  customerApi,
  getCustomerSession,
  clearCustomerSession,
  hydrateCustomerSession
} from './customerApi.js';

import {
  restoreCustomerProfile
} from './customerProfileSync.js';

const K = mockConfig.keys;

// Load existing users without deleting
// historical customer records.

export const loadUsers = () => {

  let users = mockStorage.get(K.users);

  if (!users) {

    users = seedUsers.map(user => ({
      ...user
    }));

    mockStorage.set(
      K.users,
      users
    );
  }

  return users;
};

// Identify backend-managed customers.

function isBackendCustomer(user) {

  return Boolean(

    user &&

    typeof user.id === 'string' &&

    user.id.startsWith('CUS_') &&

    user.accountSource === 'SPRING_BOOT' &&

    user.role === 'CUSTOMER' &&

    !isMockAdmin(user)
  );
}

// Check customer account availability.

const usable = user =>

  Boolean(

    user &&

    (
      !user.accountStatus ||

      user.accountStatus === 'ACTIVE'
    )
  );

// Verify local customer session against
// the individual backend credentials.

function matchingBackendSession(user) {

  const backendSession =
    getCustomerSession();

  return Boolean(

    backendSession &&

    backendSession.customerId === user.id
  );
}

// A verified identity must agree with
// its local verification record.
//
// Automatic backend identity verification
// must also contain explicit demo flags.

export function trustedIdentity(user) {

  if (

    !user ||

    user.profileVerificationStatus !==
      'VERIFIED' ||

    !user.verificationId

  ) {

    return false;
  }

  const record = mockStorage

    .get(
      K.verificationRecords,
      []
    )

    .find(item =>

      item.verificationId ===
        user.verificationId &&

      item.userId === user.id &&

      item.status === 'VERIFIED'
    );

  if (!record) {

    return false;
  }

  // Validate backend-confirmed
  // automatic Aadhaar identities.

  if (

    isBackendCustomer(user) &&

    (
      user.verificationMethod ===
        'AUTOMATIC_AADHAAR' ||

      record.method ===
        'AUTOMATIC_AADHAAR'
    )

  ) {

    return Boolean(

      matchingBackendSession(user) &&

      user.backendVerificationStatus ===
        'DEMO_VERIFIED' &&

      user.verificationStatus ===
        'DEMO_VERIFIED' &&

      user.identitySource ===
        'MOCK_AADHAAR' &&

      user.isRealAadhaarVerified === false &&

      record.verificationStatus ===
        'DEMO_VERIFIED' &&

      record.identitySource ===
        'MOCK_AADHAAR' &&

      record.isRealAadhaarVerified === false &&

      record.demoMode === true
    );
  }

  // Preserve existing locally reviewed
  // manual verification workflows.

  return true;
}

// Preserve existing privileged account restrictions.

export const saveUsers = users => {

  const previous = loadUsers();

  for (const row of users) {

    const old = previous.find(

      user => user.id === row.id
    );

    if (

      isMockAdmin(row) &&

      !isMockAdmin(old)

    ) {

      throw Error('booking.access');
    }

    const roles = [

      row.role,

      ...(
        Array.isArray(row.roles)

          ? row.roles

          : []
      )
    ];

    const privileged = roles.some(

      role => [

        'MOCK_ADMIN',

        'ADMIN',

        'SUPER_ADMIN',

        'SUPERADMIN'

      ].includes(
        String(role).toUpperCase()
      )
    );

    if (

      !isMockAdmin(row) &&

      privileged

    ) {

      throw Error('booking.access');
    }
  }

  return mockStorage.set(

    K.users,

    users
  );
};

export { isMockAdmin };

// Demo reviewer functionality remains
// restricted to development mode.

export const mockReviewEnabled = () =>

  typeof __DEV__ !== 'undefined' &&
  __DEV__ === true &&
  process.env.EXPO_PUBLIC_OTP_MODE === "mock";

// Existing reviewer authorization interface.

export const isAuthorizedReviewer = () =>

  mockReviewEnabled() &&

  isMockAdmin(getSessionUser());

// Create a compatible frontend session
// for an authenticated customer or reviewer.

export const createSession = user => {

  if (!usable(user)) {

    throw Error('booking.access');
  }

  const reviewer = isMockAdmin(user);

  if (reviewer) {

    if (!mockReviewEnabled()) {

      throw Error('booking.access');
    }

    // Demo reviewers must not retain
    // an ordinary customer JWT session.

    if (customerApi.hasSession()) throw Error('booking.access');

  } else {

    if (

      !isBackendCustomer(user) ||

      !matchingBackendSession(user)

    ) {

      throw Error('booking.access');
    }
  }

  const session = {

    sessionId:

      'mock-' +

      Date.now().toString(36) +

      Math.random()
        .toString(36)
        .slice(2, 8),

    userId: user.id,

    source:

      reviewer

        ? 'LOCAL_REVIEWER'

        : 'SPRING_BOOT',

    expiresAt:

      Date.now() +

      mockConfig.sessionTtlMs
  };

  mockStorage.set(

    K.session,

    session
  );

  return session;
};

// Retrieve the existing frontend session user.
//
// This synchronous function preserves
// existing screen and service interfaces.
//
// Backend API requests independently
// validate the actual JWT.

export const getSessionUser = () => {

  assertIdentityRecovery();

  const session =
    mockStorage.get(K.session);

  if (

    !session ||

    Date.now() >= session.expiresAt

  ) {

    return null;
  }

  const user = loadUsers().find(

    item =>
      item.id === session.userId
  );

  if (!usable(user)) {

    return null;
  }

  // Preserve the separate demo reviewer.

  if (isMockAdmin(user)) {

    if (!mockReviewEnabled()) {

      return null;
    }

    return user;
  }

  // Old local customer sessions must not
  // bypass backend authentication.

  if (

    !isBackendCustomer(user) ||

    !matchingBackendSession(user)

  ) {

    return null;
  }

  if (

    user.profileVerificationStatus ===
      'VERIFIED' &&

    !trustedIdentity(user)

  ) {

    throw Error(
      'storage.recoveryRequired'
    );
  }

  return user;
};

// Remove only the active session.
// Customer and verification records remain intact.

function clearLocalSession() {

  mockStorage.remove(K.session);
}

// Existing session service interface.

export const sessionMock = {

  // Restore authenticated customer sessions
  // and retrieve current backend account data.

  async restoreSession() {
    await hydrateCustomerSession();

    await mockStorage.ready();

    await reconcileIdentityJournal();

    await mockDelay();

    const session =
      mockStorage.get(K.session);

    if (!session) {

      await clearCustomerSession();

      return fail(

        'NO_SESSION',

        'No active session.'
      );
    }

    if (

      Date.now() >= session.expiresAt

    ) {

      clearLocalSession();

      if (customerApi.hasSession()) {

        await customerApi.logout();

      } else {

        await clearCustomerSession();
      }

      return fail(

        'SESSION_EXPIRED',

        'Your session has expired. Please log in again.'
      );
    }

    const existing = loadUsers().find(

      user =>
        user.id === session.userId
    );

    if (!usable(existing)) {

      clearLocalSession();

      await clearCustomerSession();

      return fail(

        'INVALID_SESSION',

        'Invalid session. Please log in again.'
      );
    }

    // Restore the existing
    // development-only reviewer session.

    if (isMockAdmin(existing)) {

      await clearCustomerSession();

      if (!mockReviewEnabled()) {

        clearLocalSession();

        return fail(

          'ACCESS_DENIED',

          'Demo reviewer access is unavailable.'
        );
      }

      if (

        existing.profileVerificationStatus ===
          'VERIFIED' &&

        !trustedIdentity(existing)

      ) {

        throw Error(
          'storage.recoveryRequired'
        );
      }

      return ok(

        'Reviewer session restored.',

        {

          sessionId:
            session.sessionId,

          user: existing
        }
      );
    }

    // Require matching individual
    // backend customer authentication.

    if (

      !isBackendCustomer(existing) ||

      !matchingBackendSession(existing)

    ) {

      clearLocalSession();

      await clearCustomerSession();

      return fail(

        'SESSION_EXPIRED',

        'Please log in using the new customer authentication system.'
      );
    }

    // Validate JWT and synchronize
    // current backend customer profile.

    const restored =
      await restoreCustomerProfile();

    if (!restored.success) {

      if (

        restored.httpStatus === 401 ||

        restored.httpStatus === 403 ||

        [

          'NO_SESSION',

          'UNAUTHORIZED',

          'INVALID_SESSION',

          'ACCESS_DENIED',

          'INVALID_CUSTOMER'

        ].includes(restored.code)

      ) {

        clearLocalSession();

        await clearCustomerSession();
      }

      return restored;
    }

    // Ensure the active session did not change
    // during the asynchronous backend request.

    const currentSession =
      mockStorage.get(K.session);

    if (

      !currentSession ||

      currentSession.sessionId !==
        session.sessionId ||

      currentSession.userId !==
        session.userId

    ) {

      return fail(

        'NO_SESSION',

        'Your login session has changed.'
      );
    }

    const customer =
      restored.data?.user;

    if (

      !usable(customer) ||

      !isBackendCustomer(customer) ||

      customer.id !== session.userId ||

      !matchingBackendSession(customer)

    ) {

      clearLocalSession();

      await clearCustomerSession();

      return fail(

        'INVALID_SESSION',

        'Customer session validation failed.'
      );
    }

    // Preserve the local verification
    // record consistency checks.

    if (

      customer.profileVerificationStatus ===
        'VERIFIED' &&

      !trustedIdentity(customer)

    ) {

      throw Error(
        'storage.recoveryRequired'
      );
    }

    return ok(

      'Customer session restored.',

      {

        sessionId:
          session.sessionId,

        user: customer
      }
    );
  },

  // Logout from the backend and remove
  // the existing frontend session.

  async logout() {
    await mockStorage.ready();
    await hydrateCustomerSession();

    // Remove local authorization immediately.

    clearLocalSession();

    let result = null;

    try {

      if (customerApi.hasSession()) {

        result = await customerApi.logout();

      } else {

        await clearCustomerSession();
      }

    } finally {

      await clearCustomerSession();

      await mockStorage.ready();
    }

    if (result && !result.success) {

      return {

        ...result,

        data: {

          locallyLoggedOut: true,

          backendLogoutConfirmed: false
        }
      };
    }

    return ok(

      'Logged out',

      {

        locallyLoggedOut: true,

        backendLogoutConfirmed: true
      }
    );
  }
};
