
// Ordinary customer accounts are now managed
// by Spring Boot and MySQL.
//
// Do not preload legacy customer accounts.

export const seedUsers = [];

// Reserved fictional reviewer account.
// Available only through the development
// reviewer authentication workflow.

export const demoAdmin = Object.freeze({

  id: 'MOCK_ADMIN_001',

  mobileNumber: '+919000000001',

  mobileVerified: true,

  fullName: 'Demo Reviewer',

  accountStatus: 'ACTIVE',

  profileVerificationStatus: 'NOT_VERIFIED',

  roles: Object.freeze(['MOCK_ADMIN'])

});

// Preserve existing reviewer authorization.

export const isMockAdmin = u =>

  !!u &&

  u.id === demoAdmin.id &&

  u.mobileNumber === demoAdmin.mobileNumber &&

  u.accountStatus === 'ACTIVE' &&

  Array.isArray(u.roles) &&

  u.roles.includes('MOCK_ADMIN');
