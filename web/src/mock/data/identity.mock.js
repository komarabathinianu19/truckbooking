// FICTIONAL identity records returned by the simulated Aadhaar provider, keyed by identityRef.
// Values are preserved exactly as supplied; the UI never edits or auto-translates them.
export const identityRecords = {
  DEMO_ID_001: {
    fullName: 'Ravi Kumar Demo', dateOfBirth: '1988-04-15', gender: 'MALE', maskedAadhaar: 'XXXX XXXX 1234',
    photo: { kind: 'MOCK_AVATAR', initials: 'RK', bgColor: '#1266B1' },
    address: { line: 'H.No 12-3-45, Demo Colony', village: 'Shamshabad', district: 'Ranga Reddy', state: 'Telangana', pinCode: '501218' },
  },
  DEMO_ID_002: {
    fullName: 'Lakshmi Prasanna Demo', dateOfBirth: '1992-11-03', gender: 'FEMALE', maskedAadhaar: 'XXXX XXXX 5678',
    photo: { kind: 'MOCK_AVATAR', initials: 'LP', bgColor: '#00A6A6' },
    address: { line: 'D.No 5-7-89, Sample Nagar', village: 'Hanamkonda', district: 'Warangal', state: 'Telangana', pinCode: '506001' },
  },
};
