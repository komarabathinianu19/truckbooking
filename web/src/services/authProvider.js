// Centralized customer authentication.
// The backend controls mobile OTP verification.
// Twilio credentials and OTP verification remain server-side.

import { provider } from './serviceProvider.js';
import { appConfig } from './appConfig.js';

const mode =
  (import.meta.env || {}).VITE_OTP_MODE === 'twilio'
    ? 'twilio'
    : 'mock';

if (appConfig.appEnv === 'production' && mode !== 'twilio') {
  throw new Error('Production requires VITE_OTP_MODE=twilio.');
}

export const otpMode = mode;

export const authProvider = provider.auth;
