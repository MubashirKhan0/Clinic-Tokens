# Clinic Tokens — Implementation Plan

## 1. Project Overview

Clinic Tokens is a one-day patient queue management application.

The application will be developed using:
- HTML
- CSS
- JavaScript
- Browser localStorage

No external libraries, frameworks, packages or build tools will be used.

The implementation will follow the requirements defined in spec.md.

## 2. Technical Architecture

The application will have two main files.

### index.html

Responsibilities:

- Build the complete application interface.
- Include all CSS styling.
- Create the patient booking form.
- Display all patient tokens.
- Add Cancel and Call Next buttons.
- Handle user interactions.
- Display success and error messages.
- Save and restore application data using localStorage.
- Initialize the clinic using createClinic().

### logic.js

Responsibilities:

- Manage clinic business logic.
- Generate sequential token numbers.
- Validate patient information.
- Prevent duplicate waiting phone numbers.
- Enforce the daily patient limit.
- Cancel waiting tokens.
- Call the next waiting patient.
- Return all token records.

Restrictions:

- No DOM access.
- No HTML manipulation.
- No localStorage access.
- No UI responsibilities.

## 3. Application Data Design

Each patient token will have:

- token: Unique sequential number.
- name: Patient name.
- phone: Patient phone number.
- status: Current token status.

Example:

{
  token: 1,
  name: "Patient One",
  phone: "0300-1234567",
  status: "waiting"
}

Allowed statuses:

- waiting
- called
- cancelled

### Token Number Management

- The first token will be 1.
- Every successful booking will receive the next number.
- The next number will never reuse a previously assigned number.
- Cancelled tokens will remain in the records.
- When saved tokens are loaded, the next token number will be determined from the highest previously assigned token number.

## 4. Business Logic Implementation

### 4.1 Clinic Initialization

Function:

createClinic({ limit, tokens })

Implementation:

- Accept an optional patient limit.
- Use 20 when no limit is provided.
- Accept optional existing token data.
- Initialize the clinic's token records.
- Maintain the next available token number.
- Return the required clinic methods.

### 4.2 Patient Booking

Function:

book({ name, phone })

Implementation steps:

1. Receive patient name and phone number.
2. Validate that both fields contain values.
3. Check whether the phone number already has a waiting token.
4. Count waiting and called tokens.
5. Check the daily booking limit.
6. Generate the next sequential token number.
7. Create a new token with waiting status.
8. Return the successful booking result.

If validation fails, return a clear error without modifying existing records.

### 4.3 Token Cancellation

Function:

cancel(token)

Implementation steps:

1. Receive the token number.
2. Find the requested token.
3. Check whether the token exists.
4. Verify that its status is waiting.
5. Change its status to cancelled.
6. Return a successful result.

If the token does not exist or is not waiting, refuse the operation.

### 4.4 Call Next Patient

Function:

callNext()

Implementation steps:

1. Find all waiting tokens.
2. Select the lowest token number.
3. Change its status to called.
4. Return the called token number.

If nobody is waiting, return a clear error.

### 4.5 Get All Tokens

Function:

getTokens()

Implementation:

- Return all patient tokens.
- Include cancelled and called tokens.
- Preserve the original token numbers.
- Include each patient's current status.

## 5. UI Implementation Plan

All UI code will be written inside index.html.

### Section 1: Header

- Application name: Clinic Tokens.
- Small description of the application.
- Display the daily patient limit.

### Section 2: Booking Form

Fields:

- Patient name.
- Phone number.
- Book Token button.

Behavior:

- Validate required fields.
- Call the book() function.
- Display the generated token number.
- Display errors when booking is refused.
- Update the token list after successful booking.

### Section 3: Queue Summary

Display:

- Total waiting patients.
- Total called patients.
- Total cancelled patients.
- Remaining daily booking capacity.

Cancelled patients will not count towards the daily limit.

### Section 4: Call Next

- Add a Call Next button.
- Call the callNext() function.
- Display the called token number.
- Update the token list.
- Display a message when nobody is waiting.

### Section 5: All Tokens

Display a table containing:

- Token number.
- Patient name.
- Phone number.
- Status.
- Action.

Behavior:

- Display all tokens.
- Use clear status labels.
- Show Cancel button only for waiting tokens.
- Update the table after successful actions.

## 6. Data Persistence Plan

Browser localStorage will be managed inside index.html.

Implementation steps:

1. Define a consistent localStorage key for clinic data.
2. Read previously saved token data when the page loads.
3. Initialize createClinic() using the saved tokens.
4. Use default empty data when no previous records exist.
5. Save updated token records after successful operations.
6. Refresh the displayed UI after each successful operation.

The application must preserve:

- Token numbers.
- Patient names.
- Phone numbers.
- Token statuses.

The next token number must continue correctly after refreshing the page.

No automatic daily reset will be implemented.

## 7. Error Handling Plan

The application will display clear messages for:

- Missing patient name.
- Missing phone number.
- Duplicate waiting phone number.
- Daily booking limit reached.
- Token not found.
- Attempt to cancel a called token.
- Attempt to cancel an already cancelled token.
- Nobody waiting in the queue.

Failed operations must not modify existing token records.

## 8. Script Loading Strategy

The application will use normal script tags.

Script order:

1. logic.js
2. JavaScript application code inside index.html.

The logic.js file must load before the application code that calls createClinic().

No JavaScript modules or additional UI files will be created.

## 9. Testing Strategy

Testing will happen in multiple stages.

### Stage 1: Business Logic Tests

Use the existing tests.html page.

Verify:

- T1: First patient gets token 1.
- T2: Second patient gets token 2.
- T3: Duplicate waiting phone is refused.
- T4: Daily limit is enforced.
- T5: Waiting token can be cancelled.
- T6: Cancelled token number is never reused.
- T7: Lowest waiting token is called.
- T8: Empty queue returns a clear error.

### Stage 2: Additional Manual Tests

Verify:

- Empty name and phone validation.
- Invalid cancellation.
- Called token cancellation refusal.
- Already cancelled token cancellation refusal.
- Booking after cancellation.
- Called and cancelled token history.
- Correct remaining daily capacity.

### Stage 3: UI Tests

Verify:

- Booking form works.
- Call Next button works.
- Cancel button works.
- All token statuses display correctly.
- Success and error messages display correctly.
- Queue summary updates correctly.

### Stage 4: Persistence Tests

Verify:

- Booking data survives refresh.
- Cancelled status survives refresh.
- Called status survives refresh.
- Next token number continues after refresh.

## 10. Development Order

Development will happen one task at a time.

1. Initialize the clinic and token data.
2. Implement patient booking.
3. Implement duplicate phone validation.
4. Implement daily booking limit.
5. Implement token cancellation.
6. Implement Call Next.
7. Implement error handling.
8. Implement localStorage persistence.
9. Build the booking form and application UI.
10. Build token listing and status display.
11. Connect UI actions with business logic.
12. Run all tests and perform manual verification.

After completing each task, stop and allow manual review before continuing.

## 11. GitHub Strategy

The following commits are required:

1. Specs ready
2. Version 1
3. Specs updated
4. Version 2

All project changes must be pushed to GitHub.

The provided test files must remain unchanged.

## 12. Deployment Plan

The application will be deployed through Vercel.

Steps:

1. Import the GitHub repository.
2. Select Other as the framework if required.
3. Keep default deployment settings.
4. Deploy the application.
5. Open the live application in an incognito window.
6. Test the application.
7. Open /tests.html and verify all tests.

## 13. Future Change — R8

A future client change will introduce R8.

When the new requirement is received:

- Update spec.md first.
- Update this plan.
- Update tasks.md.
- Update AGENTS.md if required functions change.
- Add at least two tests for R8.
- Implement only the approved change.
- Run all original and additional tests.

No R8 functionality will be implemented until the client provides the change.

## 14. Completion Criteria

The project will be considered complete when:

- All R1–R7 requirements are implemented.
- All eight provided tests pass.
- Additional tests pass.
- UI works correctly.
- Data persists after refresh.
- Version 2 supports the approved R8.
- GitHub contains the required commit history.
- Vercel deployment works.
- Final submission links are ready.
