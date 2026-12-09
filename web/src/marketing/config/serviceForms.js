// One config per service. The DynamicForm renders these, so adding a question = adding a field here.
// Field types: text | number | select | segmented | date | textarea | files
const TRUCK_TYPES = ['Mini truck (up to 1.5 t)', 'Open body', 'Closed container', 'Flatbed / trailer', 'Tipper', 'Tanker', 'Refrigerated'];
const reg = /^[A-Z]{2}\d{1,2}[A-Z]{0,3}\d{4}$/;
const dl = /^[A-Z]{2}\d{2}\d{11}$/;

// Document upload field: a photo or PDF, grouped under a "Documents" heading in the form and the review.
// Edit the lists below to change which documents each service asks for.
const doc = (name, label, o = {}) => ({ name, label, type: 'files', docs: true, section: 'Documents', accept: 'image/*,application/pdf', max: 1, required: true, hint: 'Photo or PDF, up to 5 MB.', ...o });

// Booking request for a truck the customer picked from the Available trucks list. The truck type comes from the truck.
export const BOOKING_FORM = {
  title: 'Booking details',
  intro: 'Tell us what you need to move.',
  fields: [
    { name: 'name', label: 'Your name', type: 'text', required: true, autoComplete: 'name' },
    { name: 'pickup', label: 'Pickup location', type: 'text', required: true, placeholder: 'Area, city' },
    { name: 'delivery', label: 'Destination', type: 'text', required: true, placeholder: 'Area, city' },
    { name: 'goods', label: 'Goods details', type: 'textarea', required: true, placeholder: 'What are you sending? Packing, fragile items, etc.' },
    { name: 'weight', label: 'Weight', type: 'number', unit: 'tonnes', required: true, min: 0.1, step: 0.1 },
    { name: 'distanceKm', label: 'Distance from pickup to destination', type: 'number', unit: 'km', required: true, min: 1, step: 1, hint: 'The total is the truck\'s price per km multiplied by this distance.' },
    { name: 'pickupDate', label: 'Pickup date', type: 'date', required: true, minToday: true },
    { name: 'pickupTime', label: 'Pickup time', type: 'time', required: true },
  ],
};

export const TRUCK_TYPE_OPTIONS = TRUCK_TYPES;

export const SERVICE_FORMS = {
  'truck-booking': {
    title: 'Booking details',
    intro: 'Tell us what you need to move.',
    fields: [
      { name: 'name', label: 'Your name', type: 'text', required: true, autoComplete: 'name' },
      { name: 'pickup', label: 'Pickup location', type: 'text', required: true, placeholder: 'Area, city' },
      { name: 'delivery', label: 'Destination', type: 'text', required: true, placeholder: 'Area, city' },
      { name: 'goods', label: 'Goods details', type: 'textarea', required: true, placeholder: 'What are you sending? Packing, fragile items, etc.' },
      { name: 'weight', label: 'Weight', type: 'number', unit: 'tonnes', required: true, min: 0.1, step: 0.1 },
      { name: 'truckType', label: 'Truck type', type: 'select', options: TRUCK_TYPES, required: true },
      { name: 'pickupDate', label: 'Pickup date', type: 'date', required: true, minToday: true },
      { name: 'pickupTime', label: 'Pickup time', type: 'time', required: true },
    ],
  },
  'truck-availability': {
    title: 'Truck details',
    intro: 'Add the truck you want to make available.',
    fields: [
      { name: 'ownerName', label: 'Owner or company name', type: 'text', required: true },
      { name: 'regNo', label: 'Truck registration number', type: 'text', required: true, placeholder: 'TS09AB1234', upper: true, pattern: reg, patternMsg: 'Enter a valid number such as TS09AB1234.' },
      { name: 'truckType', label: 'Truck type', type: 'select', options: TRUCK_TYPES, required: true },
      { name: 'capacity', label: 'Capacity', type: 'number', unit: 'tonnes', required: true, min: 0.5, step: 0.5 },
      { name: 'photos', label: 'Truck photos', type: 'files', required: true, accept: 'image/*', max: 6, hint: 'Add up to 6 photos, 5 MB each. Show the front, sides and load area.' },
      { name: 'location', label: 'Current location', type: 'text', required: true, placeholder: 'Area, city' },
      { name: 'availableFrom', label: 'Availability date', type: 'date', required: true, minToday: true },
      { name: 'price', label: 'Price per km', type: 'number', unit: '₹ per km', required: true, min: 1, step: 0.5, hint: 'Your rate for every kilometre. Charges are based on the distance travelled.' },
      { name: 'permitType', label: 'Permit type', type: 'select', options: ['National permit', 'State permit', 'Local permit'], required: true },
      { name: 'insuranceExpiry', label: 'Insurance valid until', type: 'date', required: true, minToday: true },
      doc('rc', 'Registration certificate (RC)'),
      doc('insurance', 'Insurance certificate'),
      doc('permit', 'Permit'),
      doc('fitness', 'Fitness certificate'),
      doc('puc', 'Pollution certificate (PUC)', { required: false }),
    ],
  },
  'full-load': {
    title: 'Load details',
    intro: 'Describe the full load and the amount you offer. Every truck owner is alerted when you submit.',
    fields: [
      { name: 'company', label: 'Company name', type: 'text', required: true, autoComplete: 'organization' },
      { name: 'contact', label: 'Contact person', type: 'text', required: true, autoComplete: 'name' },
      { name: 'gst', label: 'GST number (optional)', type: 'text', upper: true, placeholder: '36ABCDE1234F1Z5', pattern: /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, patternMsg: 'Enter a valid 15-character GST number or leave it empty.' },
      { name: 'pickup', label: 'Pickup location', type: 'text', required: true, placeholder: 'Area, city' },
      { name: 'delivery', label: 'Destination', type: 'text', required: true, placeholder: 'Area, city' },
      { name: 'goods', label: 'Goods details', type: 'textarea', required: true, placeholder: 'What is the load? Packing, fragile items, etc.' },
      { name: 'weight', label: 'Total weight', type: 'number', unit: 'tonnes', required: true, min: 0.1, step: 0.1 },
      { name: 'truckType', label: 'Truck type needed', type: 'select', options: TRUCK_TYPES, required: true },
      { name: 'pickupDate', label: 'Pickup date', type: 'date', required: true, minToday: true },
      { name: 'amount', label: 'Amount you offer', type: 'number', unit: '₹ for this load', required: true, min: 1 },
      { name: 'priceType', label: 'Price', type: 'segmented', options: ['Fixed', 'Negotiable'], required: true },
      doc('companyProof', 'Company registration or GST certificate'),
    ],
  },
  'driver-recruitment': {
    title: 'Driver profile',
    intro: 'Your licence details help owners trust your profile.',
    fields: [
      { name: 'name', label: 'Your name', type: 'text', required: true, autoComplete: 'name' },
      { name: 'experience', label: 'Driving experience', type: 'number', unit: 'years', required: true, min: 0, step: 1 },
      { name: 'licenceNo', label: 'Driving licence number', type: 'text', required: true, upper: true, placeholder: 'TS0920120012345', pattern: dl, patternMsg: 'Enter the 15-character licence number, for example TS0920120012345.' },
      { name: 'licenceExpiry', label: 'Licence expiry date', type: 'date', required: true, minToday: true },
      { name: 'licenceType', label: 'Licence type', type: 'select', options: ['LMV', 'HMV', 'HGMV', 'HPMV / HTV', 'Transport'], required: true },
      { name: 'location', label: 'Preferred location', type: 'text', required: true, placeholder: 'City or state' },
      { name: 'salary', label: 'Expected salary', type: 'number', unit: '₹ per month', required: true, min: 1 },
      doc('licenceFront', 'Driving licence (front)'),
      doc('licenceBack', 'Driving licence (back)'),
      doc('experienceProof', 'Experience certificate or reference letter', { required: false }),
    ],
  },
  // Hamali workers only confirm who they are and where they are. No documents are needed. The phone number is filled in from login.
  'hamali-recruitment': {
    title: 'Worker details',
    intro: 'Confirm your name, phone number and where you are now. Then you can accept work.',
    fields: [
      { name: 'name', label: 'Your name', type: 'text', required: true, autoComplete: 'name' },
      { name: 'phone', label: 'Contact phone number', type: 'tel', required: true, autoComplete: 'tel', placeholder: '+91 98765 43210', pattern: /^\+?\d{10,13}$/, patternMsg: 'Enter a valid phone number.', hint: 'Check that this is the number we can reach you on. It is shared only with the person whose work you accept.' },
      { name: 'location', label: 'Current location', type: 'text', required: true, placeholder: 'Area, city' },
    ],
  },
  'agent-services': {
    title: 'Agent profile',
    intro: 'We use this to set up your agent account.',
    fields: [
      { name: 'name', label: 'Name or business name', type: 'text', required: true },
      { name: 'agentType', label: 'Agent type', type: 'segmented', options: ['Individual', 'Business'], required: true },
      { name: 'location', label: 'Operating location', type: 'text', required: true, placeholder: 'Areas or cities you cover' },
      { name: 'payment', label: 'Preferred payment method', type: 'segmented', options: ['Bank', 'UPI'], required: true },
      doc('pan', 'PAN card'),
      doc('payProof', 'Bank passbook first page, cancelled cheque or UPI QR'),
      doc('bizReg', 'GST or business registration (businesses)', { required: false }),
    ],
  },
};

export function validateField(field, raw) {
  const value = typeof raw === 'string' ? raw.trim() : raw;
  const empty = field.type === 'files' ? !value || value.length === 0 : value === undefined || value === null || value === '';
  if (empty) return field.required ? 'This field is required.' : '';
  if (field.type === 'number') {
    const n = Number(value);
    if (Number.isNaN(n)) return 'Enter a number.';
    if (field.min !== undefined && n < field.min) return `Must be at least ${field.min}.`;
  }
  if (field.pattern && !field.pattern.test(String(value).replace(/[\s-]/g, '').toUpperCase())) return field.patternMsg || 'Check this value.';
  if (field.minToday && value < new Date().toISOString().slice(0, 10)) return 'Choose today or a later date.';
  return '';
}
