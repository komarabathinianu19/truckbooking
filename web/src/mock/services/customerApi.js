
const AUTH_BASE = String(
  import.meta.env.VITE_AUTH_API_BASE_URL || ''
).replace(/\/$/, '');

const AADHAAR_BASE = String(
  import.meta.env.VITE_AADHAAR_API_BASE_URL || ''
).replace(/\/$/, '');

const REQUEST_TIMEOUT = 20000;

const SESSION_KEY = 'truckhive_customer_auth_v1';

// Keep credentials separate from the existing
// mock users and verification records.

let credentials = null;

let refreshInFlight = null;

let sessionGeneration = 0;

// Standard API error response.

function failure(code, message, status = 0) {
  return {
    success: false,
    code,
    message,
    httpStatus: status
  };
}

// Allow only the configured development proxy.

function configurationValid() {
  return (
    import.meta.env.DEV === true &&
    AUTH_BASE === '/auth-local' &&
    AADHAAR_BASE === '/aadhaar-local'
  );
}

// Validate customer authentication response.

function validCredentials(data) {
  return (
    data &&
    typeof data.accessToken === 'string' &&
    data.accessToken.length > 20 &&
    typeof data.refreshToken === 'string' &&
    data.refreshToken.length > 20 &&
    Number.isFinite(Number(data.expiresIn)) &&
    Number(data.expiresIn) > 0 &&
    data.customer &&
    typeof data.customer.id === 'string' &&
    data.customer.id.startsWith('CUS_') &&
    data.customer.role === 'CUSTOMER' &&
    data.customer.accountStatus === 'ACTIVE' &&
    data.customer.mobileVerified === true &&
    typeof data.customer.demoMode === "boolean"
  );
}

// Restore credentials from the current browser tab.

function restoreCredentials() {
  if (credentials) {
    return credentials;
  }

  try {
    const raw = sessionStorage.getItem(
      SESSION_KEY
    );

    if (!raw) {
      return null;
    }

    const saved = JSON.parse(raw);

    if (
      !validCredentials(saved) ||
      !Number.isFinite(saved.expiresAt)
    ) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }

    credentials = saved;

    return credentials;

  } catch {
    return null;
  }
}

// Save authentication credentials.

function saveCredentials(data) {
  if (!validCredentials(data)) {
    return false;
  }

  const next = {
    accessToken: data.accessToken,

    refreshToken: data.refreshToken,

    tokenType: 'Bearer',

    expiresIn: Number(data.expiresIn),

    expiresAt:
      Date.now() +
      Number(data.expiresIn) * 1000,

    customer: data.customer
  };

  try {
    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify(next)
    );
  } catch {
    // Continue with an in-memory session if
    // browser session storage is unavailable.
  }

  credentials = next;

  return true;
}

// Clear authentication without deleting
// customer profiles or verification records.

export function clearCustomerSession() {
  sessionGeneration += 1;

  credentials = null;

  refreshInFlight = null;

  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // In-memory authentication is already cleared.
  }
}

// Return only non-secret session information.

export function getCustomerSession() {
  const current = restoreCredentials();

  if (!current) {
    return null;
  }

  return {
    customerId: current.customer.id,

    customer: current.customer,

    expiresAt: current.expiresAt
  };
}

// Low-level API request.

async function request(
  base,
  path,
  {
    method = 'GET',
    body,
    accessToken
  } = {}
) {

  if (!configurationValid()) {
    return failure(
      'SERVICE_FAILURE',
      'Customer authentication requires the local development proxy.'
    );
  }

  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT
  );

  try {

    const headers = {
      Accept: 'application/json'
    };

    if (body !== undefined) {
      headers['Content-Type'] =
        'application/json';
    }

    if (accessToken) {
      headers.Authorization =
        `Bearer ${accessToken}`;
    }

    const response = await fetch(
      `${base}/${path}`,
      {
        method,

        headers,

        signal: controller.signal,

        cache: 'no-store',

        credentials: 'omit',

        ...(body === undefined
          ? {}
          : {
              body: JSON.stringify(body)
            })
      }
    );

    let result;

    try {
      result = await response.json();
    } catch {
      return failure(
        'INVALID_RESPONSE',
        'Invalid response from the customer backend.',
        response.status
      );
    }

    if (
      !result ||
      typeof result.success !== 'boolean'
    ) {
      return failure(
        'INVALID_RESPONSE',
        'Invalid backend response format.',
        response.status
      );
    }

    return {
      ...result,

      success:
        response.ok &&
        result.success === true,

      httpStatus: response.status
    };

  } catch (error) {

    if (error.name === 'AbortError') {
      return failure(
        'REQUEST_TIMEOUT',
        'The request timed out. Please try again.'
      );
    }

    return failure(
      'SERVICE_FAILURE',
      'Cannot connect to the customer backend.'
    );

  } finally {

    clearTimeout(timeout);

  }
}

// Refresh the current customer's access token.
// Concurrent requests share one refresh operation.

export async function refreshCustomerSession() {

  if (refreshInFlight) {
    return refreshInFlight;
  }

  const current = restoreCredentials();

  if (!current?.refreshToken) {
    return failure(
      'NO_SESSION',
      'Please log in again.',
      401
    );
  }

  const generation = sessionGeneration;

  const operation = (async () => {

    const result = await request(
      AUTH_BASE,
      'refresh',
      {
        method: 'POST',

        body: {
          refreshToken:
            current.refreshToken
        }
      }
    );

    // Ignore responses from a previous login.

    if (generation !== sessionGeneration) {
      return failure(
        'NO_SESSION',
        'Your login session has changed.',
        401
      );
    }

    if (!result.success) {

      if (
        result.httpStatus === 401 ||
        result.httpStatus === 403
      ) {
        clearCustomerSession();
      }

      return result;
    }

    if (
      result.data?.customer?.id !==
        current.customer.id ||
      !saveCredentials(result.data)
    ) {
      clearCustomerSession();

      return failure(
        'INVALID_SESSION',
        'Customer authentication could not be validated.',
        401
      );
    }

    return {
      success: true,
      message: 'Session refreshed.',
      data: {
        customer: result.data.customer
      }
    };

  })();

  refreshInFlight = operation;

  try {
    return await operation;
  } finally {
    if (refreshInFlight === operation) {
      refreshInFlight = null;
    }
  }
}

// Retrieve a valid access token.

async function getValidAccessToken() {

  const current = restoreCredentials();

  if (!current) {
    return null;
  }

  // Refresh shortly before expiry.

  if (
    Date.now() >=
    current.expiresAt - 30000
  ) {

    const refreshed =
      await refreshCustomerSession();

    if (!refreshed.success) {
      return null;
    }

    return restoreCredentials()
      ?.accessToken || null;
  }

  return current.accessToken;
}

// Authenticated API request with one automatic
// retry when an access token expires.

async function authenticatedRequest(
  base,
  path,
  options = {}
) {

  const generation = sessionGeneration;

  const token =
    await getValidAccessToken();

  if (
    !token ||
    generation !== sessionGeneration
  ) {
    return failure(
      'NO_SESSION',
      'Your session has expired. Please log in again.',
      401
    );
  }

  let result = await request(
    base,
    path,
    {
      ...options,

      accessToken: token
    }
  );

  if (generation !== sessionGeneration) {
    return failure(
      'NO_SESSION',
      'Your login session has changed.',
      401
    );
  }

  if (result.httpStatus !== 401) {
    return result;
  }

  // Another request may already have
  // refreshed the access token.

  const latest = restoreCredentials();

  if (
    latest?.accessToken &&
    latest.accessToken !== token
  ) {

    result = await request(
      base,
      path,
      {
        ...options,

        accessToken: latest.accessToken
      }
    );

  } else {

    const refreshed =
      await refreshCustomerSession();

    if (!refreshed.success) {
      return refreshed;
    }

    const newToken =
      restoreCredentials()?.accessToken;

    if (!newToken) {
      return failure(
        'NO_SESSION',
        'Please log in again.',
        401
      );
    }

    result = await request(
      base,
      path,
      {
        ...options,

        accessToken: newToken
      }
    );
  }

  if (generation !== sessionGeneration) {
    return failure(
      'NO_SESSION',
      'Your login session has changed.',
      401
    );
  }

  if (result.httpStatus === 401) {
    clearCustomerSession();
  }

  return result;
}

// Customer registration and login API.

export const customerApi = {

  // Request mobile login OTP.

  async sendOtp(mobileNumber) {

    return request(
      AUTH_BASE,
      'send-otp',
      {
        method: 'POST',

        body: {
          mobileNumber
        }
      }
    );
  },

  // Verify OTP and create or retrieve
  // the existing customer account.

  async verifyOtp(challengeId, otp) {

    clearCustomerSession();

    const generation = sessionGeneration;

    const result = await request(
      AUTH_BASE,
      'verify-otp',
      {
        method: 'POST',

        body: {
          challengeId,
          otp
        }
      }
    );

    if (generation !== sessionGeneration) {
      return failure(
        'NO_SESSION',
        'Your login session has changed.'
      );
    }

    if (!result.success) {
      return result;
    }

    if (!saveCredentials(result.data)) {

      clearCustomerSession();

      return failure(
        'INVALID_SESSION',
        'Invalid customer authentication response.'
      );
    }

    // Do not return authentication tokens
    // to the existing UI components.

    return {
      success: true,

      message: result.message,

      data: {
        customer: result.data.customer,

        expiresIn:
          result.data.expiresIn,

        tokenType: 'Bearer'
      }
    };
  },

  // Retrieve the current backend account.

  async me() {

    return authenticatedRequest(
      AUTH_BASE,
      'me'
    );
  },

  // Refresh the authenticated session.

  async refresh() {

    return refreshCustomerSession();
  },

  // Retrieve the confirmed backend identity.

  async profile() {

    return authenticatedRequest(
      AADHAAR_BASE,
      'profile'
    );
  },

  // Send authenticated Aadhaar requests.

  async aadhaar(path, body) {

    const allowedPaths = [
      'health',
      'consent',
      'validate',
      'send-otp',
      'resend-otp',
      'verify-otp',
      'fetch-details',
      'confirm',
      'cancel',
      'status',
      'profile'
    ];

    if (!allowedPaths.includes(path)) {
      return failure(
        'INVALID_REQUEST',
        'Unsupported Aadhaar operation.'
      );
    }

    return authenticatedRequest(
      AADHAAR_BASE,
      path,
      {
        method:
          body === undefined
            ? 'GET'
            : 'POST',

        body
      }
    );
  },

  // Restore and validate an existing login.

  async restoreSession() {

    const current = restoreCredentials();

    if (!current) {
      return failure(
        'NO_SESSION',
        'No active customer session.'
      );
    }

    const result = await this.me();

    if (!result.success) {
      return result;
    }

    const latest = restoreCredentials();

    if (
      !latest ||
      result.data?.id !== latest.customer.id
    ) {
      clearCustomerSession();

      return failure(
        'INVALID_SESSION',
        'Customer session mismatch.',
        401
      );
    }

    saveCredentials({
      ...latest,

      customer: result.data,

      expiresIn: Math.max(
        1,
        Math.floor(
          (latest.expiresAt - Date.now()) / 1000
        )
      )
    });

    return result;
  },

  // Revoke the current refresh token
  // and remove browser authentication.

  async logout() {

    let result;

    try {

      if (!restoreCredentials()) {
        return {
          success: true,
          message: 'Logged out.'
        };
      }

      const token =
        await getValidAccessToken();

      const current =
        restoreCredentials();

      if (!token || !current) {
        return failure(
          'LOGOUT_NOT_CONFIRMED',
          'Local session cleared. Backend logout could not be confirmed.'
        );
      }

      result = await request(
        AUTH_BASE,
        'logout',
        {
          method: 'POST',

          accessToken: token,

          body: {
            refreshToken:
              current.refreshToken
          }
        }
      );

      return result;

    } finally {

      clearCustomerSession();

    }
  },

  // Check whether local credentials exist.

  hasSession() {
    return Boolean(
      restoreCredentials()
    );
  }
};
