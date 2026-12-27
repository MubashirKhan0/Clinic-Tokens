
# Clinic Tokens — Specification

## 1. Project Overview

Clinic Tokens is a simple one-day patient queue management application for a small clinic.

The application allows patients to book tokens using their name and phone number. The clinic staff can view all tokens, cancel waiting tokens and call the next patient.

The application uses HTML, CSS and JavaScript without installing external packages.

## 2. Project Goals

- Reduce crowding and arguments at the clinic reception.
- Give every patient a unique sequential token number.
- Maintain an organized patient queue.
- Allow staff to cancel waiting tokens.
- Allow staff to call patients in the correct order.
- Preserve token data after refreshing the page.

## 3. Project Scope

### Included Features

- Book a patient token.
- Enter patient name and phone number.
- Generate sequential token numbers.
- Prevent duplicate waiting bookings for the same phone number.
- Cancel a waiting token.
- Call the next waiting patient.
- Display all tokens and their statuses.
- Show clear success and error messages.
- Save and restore data using localStorage.

### Excluded Features

- User login and authentication.
- SMS notifications.
- Automatic new-day reset.
- Multiple clinic management.
- Online payments.

## 4. Business Rules

### R1 — Patient Booking and Token Numbering

- A booking requires a name and phone number.
- Both fields must contain a value.
- The first token number must be 1.
- Every new booking receives the next sequential token number.
- Token numbers increase by 1.
- A previously used token number must never be reused.

### R2 — Duplicate Phone Number Prevention

- One phone number cannot have two waiting tokens at the same time.
- If a patient already has a waiting token, another booking with the same phone number must be refused.
- A patient can book again after their previous token has been called.
- A patient can also book again after their previous token has been cancelled.

### R3 — Daily Patient Limit

- The default daily booking limit is 20 patients.
- The booking limit can be configured when creating a clinic instance.
- Waiting patients count towards the limit.
- Called patients also count towards the limit.
- Cancelled patients do not count towards the limit.
- A new booking must be refused when the daily limit is reached.
- Cancelling a waiting token makes one booking space available again.

### R4 — Token Cancellation

- Only a token with waiting status can be cancelled.
- A cancelled token must change its status to cancelled.
- A called token cannot be cancelled.
- An already cancelled token cannot be cancelled again.
- A cancelled token number must never be reused.
- Cancelled tokens must remain visible in the token history.

### R5 — Call Next Patient

- Call Next selects the waiting token with the lowest token number.
- The selected token status changes from waiting to called.
- Called tokens remain in the token history.
- Called patients count towards the daily limit.
- If multiple patients are waiting, the next lowest token must be selected.

### R6 — Error Handling and Refused Actions

- Invalid booking requests must be refused.
- Duplicate waiting phone number bookings must be refused.
- Bookings exceeding the daily limit must be refused.
- Only waiting tokens can be cancelled.
- Calling next when nobody is waiting must be refused.
- Every refused operation must return:
  { ok: false, error: "clear message" }
- Every refused operation must leave existing token data unchanged.
- The page must display a clear message explaining why an action was refused.
- Successful operations must return the required success result.

### R7 — Data Persistence

- The application must save token data using browser localStorage.
- Token data must remain available after refreshing the page.
- Previously saved tokens must be restored when the application loads.
- Token statuses must also persist.
- The next token number must continue from the previously used numbers.
- The application is designed for one day only.
- There is no automatic daily reset.

## 5. Data Structure

Each token must use the following structure:

{
  token: 1,
  name: "Patient Name",
  phone: "0300-1234567",
  status: "waiting"
}

### Token Properties

| Property | Type | Description |
|---|---|---|
| token | Number | Unique sequential token number |
| name | String | Patient name |
| phone | String | Patient phone number |
| status | String | waiting, called or cancelled |

### Allowed Status Values

- waiting
- called
- cancelled

## 6. Application Architecture

### index.html

Responsible for:

- Application layout and UI.
- CSS styling.
- Booking form.
- Cancel and Call Next buttons.
- Displaying all tokens.
- Showing success and error messages.
- Handling user interactions.
- Saving and restoring data using localStorage.

### logic.js

Responsible for:

- Creating the clinic instance.
- Booking tokens.
- Validating booking requests.
- Preventing duplicate waiting phone numbers.
- Enforcing the daily patient limit.
- Cancelling waiting tokens.
- Calling the next patient.
- Returning all tokens and their statuses.

The logic.js file must not access the DOM or localStorage.

## 7. Required Functions

### createClinic({ limit, tokens })

Creates a clinic instance.

- limit is optional and defaults to 20.
- tokens is optional and contains previously saved token data.
- Returns an object containing the required clinic functions.

### book({ name, phone })

Books a new patient token.

Success:
{ ok: true, token: 1 }

Failure:
{ ok: false, error: "clear message" }

### cancel(token)

Cancels a waiting token.

Success:
{ ok: true }

Failure:
{ ok: false, error: "clear message" }

### callNext()

Calls the lowest waiting token.

Success:
{ ok: true, token: 1 }

Failure:
{ ok: false, error: "clear message" }

### getTokens()

Returns all tokens with their token numbers, patient details and statuses.

## 8. Acceptance Criteria

The application is accepted when:

- A patient can book a token with valid information.
- Token numbers start at 1 and increase sequentially.
- Duplicate waiting phone numbers are prevented.
- The daily limit is enforced correctly.
- Cancelled tokens do not count towards the daily limit.
- Called tokens count towards the daily limit.
- Only waiting tokens can be cancelled.
- Cancelled token numbers are never reused.
- Call Next selects the lowest waiting token.
- Refused actions display clear error messages.
- Refused actions do not change existing data.
- Token data survives a browser refresh.
- All eight provided tests pass.
- The application works through its UI.

## 9. Testing Requirements

The application must pass the following provided tests:

| Test | Rule | Expected Result |
|---|---|---|
| T1 | R1 | First token is 1 |
| T2 | R1 | Second token is 2 |
| T3 | R2 | Duplicate waiting phone is refused |
| T4 | R3 | Fourth booking is refused at limit 3 |
| T5 | R4 | Token 2 can be cancelled |
| T6 | R3, R4 | Next booking receives token 4 |
| T7 | R5 | Lowest waiting token is called |
| T8 | R6 | Empty queue returns a clear error |

Additional manual checks must verify:

- Empty name and phone validation.
- Cancelling called tokens is refused.
- Cancelling already cancelled tokens is refused.
- Called and cancelled tokens remain in history.
- Booking becomes available after cancellation.
- Data remains available after refreshing the page.

## 10. Change Log

### Version 1

- Initial project specification created.
- Client requirements R1 to R7 documented.
- Application architecture defined.
- Testing and acceptance criteria documented.

### Version 2

- Reserved for the future client change.
- New requirement will be added as R8.
- The specification will be updated after receiving the client change card.
