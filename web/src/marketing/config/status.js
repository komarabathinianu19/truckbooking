// KYC and admin approval are tracked separately on purpose.
export const KYC_STATUS = { NOT_STARTED: 'Not started', PENDING: 'Pending', VERIFIED: 'Verified', REJECTED: 'Rejected' };
export const APP_STATUS = { SUBMITTED: 'Submitted', PENDING: 'Pending', APPROVED: 'Approved', REJECTED: 'Rejected' };
export const APP_STATUS_ORDER = [APP_STATUS.SUBMITTED, APP_STATUS.PENDING, APP_STATUS.APPROVED];
