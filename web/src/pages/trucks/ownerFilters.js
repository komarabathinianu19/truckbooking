// Presentation-only status grouping. Never changes a request or truck status.
export const bookingGroups=[['all',null],['requests',['REQUESTED','COUNTERED']],['CONFIRMED',['CONFIRMED']],['IN_TRANSIT',['IN_TRANSIT']],['COMPLETED',['COMPLETED']],['closedBookings',['REJECTED','UNAVAILABLE','CANCELLED','RETURNED']]];
export const inGroup=(r,group)=>!group||group.includes(r.status);
export const fleetGroups=['all','APPROVED','PENDING_REVIEW','DRAFT','CORRECTION_REQUIRED','REJECTED'];
