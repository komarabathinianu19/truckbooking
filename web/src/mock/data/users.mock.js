export const seedUsers = [
  { id:'USR000001', mobileNumber:'+919999999999', mobileVerified:true, fullName:null, email:null, profileImage:null,
    accountStatus:'ACTIVE', profileVerificationStatus:'NOT_VERIFIED', roles:[], createdAt:'2025-01-01T00:00:00.000Z', lastLoginAt:null },
];

// Reserved fictional account, never assigned through ordinary registration.
export const demoAdmin = Object.freeze({id:'MOCK_ADMIN_001',mobileNumber:'+919000000001',mobileVerified:true,fullName:'Demo Reviewer',accountStatus:'ACTIVE',profileVerificationStatus:'NOT_VERIFIED',roles:Object.freeze(['MOCK_ADMIN'])});
export const isMockAdmin = u => !!u && u.id===demoAdmin.id && u.mobileNumber===demoAdmin.mobileNumber && u.accountStatus==='ACTIVE' && Array.isArray(u.roles) && u.roles.includes('MOCK_ADMIN');
