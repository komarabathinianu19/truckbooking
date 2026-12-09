// Each service maps to exactly one role. Roles are separate from each other and from admin.
// A user can hold several roles on one account (one per service they have been approved for).
// NOTE: client-side checks only control what the UI shows. Enforce the same rules in your
// backend / Firestore security rules, and set the `admin` custom claim from a trusted server.
export const ROLES = {
  CUSTOMER: 'customer',
  COMPANY: 'company',
  OWNER: 'owner',
  DRIVER: 'driver',
  WORKER: 'worker',
  AGENT: 'agent',
  ADMIN: 'admin',
};

export const SERVICE_ROLE = {
  'truck-booking': ROLES.CUSTOMER,
  'truck-availability': ROLES.OWNER,
  'full-load': ROLES.COMPANY,
  'driver-recruitment': ROLES.DRIVER,
  'hamali-recruitment': ROLES.WORKER,
  'agent-services': ROLES.AGENT,
};

export const ROLE_LABEL = {
  customer: 'Customer',
  company: 'Company',
  owner: 'Owner / Company',
  driver: 'Driver',
  worker: 'Hamali worker',
  agent: 'Agent',
  admin: 'Admin',
};

// One emoji per role, matched to what the person actually does.
export const ROLE_EMOJI = {
  customer: '🚛',
  company: '📦',
  owner: '🛻',
  driver: '🪪',
  worker: '🦺',
  agent: '🤝',
  admin: '🛡️',
};
