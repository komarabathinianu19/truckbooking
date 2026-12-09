export const mockConfig = {
  demoOtp: '123456', demoAdminOtp: '839204', otpLength: 6, otpValiditySec: 300, resendCooldownSec: 30, maxAttempts: 5,
  delayMinMs: 500, delayMaxMs: 1000, sessionTtlMs: 7*24*60*60*1000,
  simulateServiceFailure: false, // set true to test SERVICE_FAILURE handling
  // Stage 02: simulated automatic Aadhaar verification (separate from the MOBILE_LOGIN OTP above)
  aadhaar: { otp: '654321', otpLength: 6, otpValiditySec: 300, resendCooldownSec: 30, maxAttempts: 5, consentVersion: '1.0',
    simulateServiceFailure: false, simulateIdentityUnavailable: false },
  // Stage 03A: simulated manual government-ID verification draft
  manual: { consentVersion: '1.0', simulateServiceFailure: false },
  keys: { identityJournal: 'truckhive_web_mock_identity_journal', storageSchema: 'truckhive_web_mock_storage_schema', notifications: 'truckhive_web_mock_notifications', notificationOutbox: 'truckhive_web_mock_notifications_outbox', users:'truckhive_web_mock_users', session:'truckhive_web_mock_session', challenge:'truckhive_web_mock_challenge', aadhaarChallenge:'truckhive_web_mock_aadhaar_challenge', consents:'truckhive_web_mock_consents', verificationRecords:'truckhive_web_mock_verification_records',
    manualConsents:'truckhive_web_mock_manual_consents', manualDrafts:'truckhive_web_mock_manual_drafts' },
};
