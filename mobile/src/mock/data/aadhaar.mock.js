// FICTIONAL demo Aadhaar fixtures. None of these are real identity numbers.
// The full number is only used to look up a fixture; it is never persisted.
export const demoAadhaarFixtures = [
  { number: '200000001234', identityRef: 'DEMO_ID_001', linkedMobileMasked: 'XXXXXX4321' },
  { number: '200000005678', identityRef: 'DEMO_ID_002', linkedMobileMasked: 'XXXXXX8765' },
];
export const findFixtureByNumber = n => demoAadhaarFixtures.find(f => f.number === n) || null;
export const aadhaarMessages = {
  sent: 'Aadhaar OTP sent (simulated)', resent: 'A new Aadhaar OTP has been sent (simulated)', verified: 'Aadhaar OTP verified (simulated)',
  invalid: 'The entered OTP is incorrect.', expired: 'The OTP has expired.', maxAttempts: 'Maximum attempts reached.',
  cooldown: 'Please wait before requesting another OTP.', notFound: 'No active Aadhaar verification found.', consumed: 'This verification was already completed.',
  consentRequired: 'Consent is required.', invalidAadhaar: 'Invalid Aadhaar number.', unsupported: 'Unsupported demo Aadhaar reference.',
  failure: 'Simulated Aadhaar service unavailable.', identityUnavailable: 'Identity details unavailable.', already: 'Identity already verified.',
};
