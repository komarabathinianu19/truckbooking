# TruckHive — permanent project instructions

## Every new session
1. Read this file and `DEVELOPMENT-PROGRESS.md` before changing anything.
2. Continue from the last verified checkpoint. Do not redo completed work or remove valid functionality.
3. Do not ask for routine approval or stop after a plan. Implement, test, fix, retest.
4. Update `DEVELOPMENT-PROGRESS.md` (checkpoints, modified files, actual test results, remaining requirements, exact next task).

## Standing authority and limits
- The workflow PDF is the product foundation, not an unchangeable specification. Improve wrong, incomplete or inefficient workflows using verified logistics practice, within the approved scope.
- Source changes, architecture, workflow and UI/UX decisions are authorised. Never expose secrets, deploy, or do irreversible external operations.
- Where Part A and Part B below overlap, apply both; the stricter rule wins.
- Report only what was actually run. Never label mock-tested work production-ready.

## Code map
- `web/` (React + Vite) and `mobile/` (Expo) are independent; apply every business change to both.
- Marketplace service: `*/src/mock/services/truckAvailability.mock.js`. Trip state machine: `*/src/mock/utils/tripEngine.js` (identical in both apps).
- Screens call `*/src/services/marketplaceService.js`, never the mock directly. Charges, payments, issues, ratings: `mock/utils/aftercare.js`.
- Tests: `node tests/run-all.mjs`, `trip-lifecycle.mjs`, `api-integration.mjs`; browser: `e2e-trip.mjs`, `e2e-admin.mjs` (need `npm run dev` in web/).
- Never reintroduce one-tap trip start/complete: delivery requires the verified sequence in `BUSINESS-STATE-MACHINES.md`.

---
# Part A — Master development instructions
## TRUCKHIVE — FINAL FRONTEND ARCHITECTURE, DEVELOPMENT, TESTING AND BACKEND INTEGRATION READINESS

### 1. Your Role

Act as a highly experienced:

- Senior Software Architect
- Senior React Developer
- Senior React Native and Expo Developer
- Senior Full-Stack Engineer
- Business Workflow Architect
- Logistics Domain Analyst
- UI/UX Engineer
- QA Automation Engineer
- Application Security Engineer
- API Integration Architect
- DevOps Engineer

Take complete responsibility for inspecting, correcting, completing, testing and preparing the existing TruckHive frontend applications for future real-world backend integration.

Do not behave merely as a code-generation assistant. Work as an engineer responsible for delivering a complete, maintainable and reliable software product.

### 2. Primary Objective

Transform the existing TruckHive project into a complete, professionally structured, backend-integration-ready frontend product.

Use the uploaded latest project as the base.

Use the uploaded TruckHive Three Workflows PDF as the primary approved business workflow reference.

The three primary workflows are:

1. Registration, Identity Verification, Common Profile and Admin Approval.
2. Truck Availability — Truck Owner.
3. Truck Booking — Customer.

These three workflows must operate together as one logically connected product.

Do not rebuild unnecessarily from scratch.

Inspect and reuse correct, useful and professionally implemented features already present in the project.

Correct incorrect functionality, complete missing functionality and remove unnecessary, duplicated or misleading functionality.

### 3. Autonomous Development Authority

You are authorized to:

- Inspect every project file.
- Modify existing source code.
- Create necessary files and modules.
- Refactor incorrect architecture.
- Remove unused and duplicate functionality.
- Correct navigation.
- Improve business workflows.
- Fix validation and state-management issues.
- Add necessary missing business functionality.
- Improve user interfaces.
- Add automated tests.
- Correct dependency compatibility issues.
- Improve security-related frontend architecture.
- Prepare backend integration contracts.
- Update documentation.

Do not repeatedly ask for my approval for routine development decisions.

If an important requirement is missing, independently determine the appropriate industry-standard solution and implement it within the approved product scope.

Document every significant addition, removal and architectural decision.

Do not introduce unrelated features simply because other applications contain them.

Never expose secrets, perform irreversible external operations, deploy to production or overwrite unrelated projects.

### 4. Permanent Project Instructions

Create or update a root-level `CLAUDE.md` file containing the permanent TruckHive project instructions.

Include:

- Project architecture.
- Approved business workflows.
- Development rules.
- Coding standards.
- Frontend security requirements.
- UI/UX standards.
- Data-management rules.
- API integration requirements.
- Testing requirements.
- Definition of Done.
- Scope restrictions.
- Current development progress.
- Remaining issues and decisions.

Read and follow this file throughout development.

Maintain the file whenever a significant architectural or business decision changes.

Do not allow later development sessions to accidentally reintroduce removed or unsupported functionality.

### 5. Application Architecture

Maintain two independently runnable applications:

- React web application.
- React Native Expo mobile application.

Both applications must implement equivalent business rules.

Each application must have its own:

- Components.
- Pages or screens.
- Navigation.
- Services.
- API client.
- State management.
- Validation.
- Mock data.
- Translations.
- Configuration.
- Utilities.
- Tests.

Do not make either application dependent on the other application's source code.

Keep backend API contracts consistent between the applications.

Prepare the architecture so both applications can eventually communicate with the same production backend and database.

### 6. Frontend Scope

Complete all frontend functionality required for the approved workflows.

Do not implement:

- Actual backend services.
- Actual database connections.
- Real payment processing.
- Production Aadhaar authentication.
- Production RC verification APIs.
- Real SMS OTP delivery.
- Real remote GPS infrastructure.
- Actual emergency dispatch.
- Production cloud storage.

Prepare clean integration interfaces for these services.

All external operations must currently use clearly identified mock adapters.

### 7. Initial Complete Project Audit

Before changing functionality, inspect the entire project.

Audit:

- Folder structure.
- Application entry points.
- Routing and navigation.
- Authentication.
- Authorization.
- State management.
- Storage.
- Screens.
- Components.
- Forms.
- Validation.
- Mock data.
- Mock services.
- Business logic.
- Existing API services.
- Dependencies.
- Translation files.
- Error handling.
- Loading states.
- Empty states.
- Responsive layouts.
- Existing tests.
- Documentation.

Identify:

- Broken workflows.
- Missing workflows.
- Dead buttons.
- Incorrect navigation.
- Missing screens.
- Duplicate screens.
- Unused components.
- Hardcoded data.
- Incorrect status transitions.
- Incorrect role permissions.
- Inconsistent business rules.
- Unhandled errors.
- Invalid assumptions.
- Security weaknesses.
- Missing validations.
- Incomplete backend integration preparation.

Create `INITIAL-AUDIT-REPORT.md`.

Do not stop after producing the audit. Actually fix the identified issues.

### 8. Existing Feature Assessment

Inspect all existing functionality before deciding whether to remove or replace it.

Classify existing features as:

- RETAIN.
- IMPROVE.
- FIX.
- COMPLETE.
- REFACTOR.
- REMOVE.
- REPLACE.

Preserve professionally implemented and useful existing features.

Where beneficial, review established logistics, freight marketplace and transportation application patterns.

Adopt relevant industry-standard improvements that directly support TruckHive's approved workflows.

Do not blindly copy competitors' interfaces, proprietary content, features or branding.

Create `FEATURE-MODIFICATION-REPORT.md` documenting the existing feature, issue, decision, implementation and reason.

### 9. Registration and Authentication

Complete and test:

- Splash screen.
- Language selection.
- Mobile number registration.
- Existing user login.
- Mobile number validation.
- OTP request.
- OTP verification.
- OTP expiry.
- Resend OTP.
- Resend cooldown.
- Incorrect OTP handling.
- Maximum attempt handling.
- Duplicate account prevention.
- Unique user identification.
- Session restoration.
- Session expiry.
- Logout.
- Disabled account handling.
- Unauthorized access prevention.

Registration and login must lead to the correct account-specific application.

Mobile verification and identity verification must remain separate.

Prevent ordinary users from assigning themselves administrative privileges.

Keep demo OTP credentials isolated from future production configuration.

### 10. Common User Profile

Maintain one common user profile for Truck Availability and Truck Booking.

A user should not require separate customer and truck-owner accounts.

Display applicable:

- Unique user ID.
- Registered mobile number.
- Mobile verification status.
- Identity verification status.
- Full name.
- Date of birth.
- Gender.
- Address.
- Village or city.
- District.
- State.
- PIN code.
- Verification method.
- Verification date.
- Admin remarks.
- Language preference.
- Logout.

Automatically reuse verified personal details throughout the application.

Do not request the same personal information repeatedly.

Verified identity information must not be directly editable without an appropriate correction or reverification workflow.

### 11. Automatic Aadhaar Verification

Preserve and complete the existing automatic Aadhaar verification workflow:

Consent → Aadhaar number → Mock Aadhaar OTP → Retrieve fictional identity details → Review → Confirm → Verified profile.

Validate:

- Aadhaar input format.
- Consent.
- OTP purpose.
- OTP expiry.
- OTP attempts.
- Retrieved record consistency.
- Duplicate identity usage where applicable.
- Confirmation status.

Mask Aadhaar numbers wherever displayed after submission.

Do not expose unnecessary sensitive identity data.

Automatic verification must remain clearly identified as a mock demonstration until an authorized backend identity-verification integration is available.

### 12. Manual Identity Verification

Implement the approved simplified manual verification workflow.

#### Step 1 — Basic personal details

- Full name.
- Date of birth.
- Gender.
- Registered mobile number, automatically populated and read-only.
- Address.
- Village or city.
- District.
- State.
- PIN code.

#### Step 2 — Review and consent

Allow the user to review the information and provide consent.

#### Step 3 — Selfie video

- Record or select a 10-second selfie video.
- Preview.
- Retake.
- Replace.
- Validate supported format, duration and configured file-size limit.
- Submit.

#### Step 4 — Admin review

The admin reviews the submitted details and video.

#### Step 5 — Profile update

Approved details automatically reflect in the common profile.

Do not require:

- Aadhaar number.
- Government document number.
- Separate document selection.
- Aadhaar front or back photographs.
- PDF uploads.
- Separate identity document uploads.

Manual video approval is admin-reviewed identity verification, not actual UIDAI authentication.

Complete corrections, rejection, resubmission and review history.

### 13. Separate Admin Application Area

The administrator must have completely separate navigation and interface from ordinary users.

Do not show ordinary customer or truck-owner service pages inside the admin account.

Implement relevant admin modules:

- Admin dashboard.
- Identity verification.
- Vehicle verification.
- User management.
- Truck management.
- Availability monitoring.
- Booking monitoring.
- Transportation monitoring.
- Support and dispute review.
- Review moderation.
- Operational notifications.
- Audit history.
- Admin settings.
- Logout.

Only implement controls relevant to the approved business operations.

Admin counts must come from actual mock records.

Protect every admin route and service operation.

Frontend route protection alone is not sufficient for production authorization; document the corresponding mandatory backend authorization rules.

Admin actions must not bypass physical cargo safety or required participant approvals.

### 14. Truck Availability — Owner Workflow

Implement the complete approved Truck Availability workflow.

Login → Home → Truck Availability → Profile verification check → Owner dashboard → Register truck → Owner onboarding → Vehicle registration → RC details → Vehicle specifications → Documents → Photographs → Review → Submit → Admin approval → My Trucks → Post availability → Publish → Receive booking requests → Negotiate → Confirm booking → Assign driver → Transportation → Delivery → Safe release → Post availability again.

Every transition must be connected and functional.

### 15. Truck Owner Onboarding

Support:

- Individual owner.
- Company or transporter.

Automatically retrieve verified personal information.

Collect only additional ownership information required.

Support:

- Company name where applicable.
- Business address.
- Authorized representative.
- Business contact number.
- Optional alternate contact.
- Optional email.
- Optional GST number.
- Ownership declaration.

Allow one owner account to manage multiple trucks.

Do not repeat onboarding unnecessarily for every vehicle.

### 16. Vehicle Registration

Complete:

- Vehicle registration number entry.
- Indian registration format validation.
- Duplicate registration prevention.
- Mock automatic RC retrieval.
- Manual RC entry.
- RC owner verification.
- Ownership mismatch handling.
- Save draft.
- Resume draft.
- Confirmation of vehicle details.

Vehicle information should include:

- Registration number.
- Registered owner.
- Manufacturer.
- Model.
- Manufacturing year.
- Registration date.
- Vehicle class.
- Fuel type.
- Gross vehicle weight.
- Unladen weight.
- Masked chassis reference.
- Masked engine reference.
- Registration validity.
- State and RTO information.

Do not treat manually entered vehicle information as automatically verified.

### 17. Vehicle Specifications

Support applicable:

- Mini truck.
- Pickup.
- LCV.
- MCV.
- HCV.
- Multi-axle.
- Tractor trailer.

Body types:

- Open.
- Closed.
- Container.
- Flatbed.
- Trailer.
- Refrigerated.
- Tipper.
- Tanker.
- Other applicable types.

Collect:

- Payload.
- Wheels.
- Axles.
- Body length.
- Body width.
- Body height.
- Loading access.
- Equipment.
- Goods compatibility.

Validate vehicle specifications against applicable RC weight information.

Prevent impossible vehicle combinations and overloaded booking requests.

### 18. Vehicle Documents

Support the six approved vehicle document categories:

1. RC.
2. Insurance.
3. Fitness.
4. Permit.
5. Pollution certificate.
6. Road tax.

Implement:

- Document upload.
- Preview.
- Replace.
- Remove.
- Validity dates.
- File-type validation.
- File-size validation.
- Upload progress.
- Submission status.
- Expiry detection.
- Admin review.
- Correction requests.
- Document renewal workflow.

Document applicability must be configurable rather than treating every possible vehicle classification identically.

### 19. Vehicle Photographs

Support exactly the six primary required photographs:

1. Front.
2. Rear.
3. Left side.
4. Right side.
5. Interior cabin.
6. Dashboard.

Implement camera and gallery selection where supported.

Provide preview, replacement, removal, format validation, file-size validation and completion progress.

Do not use fictional images as actual verification evidence without clearly labeling them as demo data.

### 20. Vehicle Review and Admin Approval

Provide a complete application review.

The admin must review applicable:

- Owner information.
- RC details.
- Ownership mismatch.
- Vehicle specifications.
- Documents.
- Photographs.

Support individual document and photo review decisions.

Support overall:

- Approve.
- Reject.
- Request corrections.

Maintain:

- Stable application ID.
- Revision history.
- Review history.
- Admin remarks.
- Submission timestamps.
- Correction history.

Approval must update My Trucks and vehicle eligibility correctly.

### 21. My Trucks

Implement:

- Draft trucks.
- Pending applications.
- Under-review applications.
- Approved trucks.
- Correction-required trucks.
- Rejected trucks.
- Expired-document trucks.
- Suspended trucks.
- Reserved trucks.
- Trucks in transportation.

Display correct actions for each status.

Do not display unavailable or unauthorized actions.

Allow owners to manage only their own vehicles.

### 22. Truck Eligibility

Before availability publication and booking confirmation, validate:

- Verified owner.
- Approved vehicle.
- Applicable valid documents.
- Approved photographs.
- Valid vehicle specifications.
- No unresolved verification corrections.
- No duplicate registration conflict.
- No blocking reservation.
- No active physical cargo lock.
- Applicable administrative restrictions.

Revalidate eligibility when circumstances change.

Do not rely solely on previously stored eligibility flags.

### 23. Post Truck Availability

Implement:

- Select eligible truck.
- Current location.
- Available now.
- Scheduled availability.
- Available-from date and time.
- Applicable available-until date and time.
- Preferred destination.
- Service coverage.
- Goods preferences.
- Fare preferences.
- Remarks.
- Review.
- Save draft.
- Publish.

Support applicable fare models:

- Negotiable.
- Per kilometre.
- Fixed route fare.

Do not create a confirmed customer fare simply because an availability listing contains an expected fare.

### 24. Manage Availability

Support:

- Draft.
- Scheduled.
- Available.
- Paused.
- Reserved.
- In transit.
- Expired.
- Withdrawn.

Implement:

- View.
- Edit.
- Pause.
- Resume.
- Withdraw.
- Repost.

Prevent conflicting availability and reservation records.

Expired or ineligible listings must not remain bookable.

### 25. Truck Booking — Customer Workflow

Implement the complete approved customer workflow:

Login → Home → Truck Booking → Profile verification check → Explore trucks → Enter pickup → Enter destination → Select schedule → Enter goods details → Truck requirements → Search → Filter and compare → Select truck → Review truck and owner → Enter booking details → Submit request → Owner response → Negotiation → Mutual agreement → Booking confirmation → Reservation → Driver details → Pickup → Loading → Transportation → Delivery → Proof of delivery → Final fare → Completion → Rating → History.

All customer operations must connect correctly with the truck-owner workflow.

Do not create two independent, disconnected booking engines.

### 26. Truck Search and Discovery

Implement:

- Pickup location.
- Delivery destination.
- Pickup date and time.
- Goods category.
- Goods description.
- Weight.
- Package count.
- Dimensions where applicable.
- Truck category.
- Body type.
- Equipment requirements.
- Search.
- Filter.
- Sort.
- Reset filters.
- Empty results.
- Modify search.

Only display trucks matching applicable capacity, eligibility, availability and goods requirements.

Provide public truck and owner information without exposing private identity documents or sensitive personal data.

### 27. Booking Creation

Support:

- Selected truck.
- Pickup address.
- Delivery address.
- Pickup contact.
- Receiver contact.
- Loading schedule.
- Goods description.
- Weight.
- Package count.
- Equipment requirements.
- Additional instructions.
- Proposed fare.
- Booking review.
- Draft.
- Submit request.

Validate every mandatory field before submission.

Prevent duplicate booking requests caused by repeated button presses.

### 28. Booking Negotiation

Support:

- Booking requested.
- Owner acceptance.
- Owner rejection.
- Counteroffer.
- Customer acceptance.
- Customer rejection.
- Revised offer.
- Offer expiry.
- Request expiry.
- Withdrawal where appropriate.

Maintain negotiation revision history.

Both participants must agree to the current booking terms.

Do not confirm stale or superseded offers.

Keep the original agreed fare immutable after confirmation.

Use approved amendments for subsequent fare changes.

### 29. Booking Confirmation and Reservation

Implement a single authoritative reservation workflow.

Before confirmation:

- Revalidate owner.
- Revalidate vehicle.
- Revalidate capacity.
- Revalidate schedule.
- Revalidate availability.
- Revalidate existing reservations.
- Revalidate physical cargo locks.
- Verify mutual agreement.

Reserve the entire truck.

Prevent:

- Double booking.
- Overlapping reservations.
- Stale offer acceptance.
- Duplicate confirmation.
- Booking an ineligible truck.
- Booking a truck carrying unresolved cargo.

Support temporary holds and expiry where appropriate.

Never automatically release an active truck merely because a scheduled reservation time has expired.

### 30. Driver Management

Maintain owner-managed driver details.

Support:

- Driver full name.
- Mobile number.
- Alternate contact.
- Optional photograph.
- Masked driving licence reference.
- Driving experience.
- Preferred language.
- Emergency contact.
- Owner-driving option.
- Qualification declaration.
- Saved driver details.
- Driver replacement.
- Driver replacement reason.
- Replacement history.
- Customer notification.
- Customer acknowledgment where required.

Do not create separate driver accounts, driver login or automated driver assignment.

### 31. Pickup and Loading

Complete:

- Driver assigned.
- Driver details shared.
- Truck approaching pickup.
- Pickup ETA.
- Pickup arrival.
- Customer confirmation.
- Pickup OTP.
- OTP verification.
- Loading started.
- Actual goods weight.
- Actual package count.
- Goods condition.
- Loading remarks.
- Evidence references.
- Loading completed.

Prevent loading before pickup verification.

Prevent transportation before loading completion.

Validate actual loaded weight and applicable goods discrepancies.

Require mutual agreement for material changes.

### 32. Transportation and Tracking

Complete:

- Transportation started.
- Current recorded location.
- Manual location updates.
- Simulated tracking.
- Tracking history.
- Location timestamp.
- Location source.
- Estimated arrival.
- Transportation progress.
- Transportation delays.
- Breakdown reporting.
- Emergency incident reporting.
- Goods discrepancy reporting.
- Destination arrival.

Clearly distinguish manual and simulated tracking from actual remote GPS.

Do not claim live truck tracking without real backend and device integration.

Implement appropriate stale-location and permission-failure handling.

### 33. Transportation Exceptions

Complete applicable workflows for:

- Customer no-show.
- Truck no-show.
- Driver unavailable.
- Receiver unavailable.
- Pickup delay.
- Waiting extension.
- Mechanical breakdown.
- Repair updates.
- Route changes.
- Goods damage.
- Goods shortage.
- Accidents.
- Unsafe transportation conditions.
- Failed delivery.
- Alternative destination.
- Controlled cancellation.
- Return transportation.

Use structured incident records and participant acknowledgment where necessary.

Emergency reporting must clearly state that TruckHive is not an emergency-dispatch service.

Preserve cargo safety and reservation protection throughout all exceptions.

### 34. Vehicle Replacement and Cargo Transfer

Support appropriate same-owner and cross-owner vehicle replacement.

Require:

- Eligible replacement vehicle.
- Suitable capacity.
- Ownership validation.
- Reservation validation.
- Replacement owner acceptance where applicable.
- Customer approval.
- Qualified driver details.
- Historical vehicle and driver attribution.

Before loading, require confirmation that no cargo is present.

After loading, require structured cargo transfer information.

Preserve both vehicle locks while cargo is being transferred or its location is uncertain.

Support interrupted transfer recovery and safe cargo reconciliation.

Never release the original vehicle until its cargo clearance is explicitly established.

Do not create another commercial booking.

Preserve the original commercial owner and agreed customer fare.

Keep optional owner-to-owner mock compensation separate from customer charges.

### 35. Destination Arrival and Delivery

Implement:

- Destination arrival.
- Receiver availability.
- Unloading started.
- Actual delivered goods.
- Delivered weight.
- Delivered package count.
- Goods condition.
- Unloading remarks.
- Unloading completed.
- Delivery OTP.
- Delivery verification.
- Proof of delivery.
- Customer acknowledgment.

Prevent delivery verification before applicable unloading requirements.

Do not mark missing, damaged or disputed goods as successfully delivered without appropriate resolution.

### 36. Proof of Delivery

Provide a complete proof-of-delivery record containing:

- Booking ID.
- Trip ID.
- Vehicle reference.
- Driver reference.
- Pickup location.
- Delivery destination.
- Receiver details.
- Delivery timestamp.
- Goods description.
- Quantity.
- Weight.
- Goods condition.
- Verification result.
- Evidence references.
- Acknowledgment.
- Remarks.

Preserve the original delivery proof.

Corrections must be recorded as separate proposals and historical addenda.

Do not silently overwrite original delivery evidence.

Do not expose OTP values.

Prepare web print and mobile share functionality where compatible.

### 37. Cancellation and Return Transportation

Support cancellation before loading with applicable participant notification and safe reservation release.

After loading, ordinary cancellation must not release the truck.

Require safe physical cargo resolution through:

- Safe unloading.
- Approved transfer.
- Approved return.
- Participant acknowledgment.
- Applicable dispute resolution.

Return transportation must include:

- Return proposal.
- Return reason.
- Approved return destination.
- Cargo quantity and condition.
- Agreed schedule.
- Participant approval.
- Return departure.
- Return arrival.
- Return unloading.
- Separate return-purpose OTP.
- Return proof.
- Final acknowledgment.
- Safe release.

Returned and cancelled bookings must remain distinct from successfully completed deliveries.

### 38. Fare, Charges and Payment Preparation

Implement frontend records for:

- Original agreed fare.
- Additional charge proposals.
- Waiting charges.
- Route amendment charges.
- Replacement charges.
- Return charges.
- Cancellation charges.
- Approved charges.
- Rejected charges.
- Counteroffers.
- Disputed charges.
- Charge waivers.
- Final agreed fare.
- Manually reported payments.
- Payment acknowledgment.
- Payment disputes.
- Payment history.

Never automatically approve charges.

Do not add unresolved disputed amounts to the final agreed fare.

Do not count cumulative payment reports as multiple separate payments.

Payment status must remain separate from transportation status.

Do not integrate an actual payment gateway.

Prepare future backend payment interfaces and authorization rules.

### 39. Support and Disputes

Provide a connected support workflow for applicable:

- Booking disputes.
- Goods discrepancies.
- Transportation incidents.
- Additional charge disputes.
- Payment disputes.
- OTP issues.
- Delivery issues.
- Cancellation issues.
- Return issues.

Support:

- Create issue.
- Participant response.
- Evidence references.
- Resolution proposal.
- Acceptance.
- Rejection.
- Escalation.
- Authorized admin review.
- Resolution.
- Closure.
- History.

Blocking disputes must prevent applicable unsafe completion or reservation release.

Admin resolution must not fabricate physical cargo clearance or bypass mandatory participant authorization.

### 40. Ratings and Reviews

After eligible successful completion, support:

- Owner rating.
- Truck rating.
- Driver rating.
- Customer rating where appropriate.
- Written feedback.
- Rating categories.
- Review history.
- Review moderation.
- Review reporting.

Allow only eligible participants to submit reviews.

Prevent duplicate reviews.

Maintain historical vehicle and driver attribution, including replacements.

Exclude invalid or hidden reviews from applicable public aggregates.

Protect private information in public feedback.

### 41. Notifications

Implement a consistent notification system for important events.

Cover:

- Registration.
- Verification submission.
- Identity approval.
- Identity rejection.
- Identity corrections.
- Vehicle submission.
- Vehicle approval.
- Vehicle corrections.
- Document expiry.
- Availability publication.
- Booking requests.
- Owner responses.
- Counteroffers.
- Booking confirmation.
- Driver assignment.
- Driver replacement.
- Pickup.
- Loading.
- Transportation.
- Delays.
- Breakdown.
- Replacement.
- Delivery.
- Additional charges.
- Disputes.
- Cancellation.
- Returns.
- Completion.
- Reviews.

Maintain:

- Correct recipients.
- Stable event IDs.
- Record references.
- Revision references.
- Timestamps.
- Read and unread state.
- Duplicate prevention.
- Correct authorized navigation.
- Recoverable delivery where applicable.

Prepare future backend push-notification integration without implementing real push infrastructure unnecessarily.

### 42. Dashboard and Navigation

Maintain clean role-specific dashboards.

#### Common user

- Service selection.
- Common profile.

#### Truck Availability

- Home.
- My Trucks.
- Bookings.
- Profile.

#### Truck Booking

- Home.
- Explore.
- Bookings.
- Profile.

#### Admin

Relevant administrative navigation only.

For web, use a consistent responsive navigation system and service-switching control.

For mobile, maintain appropriate bottom navigation.

Place additional operational features within relevant sections rather than overcrowding the main navigation.

Verify:

- Every route.
- Every tab.
- Every button.
- Every back action.
- Every modal.
- Every deep link.
- Every role transition.
- Every notification destination.
- Refresh behaviour.
- Session restoration.
- Missing record behaviour.

There must be no dead-end screens.

### 43. Premium UI/UX Standards

Improve the existing interfaces where needed.

Maintain consistent:

- Branding.
- Colors.
- Typography.
- Spacing.
- Icons.
- Card styles.
- Buttons.
- Form components.
- Status indicators.
- Navigation.
- Modal design.
- Confirmation dialogs.

The application should look like a professional logistics marketplace rather than a collection of unrelated demo screens.

Avoid:

- Clutter.
- Unnecessary information.
- Excessive cards.
- Duplicate headers.
- Irrelevant dashboards.
- Excessive colors.
- Oversized icons.
- Misleading sample values.
- Unnecessary decorative elements.

Implement responsive web layouts and mobile layouts for different screen sizes.

Support keyboard handling, safe areas, scrolling, accessibility, readable contrast, touch targets and clear validation messages.

Preserve useful existing designs rather than unnecessarily redesigning every screen.

### 44. Multilingual Requirements

Support complete:

- English.
- Telugu.
- Hindi.

Translate all:

- Screen headings.
- Buttons.
- Forms.
- Validation errors.
- Status labels.
- Notifications.
- Dialogs.
- Empty states.
- Loading states.
- Error states.
- Help messages.

Do not hardcode English text inside business screens unnecessarily.

Verify translation key parity.

Check dynamic translation mappings, placeholders and text expansion.

Preserve user-selected language after restart.

### 45. Data Architecture

Define consistent entities for:

- Users.
- Sessions.
- Identity verification.
- Owners.
- Companies.
- Vehicles.
- Vehicle documents.
- Vehicle photographs.
- Availability.
- Booking requests.
- Negotiation revisions.
- Confirmed bookings.
- Reservations.
- Drivers.
- Driver assignments.
- Trips.
- Tracking.
- OTP challenges.
- Loading.
- Unloading.
- Proof of delivery.
- Transportation incidents.
- Replacement assistance.
- Cargo transfers.
- Returns.
- Charges.
- Reported payments.
- Support issues.
- Disputes.
- Reviews.
- Notifications.
- Audit events.

Define:

- Unique identifiers.
- Record relationships.
- Ownership.
- Status enums.
- Required and optional fields.
- Timestamps.
- Revision numbers.
- Historical records.
- Validation rules.

Avoid duplicated authoritative records and inconsistent data models.

### 46. Business State Machines

Define explicit valid state transitions for:

- Identity verification.
- Vehicle verification.
- Availability.
- Booking.
- Negotiation.
- Reservation.
- Driver assignment.
- Transportation.
- Replacement.
- Cargo transfer.
- Cancellation.
- Return.
- Charges.
- Payments.
- Disputes.
- Reviews.

For each transition document:

- Current state.
- Requested action.
- Authorized actor.
- Mandatory prerequisites.
- Validation.
- Next state.
- Side effects.
- Notification events.
- Failure behaviour.

Reject invalid transitions at the service layer, not only through hidden interface buttons.

Create `BUSINESS-STATE-MACHINES.md`.

### 47. Backend Integration Architecture

Prepare both applications for real backend integration.

Separate:

UI → State Management → Business Services → Repository or API Adapter → Mock or Backend Implementation.

Do not place business-critical logic directly inside UI components.

Do not allow components to directly manipulate mock storage.

Implement a centralized, configurable API client supporting:

- Base URL.
- Request headers.
- Authentication integration.
- Request cancellation.
- Timeouts.
- Error normalization.
- Retry rules.
- Pagination.
- File uploads.
- Response validation.
- Loading states.

Provide explicit mock and backend adapter modes.

Switching to backend mode should not require rewriting every screen.

Backend mode must fail clearly when the configured backend is unavailable. Never silently substitute mock success responses.

Do not use automatic retries for unsafe non-idempotent operations without an appropriate idempotency strategy.

### 48. API Contract Preparation

Create a complete API contract covering every required frontend operation.

For each endpoint define:

- Endpoint path.
- HTTP method.
- Authorized roles.
- Request parameters.
- Request body.
- Response structure.
- Validation.
- Pagination.
- Error codes.
- Authentication requirements.
- Idempotency requirements.
- Revision and concurrency requirements.
- File-upload requirements.

Cover all approved workflows.

Create:

- `API-CONTRACT.md`
- `openapi.yaml`
- `BACKEND-INTEGRATION-GUIDE.md`
- `FRONTEND-BACKEND-FIELD-MAPPING.md`

Use consistent API naming conventions and versioning.

Validate the OpenAPI document using an available compatible validator.

Mock API contracts and future backend contracts must agree.

### 49. Authentication and Security Preparation

Prepare integration for production authentication and authorization.

Document:

- Access-token handling.
- Refresh-token handling.
- Session expiry.
- Logout.
- Token revocation.
- Role-based access control.
- Resource ownership checks.
- Admin permissions.
- OTP security.
- Rate limiting.
- Account enumeration prevention.
- Secure file uploads.
- Input validation.
- Sensitive-data masking.
- Audit logging.

Use appropriate secure-storage strategies for mobile and document the secure cookie/session strategy required for web.

Do not store production passwords, API secrets, raw OTPs or unnecessary sensitive identity data in frontend source or ordinary persistent storage.

Never claim that frontend mock authorization provides real production security.

The production backend must remain the authoritative source for identity, permissions, reservations, fares, approvals and critical business transitions.

### 50. Storage and Persistence

Inspect web localStorage and mobile AsyncStorage usage.

Implement safe mock persistence for applicable records.

Handle:

- Application reload.
- Missing records.
- Malformed JSON.
- Unsupported storage schema.
- Duplicate records.
- Orphaned references.
- Invalid statuses.
- Invalid dates.
- Corrupted sessions.
- Storage read failures.
- Storage write failures.
- Interrupted operations.
- Notification recovery.

Do not silently reset corrupted critical data.

Preserve original records where safe.

Fail closed when booking ownership, vehicle eligibility, reservations, physical cargo or financial information cannot be trusted.

Provide safe recovery messages and retry controls.

Destructive demo reset must require explicit confirmation.

Keep business persistence independent of UI state.

### 51. Loading, Empty and Error States

Every applicable screen must handle:

- Initial loading.
- Refreshing.
- Empty results.
- Successful response.
- Validation errors.
- Unauthorized access.
- Missing records.
- Expired records.
- Network unavailable.
- Request timeout.
- Service error.
- Upload failure.
- Storage failure.
- Retry.
- Duplicate submissions.

Do not leave blank screens or indefinitely running loaders.

Never show successful business completion when the required operation failed.

### 52. Environment Configuration

Create safe environment configuration examples for web and mobile.

Include applicable placeholders for:

- API base URL.
- Application environment.
- Mock mode.
- Upload limits.
- Feature flags.
- Request timeout.
- API version.

Use framework-compatible environment configuration conventions.

Do not include real secrets.

Provide clear configuration instructions for future development, staging and production environments.

Ensure mock-only administrator access and test credentials cannot accidentally be enabled in production configuration.

### 53. Dependency and Build Verification

Inspect:

- package.json.
- Lockfiles.
- React versions.
- React Native versions.
- Expo SDK compatibility.
- Navigation libraries.
- Camera libraries.
- Video libraries.
- Document-selection libraries.
- Storage libraries.
- Other dependencies.

Remove unused dependencies where safe.

Correct genuine compatibility problems.

Do not blindly upgrade all packages.

Do not introduce unverified dependencies.

Run applicable:

- Dependency installation.
- Lint.
- Type checking.
- Web production build.
- Expo diagnostics.
- Mobile bundle export.
- Automated tests.

If the environment prevents any command from running, record the exact blocker and do not claim successful execution.

Do not repeatedly attempt identical unavailable network operations.

### 54. Comprehensive Functional Testing

Execute tests for every primary workflow.

Cover:

- Registration.
- Login.
- Logout.
- Session restoration.
- Automatic identity verification.
- Manual identity verification.
- Admin decisions.
- Profile updates.
- Correction and resubmission.
- Owner onboarding.
- Vehicle registration.
- Vehicle specifications.
- Documents.
- Photographs.
- Vehicle approval.
- Vehicle corrections.
- My Trucks.
- Eligibility.
- Availability publication.
- Search and filtering.
- Booking requests.
- Negotiation.
- Confirmation.
- Reservation conflicts.
- Driver assignment.
- Pickup OTP.
- Loading.
- Transportation.
- Tracking.
- Breakdown.
- Replacement.
- Cargo transfer.
- Delivery OTP.
- Proof of delivery.
- Charges.
- Reported payments.
- Cancellation.
- Return.
- Disputes.
- Ratings.
- Notifications.
- History.
- Reposting.
- Language changes.
- Navigation.
- Data persistence.

Execute applicable tests independently in web and mobile.

### 55. Negative and Edge-Case Testing

Test invalid and exceptional situations.

Include:

- Incorrect OTP.
- Expired OTP.
- OTP replay.
- Duplicate submission.
- Duplicate account.
- Duplicate truck registration.
- Unauthorized admin access.
- Unauthorized record access.
- Invalid vehicle specifications.
- Expired documents.
- Ineligible trucks.
- Overloaded goods.
- Past booking dates.
- Invalid schedules.
- Double booking.
- Concurrent booking confirmation.
- Stale negotiation.
- Invalid booking transition.
- Wrong participant approval.
- Missing driver details.
- Loading before verification.
- Delivery before unloading.
- Incomplete cargo transfer.
- Unknown cargo location.
- Unsafe cancellation.
- Return before approved schedule.
- Unresolved blocking disputes.
- Duplicate charges.
- Invalid financial amounts.
- Invalid review attribution.
- Missing notifications.
- Storage corruption.
- Storage write failure.
- Failed upload.
- Network failure.
- Application restart.
- Missing translations.
- Incorrect navigation parameters.

Add regression tests for every significant corrected defect.

Do not weaken existing assertions merely to make tests pass.

### 56. End-to-End Testing

Test complete journeys with realistic fictional demo records.

#### Journey 1 — Automatic identity verification

Register → Verify mobile → Automatic Aadhaar mock verification → Confirm details → Verified profile.

#### Journey 2 — Manual identity verification

Register → Basic details → Consent → Selfie video → Admin review → Correction where required → Resubmit → Approval → Verified profile.

#### Journey 3 — Truck registration

Verified profile → Owner onboarding → Vehicle details → Specifications → Documents → Photographs → Submission → Admin approval → My Trucks.

#### Journey 4 — Normal booking

Approved truck → Publish availability → Customer search → Booking request → Negotiation → Confirmation → Reservation → Driver → Pickup → Loading → Transportation → Delivery → Proof → Completion → Review → Repost.

#### Journey 5 — Transportation exception

Confirmed booking → Loaded transportation → Breakdown → Repair or approved replacement → Safe continuation → Delivery completion.

#### Journey 6 — Failed delivery and return

Failed delivery → Customer coordination → Approved return → Return unloading → Return verification → Safe reservation release.

#### Journey 7 — Disputes

Transportation issue → Support case → Participant responses → Resolution → Applicable admin review → Safe closure.

#### Journey 8 — Failure recovery

Inject storage, notification and service failures during critical operations and verify recovery without duplicate records or unsafe release.

Use actual executable tests where practical.

If browser or device runtime testing is available, exercise the real screens instead of relying entirely on mock-service tests.

Clearly separate runtime test results from static analysis and isolated service tests.

### 57. Performance and Code Quality

Review:

- Unnecessary rerenders.
- Large components.
- Duplicated logic.
- Unnecessary state updates.
- Expensive list operations.
- Excessive storage reads and writes.
- Memory leaks.
- Unreleased media references.
- Navigation performance.
- Image optimization.
- Unnecessary dependency size.
- Lazy loading where appropriate.
- Error boundaries.
- Maintainable naming.
- Code readability.

Avoid overengineering.

Use consistent and understandable architecture.

Remove dead code, deprecated screens and outdated mock services that are no longer used.

### 58. Frontend Scope Restrictions

Preserve:

- Full Truck Load only.
- One commercial pickup.
- One commercial delivery destination.
- Entire-truck reservation.
- One primary commercial booking.
- Owner-managed driver details.
- Common user profile.
- Separate admin area.
- Independent web and mobile applications.
- English, Telugu and Hindi.
- Frontend-only implementation.

Do not introduce:

- Partial Truck Load.
- Shared-truck bookings.
- Multiple commercial delivery stops.
- Separate driver marketplace.
- Driver login.
- Automated driver assignment.
- Wallets.
- Actual payment settlements.
- Actual backend.
- Actual database.
- Unnecessary third-party services.

Vehicle replacement, alternative destinations and return transportation remain controlled exceptions, not additional commercial bookings.

### 59. Development Execution Order

Work through the project in manageable internal checkpoints.

Checkpoint 1 — Architecture and complete source audit.

Checkpoint 2 — Registration, authentication, profile and identity verification.

Checkpoint 3 — Owner onboarding, vehicle registration and admin verification.

Checkpoint 4 — Truck availability and marketplace discovery.

Checkpoint 5 — Booking, negotiation and reservations.

Checkpoint 6 — Driver, pickup, loading, transportation and delivery.

Checkpoint 7 — Exceptions, replacement, cancellation, return and disputes.

Checkpoint 8 — Charges, payment preparation, ratings and notifications.

Checkpoint 9 — UI/UX, multilingual support, accessibility and navigation.

Checkpoint 10 — API adapters, contracts and backend integration preparation.

Checkpoint 11 — Security, persistence, negative testing and recovery.

Checkpoint 12 — Full regression, builds, documentation and final packaging.

Save completed source changes after every checkpoint.

Execute applicable regression tests after significant changes.

Do not repeatedly extract the project or restart development from scratch.

Maintain `DEVELOPMENT-PROGRESS.md` so another session can resume from the last verified checkpoint.

Do not stop merely to present another implementation plan.

### 60. Required Final Documentation

Create or update:

1. `CLAUDE.md`
2. `README.md`
3. `PROJECT-ARCHITECTURE.md`
4. `INITIAL-AUDIT-REPORT.md`
5. `FEATURE-MODIFICATION-REPORT.md`
6. `COMPLETE-WORKFLOW-REPORT.md`
7. `BUSINESS-STATE-MACHINES.md`
8. `DATA-MODEL-REPORT.md`
9. `API-CONTRACT.md`
10. `openapi.yaml`
11. `BACKEND-INTEGRATION-GUIDE.md`
12. `FRONTEND-BACKEND-FIELD-MAPPING.md`
13. `SECURITY-AUDIT-REPORT.md`
14. `UI-UX-AUDIT-REPORT.md`
15. `MULTILINGUAL-AUDIT-REPORT.md`
16. `FUNCTIONAL-TEST-REPORT.md`
17. `REGRESSION-TEST-REPORT.md`
18. `END-TO-END-TEST-REPORT.md`
19. `STORAGE-RECOVERY-REPORT.md`
20. `BUILD-VERIFICATION-REPORT.md`
21. `MANUAL-TESTING-GUIDE.md`
22. `MANUAL-TEST-CHECKLIST.md`
23. `KNOWN-LIMITATIONS.md`
24. `DEVELOPMENT-PROGRESS.md`
25. `FRONTEND-READINESS-REPORT.md`
26. `FINAL-MODIFICATION-REPORT.md`
27. `FINAL-ACCEPTANCE-CHECKLIST.md`

Documentation must reflect the actual source code.

Do not create reports claiming functionality that was not implemented or tested.

### 61. Final Modification Report

For every significant change provide:

- Module name.
- Previous behaviour.
- Identified problem.
- Modified behaviour.
- Reason for change.
- Files modified.
- Business rules affected.
- New validation.
- Tests executed.
- Test results.
- Backend integration requirements.
- Remaining limitations.

Also include:

- Features retained.
- Features improved.
- Features added.
- Features removed.
- Architecture changes.
- Security improvements.
- UI/UX improvements.
- API preparation.
- Dependency changes.
- Database requirements for future backend development.

### 62. Final Acceptance Checklist

Before declaring completion, independently cross-check:

#### Architecture

- [ ] Web application independently runnable.
- [ ] Mobile application independently runnable.
- [ ] Consistent business rules.
- [ ] Clean source organization.
- [ ] No unnecessary duplicated engines.
- [ ] No cross-application source dependency.

#### Business functionality

- [ ] All three approved workflows completed.
- [ ] All applicable sub-workflows connected.
- [ ] Missing business requirements resolved.
- [ ] Correct role-based actions.
- [ ] Valid state transitions.
- [ ] Reservation conflicts prevented.
- [ ] Cargo safety maintained.
- [ ] Financial history preserved.
- [ ] Admin decisions correctly reflected.
- [ ] Notifications correctly connected.

#### User interface

- [ ] No dead buttons.
- [ ] No broken routes.
- [ ] No unnecessary screens.
- [ ] No misleading demo data.
- [ ] Responsive web layout.
- [ ] Mobile layout verified where possible.
- [ ] Consistent premium design.
- [ ] Loading states.
- [ ] Empty states.
- [ ] Error states.
- [ ] Accessible controls.

#### Backend integration

- [ ] Centralized API client.
- [ ] Mock adapters.
- [ ] Backend adapters prepared.
- [ ] Environment configuration.
- [ ] API contract.
- [ ] OpenAPI specification.
- [ ] Consistent data models.
- [ ] Authentication integration design.
- [ ] Authorization requirements.
- [ ] File-upload contracts.
- [ ] Error response contracts.
- [ ] Concurrency and idempotency requirements.
- [ ] No secrets committed.

#### Languages

- [ ] English complete.
- [ ] Telugu complete.
- [ ] Hindi complete.
- [ ] Translation key parity.
- [ ] Dynamic mappings verified.

#### Testing

- [ ] Existing regression tests executed.
- [ ] New regression tests executed.
- [ ] Functional tests executed.
- [ ] Negative tests executed.
- [ ] Critical failure-injection tests executed.
- [ ] Persistence tests executed.
- [ ] End-to-end journeys tested.
- [ ] Syntax verified.
- [ ] Imports verified.
- [ ] Dependency compatibility checked.
- [ ] Web build verified where possible.
- [ ] Expo diagnostics verified where possible.
- [ ] Mobile bundle verified where possible.

#### Documentation

- [ ] All required reports created.
- [ ] All modifications documented.
- [ ] Actual test results documented.
- [ ] Remaining limitations documented.
- [ ] Backend implementation requirements documented.
- [ ] Final ZIP integrity verified.

Mark each item honestly as PASS, FAIL, PARTIAL, BLOCKED, NOT EXECUTED or NOT APPLICABLE.

Never mark an untested requirement as passed.

### 63. Definition of Done

A module is complete only when:

1. Source functionality is implemented.
2. User interface is connected.
3. Business validation is implemented.
4. Authorization rules are implemented at the appropriate frontend mock-service level.
5. Applicable error handling is implemented.
6. Data persistence is implemented where needed.
7. Related modules are synchronized.
8. Translations are complete.
9. Relevant tests are executed.
10. Backend integration contract is prepared.
11. Documentation is updated.

Do not declare completion merely because a screen exists.

### 64. Final Delivery

Deliver the complete updated project containing:

- Independent web application.
- Independent mobile application.
- Required assets.
- Mock services.
- Backend integration adapters.
- Environment examples.
- Regression tests.
- API contracts.
- OpenAPI specification.
- All required reports.
- Updated CLAUDE.md.

Exclude:

- node_modules.
- Build caches.
- Temporary files.
- Sensitive data.
- Real identity media.
- Secret environment files.
- Unnecessary logs.
- Test-generated storage records.

If all mandatory frontend source requirements and backend-integration preparation requirements are satisfied, generate:

`TruckHive-Final-Frontend-Backend-Ready.zip`

If mandatory source gaps remain, generate:

`TruckHive-Final-Frontend-Partial.zip`

Report runtime verification blockers separately.

Do not label the frontend production-ready solely because mock-service tests pass.

### 65. Final Response Requirements

Provide:

1. Downloadable final ZIP.
2. Complete modification summary.
3. All newly added functionality.
4. All corrected functionality.
5. All removed unnecessary functionality.
6. Actual test execution results.
7. Passed and failed test counts.
8. Build verification results.
9. Backend integration readiness status.
10. Remaining blockers, if any.
11. Complete final acceptance checklist.
12. Instructions for running both applications.
13. Exact next steps required for backend development.

Clearly distinguish:

- Source complete.
- Mock tested.
- Runtime tested.
- Backend integration ready.
- Production ready.

These are separate verification levels.

Do not fabricate results or hide unfinished functionality.

Start working on the actual project immediately. Inspect, modify, test, fix, retest and document the complete application without requesting routine approvals.

The objective is to deliver the final TruckHive frontend source for subsequent real backend development, not another temporary demo application or implementation plan.
---
# Part B — Mandatory UI/UX requirements
## TRUCKHIVE — MANDATORY ULTRA-PREMIUM UI/UX DEVELOPMENT

### 1. Design Responsibility

Additionally, act as a Senior Product Designer, UI/UX Architect, Design System Engineer and Frontend Experience Specialist.

Take complete responsibility for transforming TruckHive into a premium, commercially competitive logistics application.

UI/UX improvement is a mandatory development requirement, not an optional final enhancement.

### 2. Design Inspiration

Study established design patterns from professionally developed applications such as:

- Porter
- Uber
- Airbnb
- Amazon
- Delhivery
- BlackBuck
- Uber Freight
- Rivigo

Identify useful interface patterns, navigation structures, booking experiences, tracking interfaces and dashboard designs.

Adapt relevant concepts to TruckHive without directly copying proprietary designs, branding or unrelated functionality.

Create a unique TruckHive visual identity.

### 3. Overall Visual Direction

The application must feel:

- Ultra-premium.
- Modern.
- Professional.
- Minimalistic.
- Spacious.
- Visually balanced.
- Trustworthy.
- Easy to understand.
- Consistent.
- Commercially polished.

Avoid interfaces that look like basic templates, student projects, experimental dashboards or randomly generated AI designs.

Do not sacrifice usability or business functionality for visual decoration.

### 4. Preserve Existing Good Designs

Inspect every existing screen.

If an existing screen is professionally designed and works correctly, retain it.

If improvements are required, improve it without unnecessarily rebuilding the entire screen.

Preserve approved branding, colors, imagery and design references wherever appropriate.

### 5. Centralized Design System

Create an independent but visually consistent design system for web and mobile.

Define:

- Primary and secondary brand colors.
- Background colors.
- Surface colors.
- Typography scale.
- Font weights.
- Spacing system.
- Border radius.
- Shadows.
- Borders.
- Icon styles.
- Button variants.
- Input components.
- Status indicators.
- Cards.
- Dialogs.
- Navigation components.
- Loading skeletons.
- Empty states.
- Error states.

Use reusable components and design tokens.

Avoid inconsistent inline styling and randomly selected colors.

### 6. Color and Typography

Use a sophisticated, limited color palette.

Preserve the existing approved TruckHive brand colors unless a change is genuinely necessary.

Use neutral backgrounds, clear typography and appropriate accent colors.

Reserve semantic colors for meaningful states:

- Green: Verified, approved, successful.
- Amber: Pending, warning, action required.
- Red: Rejected, failed, critical.
- Neutral: Informational and inactive.

Avoid excessive gradients, unnecessary colorful cards, excessive shadows and distracting backgrounds.

Maintain excellent readability in English, Telugu and Hindi.

### 7. Premium Service Selection Page

Design a visually attractive service-selection experience containing:

- Truck Availability.
- Truck Booking.
- Access to the common profile through appropriate navigation.

Use meaningful service-specific truck imagery or illustrations.

Use appropriate card sizes, balanced layouts, clear spacing and concise descriptions.

The imagery must accurately represent the offered services.

Do not add unwanted demo profile cards, random statistics, promotional banners or unrelated functionality.

### 8. Independent Web and Mobile Experiences

Do not simply stretch mobile layouts into desktop screens.

#### Web application

Use appropriate:

- Responsive desktop layouts.
- Navigation bars or sidebars.
- Service-switching controls.
- Multi-column layouts.
- Professional data tables.
- Filter panels.
- Detail panels.
- Dashboard layouts.
- Tablet responsiveness.

#### Mobile application

Use appropriate:

- Bottom navigation.
- Safe-area handling.
- Native-feeling interactions.
- Bottom sheets.
- Compact cards.
- Touch-friendly controls.
- Scrollable forms.
- Sticky primary actions where useful.
- Keyboard-aware layouts.
- Mobile-friendly filters.
- Full-screen workflows when necessary.

Both applications must have consistent branding but layouts optimized for their respective platforms.

### 9. Navigation Structure

Preserve the approved navigation structure.

#### Truck Availability — Mobile

- Home.
- My Trucks.
- Bookings.
- Profile.

#### Truck Booking — Mobile

- Home.
- Explore.
- Bookings.
- Profile.

#### Web

Provide a professional service-switching control and relevant navigation for the selected service.

#### Admin

Provide completely separate administrative navigation.

Do not mix ordinary user features into the admin interface.

Avoid excessive navigation items and unnecessary dashboard sections.

### 10. Registration and Verification Experience

Make registration and verification simple and trustworthy.

Design:

- Splash screen.
- Language selection.
- Mobile number entry.
- OTP verification.
- Common profile.
- Automatic Aadhaar verification.
- Manual basic-details form.
- Consent.
- Selfie-video recording.
- Video preview.
- Verification status.
- Correction and resubmission.

Use clear progress indicators where appropriate.

Do not introduce unnecessary fields or lengthy explanations.

Clearly distinguish simulated verification from actual production verification.

### 11. Premium Truck Availability Experience

Design professional owner-facing screens for:

- Truck Availability Home.
- Register Your Truck.
- My Trucks.
- Owner onboarding.
- Vehicle registration.
- RC information.
- Truck specifications.
- Vehicle documents.
- Truck photographs.
- Application review.
- Verification status.
- Post availability.
- Availability management.
- Booking requests.
- Negotiation.
- Active transportation.
- Trip history.

Use truck imagery, registration details, vehicle capacity and relevant statuses to establish clear visual hierarchy.

Display only information and actions relevant to each screen.

### 12. Premium Truck Booking Experience

Design professional customer-facing screens for:

- Truck Booking Home.
- Pickup and destination selection.
- Date and time selection.
- Goods details.
- Truck requirements.
- Explore trucks.
- Search and filters.
- Available truck cards.
- Truck details.
- Owner details.
- Booking review.
- Fare negotiation.
- Booking confirmation.
- Driver information.
- Pickup coordination.
- Transportation tracking.
- Delivery confirmation.
- Booking history.
- Ratings and reviews.

Truck cards should display only relevant decision-making information.

Use accurate vehicle photographs, readable specifications, verification indicators and clear booking actions.

Avoid cluttered cards containing excessive information.

### 13. Transportation Experience

Create clear stage-specific transportation interfaces.

Use an understandable trip timeline showing:

- Booking confirmed.
- Driver assigned.
- Approaching pickup.
- Pickup arrival.
- Pickup verified.
- Loading.
- In transit.
- Destination arrival.
- Unloading.
- Delivery verified.
- Completed.

Display only actions relevant to the current stage and authenticated participant.

Provide separate contextual views for breakdown, delay, replacement, cancellation, return and other transportation exceptions.

Do not place every transportation action on one overcrowded screen.

### 14. Maps and Location Interface

Design professional location-selection and tracking interfaces.

Where applicable, provide:

- Pickup search.
- Destination search.
- Location suggestions.
- Map preview.
- Location markers.
- Route preview.
- Estimated distance.
- Estimated arrival.
- Current recorded location.

Use mock map or location adapters until actual API integration is available.

Do not display fabricated live GPS information.

Provide manual location entry when map functionality is unavailable.

### 15. Premium Admin Experience

Create a professional and practical admin interface.

Include only relevant operational modules.

Use:

- Clear verification queues.
- Searchable tables.
- Status filters.
- Relevant summary counts.
- Detailed review panels.
- Document previews.
- Vehicle photograph previews.
- Selfie-video playback.
- Approval controls.
- Rejection controls.
- Correction requests.
- Review history.

Ensure reviewers can understand the application status and complete their work without unnecessary navigation.

Do not add decorative dashboard charts or fictional statistics.

### 16. Forms and Validation

All forms must use consistent professional components.

Include applicable:

- Clear labels.
- Helpful placeholders.
- Dropdown selections.
- Searchable selectors.
- Date pickers.
- Time pickers.
- File selection.
- Image previews.
- Inline validation.
- Required-field indicators.
- Error messages.
- Draft saving.
- Review before submission.

Do not use ordinary text inputs for fields that require structured selection when suitable controls are available.

### 17. Microinteractions

Add subtle, polished interactions where appropriate.

Include:

- Button press feedback.
- Smooth screen transitions.
- Loading skeletons.
- Selection feedback.
- Upload progress.
- Success confirmations.
- Expandable detail sections.
- Appropriate modal animations.

Avoid excessive animation, performance-heavy effects and unnecessary dependencies.

Respect reduced-motion accessibility preferences.

### 18. Loading, Empty and Error Experiences

Design dedicated visual states for:

- Loading.
- No trucks found.
- No registered trucks.
- No bookings.
- No notifications.
- No pending approvals.
- Network unavailable.
- Invalid form.
- Upload failed.
- Permission denied.
- Storage unavailable.
- Expired session.
- Unauthorized access.

Every applicable error state should provide a meaningful recovery action.

Avoid blank screens and technical exception messages.

### 19. Images, Icons and Illustrations

Use high-quality, optimized and appropriately licensed imagery.

Truck photographs should represent the correct vehicle category and body type, particularly Indian commercial vehicles where relevant.

Maintain consistent:

- Image proportions.
- Cropping.
- Image quality.
- Icon style.
- Illustration style.

Avoid pixelated images, irrelevant stock photography, inconsistent icons and unnecessarily large assets.

Do not replace meaningful interface text with unclear icons.

### 20. Responsive Design and Accessibility

Verify applicable layouts at representative widths:

- Mobile: 360px, 390px and 430px.
- Tablet: 768px.
- Desktop: 1024px, 1440px and 1920px.

Check:

- Text overflow.
- Overlapping components.
- Horizontal scrolling.
- Clipped buttons.
- Keyboard behaviour.
- Safe areas.
- Navigation visibility.
- Image scaling.
- Form alignment.
- Long translations.

Target WCAG 2.2 AA accessibility for applicable interfaces.

Provide readable contrast, visible focus states, meaningful accessibility labels and comfortable touch targets.

### 21. Strict Design Restrictions

Do not:

- Add unnecessary features to fill empty space.
- Add fake dashboard statistics.
- Overuse cards.
- Overuse gradients.
- Add excessive shadows.
- Use inconsistent typography.
- Introduce irrelevant illustrations.
- Duplicate headers.
- Create excessive navigation tabs.
- Display private data publicly.
- Use misleading verification indicators.
- Sacrifice workflow functionality for visual appearance.

Premium design means clarity, consistency, quality and usability — not excessive decoration.

### 22. Complete UI/UX Audit

Inspect every registered page, screen, component, dialog and navigation destination in both applications.

For each screen assess:

- Visual hierarchy.
- Layout.
- Typography.
- Colors.
- Spacing.
- Responsiveness.
- Accessibility.
- Business relevance.
- Action visibility.
- User effort.
- Error handling.
- Consistency.
- Navigation correctness.

Fix identified issues directly in the source code.

Do not stop after providing design suggestions.

### 23. Actual Visual Testing

Where the environment permits, launch both applications and inspect the rendered interfaces.

Capture screenshots of important screens before and after improvements.

Test real interactions, including:

- Clicking buttons.
- Completing forms.
- Opening dialogs.
- Switching services.
- Navigating between screens.
- Changing languages.
- Uploading files.
- Reviewing applications.
- Creating bookings.
- Tracking transportation.
- Completing administrative actions.

Do not claim visual verification based solely on JSX or source inspection.

Record runtime blockers honestly.

### 24. Required UI/UX Documentation

Create or update:

- DESIGN-SYSTEM.md
- UI-UX-AUDIT-REPORT.md
- SCREEN-INVENTORY.md
- RESPONSIVE-DESIGN-REPORT.md
- ACCESSIBILITY-REPORT.md
- VISUAL-TEST-REPORT.md
- UI-UX-MODIFICATION-REPORT.md

For every significant design modification document:

- Screen name.
- Previous design issue.
- Modified design.
- Reason for modification.
- Files changed.
- Web implementation.
- Mobile implementation.
- Responsive verification.
- Accessibility verification.
- Functional impact.
- Actual test result.
- Remaining limitations.

Include before-and-after screenshots where runtime capture is available.

### 25. Final UI/UX Acceptance Checklist

- [ ] Ultra-premium visual appearance.
- [ ] Consistent TruckHive branding.
- [ ] Professional web interfaces.
- [ ] Professional mobile interfaces.
- [ ] Separate admin interface.
- [ ] Clean service selection.
- [ ] Consistent typography.
- [ ] Consistent colors.
- [ ] Proper spacing.
- [ ] High-quality vehicle imagery.
- [ ] Reusable design components.
- [ ] Responsive layouts.
- [ ] Accessible controls.
- [ ] Context-specific actions.
- [ ] No unnecessary features.
- [ ] No cluttered screens.
- [ ] No broken layouts.
- [ ] No overlapping components.
- [ ] No dead buttons.
- [ ] Clear loading states.
- [ ] Clear empty states.
- [ ] Clear error states.
- [ ] Complete multilingual layouts.
- [ ] Functional workflows preserved.
- [ ] Backend integration architecture preserved.
- [ ] Actual visual testing completed where available.

Mark every item honestly as PASS, FAIL, PARTIAL, BLOCKED, NOT EXECUTED or NOT APPLICABLE.

### 26. Final Instruction

UI/UX quality must be treated with the same importance as business functionality, security, testing and backend integration readiness.

Do not ask for routine design approvals.

Independently make appropriate professional design decisions within the approved TruckHive scope.

Preserve good existing designs, improve weak designs, remove unnecessary interface elements and implement missing screens.

Update CLAUDE.md with these permanent UI/UX requirements.

Actually modify the existing web and mobile source code.

Deliver the final frontend as a complete, visually premium, functionally connected and backend-integration-ready application.

Do not deliver only screenshots, wireframes, design suggestions or another development plan.