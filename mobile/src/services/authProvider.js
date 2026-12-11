// Centralized customer authentication.
// Spring Boot controls the OTP provider.
// Twilio credentials remain on the backend.

import { provider } from './serviceProvider.js';
import { appConfig } from './appConfig.js';

const mode =
  process.env.EXPO_PUBLIC_OTP_MODE === 'twilio'
    ? 'twilio'
    : 'mock';

if (appConfig.appEnv === 'production' && mode !== 'twilio') {
  throw new Error(
    'Production requires EXPO_PUBLIC_OTP_MODE=twilio.'
  );
}

export const otpMode = mode;

export const authProvider = provider.auth;
