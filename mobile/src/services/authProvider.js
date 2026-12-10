// Chooses where login OTPs come from. EXPO_PUBLIC_OTP_MODE=twilio sends real SMS through the backend; anything else keeps the demo OTP.
import { provider } from './serviceProvider.js';
import { appConfig } from './appConfig.js';
import { createTwilioAuth } from './twilioAuth.js';
const mode = process.env.EXPO_PUBLIC_OTP_MODE === 'twilio' ? 'twilio' : 'mock';
if (appConfig.appEnv === 'production' && mode !== 'twilio') throw new Error('Production requires EXPO_PUBLIC_OTP_MODE=twilio.');
export const otpMode = mode;
export const authProvider = mode === 'twilio' ? createTwilioAuth({ baseUrl:appConfig.baseUrl, timeoutMs:appConfig.timeoutMs }) : provider.auth;
