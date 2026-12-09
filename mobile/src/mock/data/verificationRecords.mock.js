// Admin-visible verification records are persisted under mockConfig.keys.verificationRecords.
// Shape of one record (created on successful automatic verification):
export const verificationRecordExample = {
  verificationId: 'KYC_AUTO_001', userId: 'USR000001', fullName: 'Ravi Kumar Demo', mobileNumber: '+919999999999',
  method: 'AUTOMATIC_AADHAAR', status: 'VERIFIED', approvalType: 'AUTOMATIC', identitySource: 'MOCK_AADHAAR',
  maskedAadhaar: 'XXXX XXXX 1234', authenticationReference: 'DEMO_AUTH_001', consentAccepted: true, consentVersion: '1.0',
  consentAt: 'ISO-timestamp', verifiedAt: 'ISO-timestamp', adminVisible: true, demoMode: true,
};
export const seedVerificationRecords = [];
