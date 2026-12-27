# Clinic Tokens — Development Tasks

## Project Information

Project: Clinic Tokens
Version: 1 (R1 to R7)
Technology: HTML, CSS and JavaScript
Architecture: Single HTML page (`index.html`) + business logic file (`logic.js`)
Data Storage: Browser localStorage (managed inside `index.html` only)

## Development Instructions

- Read AGENTS.md, spec.md and plan.md before starting.
- Complete only one task at a time.
- Do not start another task without approval.
- Stop after each task so the work can be checked.
- Do not change test-tool.js, tests.html or the provided tests T1 to T8 in tests.js.
- Follow all requirements R1 to R7.
- Do not add features outside the specification (no login, SMS, automatic new-day reset, multiple clinics or online payments).
- Keep business logic in logic.js. It must not touch the DOM, HTML or localStorage.
- Keep UI, event handling and localStorage in index.html. Do not create ui.js. Use normal script tags, not ES modules.
- Test each task before marking it complete.
- Mark a task `[x]` only after verification.

## Task Summary (8 tasks)

- [ ] Task 1 (R1, R6): Clinic initialization, getTokens and basic booking — Check: T1 and T2 pass; manual empty-input and saved-token restore checks.
- [ ] Task 2 (R2, R6): Duplicate waiting phone prevention — Check: T3 passes; manual re-booking after called/cancelled.
- [ ] Task 3 (R3, R6): Daily booking limit — Check: T4 passes; manual called-counts and cancel-frees-a-slot checks.
- [ ] Task 4 (R4, R6): Token cancellation — Check: T5 passes; manual refusal checks for called, already cancelled and missing tokens.
- [ ] Task 5 (R5, R6): Call Next — Check: T7 and T8 pass; T6 passes (cancelled number is not reused); manual lowest-waiting order check.
- [ ] Task 6 (R1 to R6): Build index.html UI and connect it to logic.js — Check: manual UI checks for booking, cancel, Call Next, messages and queue summary.
- [ ] Task 7 (R7): localStorage persistence — Check: manual refresh checks for waiting, called and cancelled tokens and continued numbering.
- [ ] Task 8 (R1 to R7): Final verification — Check: T1 to T8 pass and all manual, UI and persistence checks pass.

Note: Side effects from later tasks are verified in the task that introduces them and again in Task 8. For example, "book again after called/cancelled" (R2) is fully checked once cancel (Task 4) and Call Next (Task 5) exist.

---

# Phase 1: Business Logic (logic.js)

## Task 1 — Clinic Initialization, getTokens and Basic Booking

- [ ] Status: Not started
**Rules:** R1, R6
**File:** logic.js

**Objective:**
Create the clinic instance, return token records, and allow valid patients to book sequential tokens.

**Requirements:**
- Implement `createClinic({ limit, tokens })`. Both arguments are optional.
- Use 20 as the default limit only when `limit` is undefined. A given `limit: 0` is a valid limit and must not fall back to 20.
- Accept previously saved token records in `tokens`. Use an empty list when none are provided.
- Determine the next token number from existing records: highest existing `token` + 1, or 1 when there are no records. Never reuse a previously assigned token number.
- Implement `getTokens()` returning all records as `{ token, name, phone, status }`, including called and cancelled tokens, as copies so callers cannot change internal data.
- Implement `book({ name, phone })`.
- Name and phone are required. Trim both values and refuse empty or whitespace-only values. Do not enforce a strict phone format, because tests use phones like `"0300-1"`.
- A missing or non-object `book` argument must be refused without crashing.
- The first token is 1. Every successful booking receives the next sequential number and status `"waiting"`.
- Success: `{ ok: true, token }`.
- Failure: `{ ok: false, error: "clear message" }`.
- Refused bookings must not change existing records.

**Implementation:**
1. Create `createClinic` with internal limit, token list and next-token tracking.
2. Validate and copy the saved `tokens` argument.
3. Compute the next token number from the highest saved token.
4. Implement `book` with trimmed validation and token creation.
5. Implement `getTokens` returning copies of the records.
6. Return the clinic methods (`book` and `getTokens` in this task; `cancel` is added in Task 4 and `callNext` in Task 5).

**Testing:**
- [ ] Open `tests.html`: T1 and T2 pass.
- [ ] Manual: `createClinic()` uses limit 20; `createClinic({ limit: 2 })` uses limit 2.
- [ ] Manual: `createClinic({ tokens: [...] })` restores the records; the next booking continues after the highest token.
- [ ] Manual: empty, whitespace-only or missing name/phone is refused with a clear error and no new record is added.

---

## Task 2 — Prevent Duplicate Waiting Phone Numbers

- [ ] Status: Not started
**Rules:** R2, R6
**File:** logic.js

**Objective:**
Prevent the same phone number from having more than one waiting token.

**Requirements:**
- Before accepting a booking, search existing tokens for a waiting token with the same phone (compare trimmed phone values).
- Only waiting tokens prevent another booking.
- A phone whose previous token is called or cancelled can book again.
- A refused duplicate booking returns a clear error and leaves existing records unchanged.

**Implementation:**
1. In `book`, before creating a token, search records for a waiting token with the same phone.
2. If found, return `{ ok: false, error: "clear message" }`.
3. Otherwise continue with the normal booking.

**Testing:**
- [ ] Open `tests.html`: T3 passes.
- [ ] Manual: book a patient, then try the same phone again -> refused, and token count is unchanged.
- [ ] Manual (after Tasks 4 and 5): call or cancel the first token, then book with the same phone again -> accepted.

---

## Task 3 — Implement Daily Booking Limit

- [ ] Status: Not started
**Rules:** R3, R6
**File:** logic.js

**Objective:**
Enforce the maximum number of active daily patients.

**Requirements:**
- Default limit is 20. Custom limit is supported. `limit: 0` means no booking is allowed.
- Waiting patients count towards the limit.
- Called patients count towards the limit.
- Cancelled patients do not count towards the limit.
- Refuse a new booking when the count of waiting + called tokens is equal to or greater than the limit.
- Cancelling a waiting token makes one booking space available again.

**Implementation:**
1. Count waiting tokens.
2. Count called tokens.
3. Exclude cancelled tokens.
4. Compare the count with the clinic limit.
5. Refuse booking when the limit is reached.
6. Allow booking again after a waiting token is cancelled.

**Testing:**
- [ ] Open `tests.html`: T4 passes.
- [ ] Manual: with limit 3, book three patients -> fourth booking is refused with a clear error and records are unchanged.
- [ ] Manual (after Tasks 4 and 5): called tokens still count towards the limit.
- [ ] Manual (after Task 4): cancel one waiting token -> another booking is accepted.

---

## Task 4 — Implement Token Cancellation

- [ ] Status: Not started
**Rules:** R4, R6
**File:** logic.js

**Objective:**
Allow only waiting tokens to be cancelled.

**Requirements:**
- Implement `cancel(token)`.
- Find the requested token by token number.
- Only waiting tokens can be cancelled.
- A cancelled token changes its status to `"cancelled"`.
- Called tokens cannot be cancelled.
- Already cancelled tokens cannot be cancelled again.
- A token that does not exist or an invalid token argument is refused with a clear error.
- Cancelled tokens remain in token history.
- Token numbers are never reused.
- Success: `{ ok: true }`. Failure: `{ ok: false, error: "clear message" }`.
- Refused cancellations must not change existing records.

**Implementation:**
1. Find the token by number.
2. Check whether it exists.
3. Check whether its status is `"waiting"`.
4. Change its status to `"cancelled"`.
5. Return `{ ok: true }`.
6. Return a clear error for refused actions.

**Testing:**
- [ ] Open `tests.html`: T5 passes.
- [ ] Manual: cancel a waiting token -> status becomes `"cancelled"`.
- [ ] Manual: cancel the same token again -> refused.
- [ ] Manual: cancel a token that does not exist -> refused.
- [ ] Manual: cancelled tokens remain in `getTokens()` history.
- [ ] Manual (after Task 5): cancelling a called token is refused.

---

## Task 5 — Implement Call Next

- [ ] Status: Not started
**Rules:** R5, R6
**File:** logic.js

**Objective:**
Call the next patient in the correct token order.

**Requirements:**
- Implement `callNext()`.
- Find all waiting tokens and select the one with the lowest token number (by token number, not array order).
- Change its status to `"called"`.
- Do not call cancelled tokens.
- Do not call already called tokens.
- Refuse when nobody is waiting, with a clear error.
- Called tokens remain in token history and count towards the daily limit.
- Success: `{ ok: true, token }`. Failure: `{ ok: false, error: "clear message" }`.
- A refused Call Next must not change existing records.

**Implementation:**
1. Find all waiting tokens.
2. Select the lowest token number.
3. Change its status to `"called"`.
4. Return `{ ok: true, token }` with the called token number.
5. Return a clear error if no waiting token exists.

**Testing:**
- [ ] Open `tests.html`: T7 and T8 pass; T6 also passes (cancelled token 2 is not reused).
- [ ] Manual: book three patients, cancel token 1, Call Next -> token 2 is called.
- [ ] Manual: Call Next again -> token 3 is called.
- [ ] Manual: Call Next on an empty or fully cancelled queue -> clear error, records unchanged.
- [ ] Manual: calling a token does not remove it from history.

---

# Phase 2: User Interface (index.html)

## Task 6 — Build index.html UI and Connect It to logic.js

- [ ] Status: Not started
**Rules:** R1, R2, R3, R4, R5, R6
**File:** index.html

**Objective:**
Build the complete clinic interface and connect all controls to the clinic functions.

**Requirements:**
- Use only HTML, CSS and JavaScript. No external libraries, no build step, no ui.js.
- Load `logic.js` with a normal `<script src="logic.js"></script>` tag before the inline application script. Do not use ES modules.
- Create the clinic instance with `createClinic()` and render from `getTokens()`.
- Header: application name, small description, and the daily patient limit (default 20).
- Booking form: patient name input, phone input, Book Token button.
- Message area for success and error messages.
- Queue summary: total waiting, total called, total cancelled, and remaining daily capacity = limit - (waiting + called), minimum 0. Cancelled patients do not count towards the limit.
- Call Next button.
- Token table: token number, patient name, phone number, status, action. Show a Cancel button only for waiting tokens.
- Show all tokens, including called and cancelled tokens, with clear status labels.
- Render patient data safely with `textContent` (not raw HTML injection).
- Form submit calls `book({ name, phone })`.
- Cancel button click calls `cancel(token)`.
- Call Next button calls `callNext()`.
- Display clear success and error messages for every action.
- Refresh the table and queue summary after every action.
- Keep the form values or clear them after a successful booking as appropriate, and never lose existing token data on a refused action.

**Implementation:**
1. Create the HTML document structure and CSS styling (clean, readable, responsive).
2. Add the header with the daily limit.
3. Add the booking form, Book Token button and message area.
4. Add the Call Next button and queue summary.
5. Add the token table with status labels and Cancel buttons for waiting tokens.
6. Add the inline application script (normal script, after `logic.js`).
7. Connect the form submit to `book()`.
8. Connect Cancel buttons to `cancel(token)`.
9. Connect Call Next to `callNext()`.
10. Render messages, table and summary after every action.

**Testing:**
- [ ] Manual: open `index.html` in a browser; form, buttons, table and summary display correctly.
- [ ] Manual: book a patient through the UI -> token appears with waiting status and the generated token number is shown.
- [ ] Manual: try an empty name, empty phone and duplicate waiting phone -> clear error message is shown and the table does not change.
- [ ] Manual: cancel a waiting token through the UI -> status becomes cancelled, Cancel button disappears for that row, summary updates.
- [ ] Manual: Call Next -> lowest waiting token becomes called, summary updates.
- [ ] Manual: Call Next with nobody waiting -> clear message is shown.
- [ ] Manual: remaining capacity decreases on booking, does not change when a token is called, and increases when a waiting token is cancelled.
- [ ] Manual: check layout on desktop and mobile widths.

---

# Phase 3: Data Persistence (index.html)

## Task 7 — Implement localStorage Persistence

- [ ] Status: Not started
**Rules:** R7
**File:** index.html

**Objective:**
Preserve clinic token data after refreshing the page.

**Requirements:**
- Use browser localStorage. All access stays inside `index.html`.
- Define one consistent localStorage key for clinic token data.
- Read saved token records when the page loads and initialize `createClinic({ tokens })` with them.
- Handle missing, empty or corrupt saved data safely (e.g. try/catch around JSON parsing) by starting with an empty token list instead of crashing.
- Save token records after every successful operation (book, cancel, Call Next).
- Preserve token numbers, patient names, phone numbers and statuses.
- Continue token numbering from the highest saved token after refresh.
- Do not implement automatic daily reset.

**Implementation:**
1. Define the localStorage key.
2. Add a safe load function that returns saved tokens or an empty array.
3. Initialize `createClinic({ tokens: savedTokens })` from loaded data.
4. Add a save function that stores `getTokens()` after each successful operation.
5. Call save after book, cancel and Call Next succeed.
6. Re-render the UI after every successful operation.

**Testing:**
- [ ] Manual: book a patient and refresh -> the token is still shown.
- [ ] Manual: cancel a token and refresh -> status is still cancelled.
- [ ] Manual: call a patient and refresh -> status is still called.
- [ ] Manual: book another patient after refresh -> token numbering continues correctly (no reused numbers).
- [ ] Manual: clear or corrupt the saved localStorage value and reload -> page opens safely with an empty list.
- [ ] Manual: no automatic daily reset happens on reload.

---

# Phase 4: Final Verification

## Task 8 — Run Tests, Verify Error Handling and Complete Application

- [ ] Status: Not started
**Rules:** R1 to R7
**Files:** logic.js, index.html (verify only: tests.js, tests.html, test-tool.js)

**Objective:**
Verify that the application meets all client requirements and that all refused actions are handled safely.

**Requirements:**
- Review every public clinic function (`book`, `cancel`, `callNext`, `getTokens`) for consistent error objects `{ ok: false, error: "clear message" }`.
- Ensure validation happens before any data changes, so refused operations never modify token records.
- Ensure confirmed edge cases work: trimmed non-empty validation, no strict phone format, `limit: 0` valid, saved data restore, next token from highest, defensive copies.
- Verify all eight provided tests T1 to T8 pass in `tests.html`.
- Do not modify test-tool.js, tests.html or T1 to T8 in tests.js.

**Testing:**
- [ ] Open `tests.html`: all eight provided tests T1 to T8 pass (8 of 8).
- [ ] Manual: every refusal scenario returns a readable error: invalid booking, duplicate waiting phone, limit reached, token not found, cancelling called token, cancelling already cancelled token, nobody waiting.
- [ ] Manual: compare `getTokens()` before and after each refused operation -> records are unchanged.
- [ ] Manual: called and cancelled tokens remain visible in history.
- [ ] Manual: booking becomes available again after a cancellation.
- [ ] Manual: full UI walkthrough: book, cancel, Call Next, message display, queue summary.
- [ ] Manual: refresh persistence checks for waiting, called and cancelled tokens and continued token numbering.
- [ ] Manual: check the browser console for errors and confirm no prohibited features were added.
- [ ] Confirm all project files agree with spec.md and plan.md.

**Completion Criteria:**
- All eight provided tests pass.
- Additional manual checks pass.
- UI works correctly.
- Data persists after refresh.
- No prohibited features are added.
- All project files agree with spec.md and plan.md.

---

# Future Phase: Client Change R8 (not counted in the 8 Version 1 tasks)

This phase begins only after receiving the client change card. R8 is reserved in spec.md (Version 2) and no R8 functionality will be implemented until the client provides the change.

- [ ] **R8-1 (Specs):** Update specifications for R8 — read the client change card, add R8 to spec.md, update the change log, update plan.md, update tasks.md, update AGENTS.md if function definitions change. **Check:** spec.md, plan.md and tasks.md contain R8; changes committed and pushed as "Specs updated".
- [ ] **R8-2 (Tests):** Add R8 tests — add at least two tests at the bottom of tests.js, keep all original tests T1 to T8 unchanged, include the exact limit or a special case in at least one test. **Check:** run testing before implementation and confirm the new tests fail as expected while T1 to T8 still pass.
- [ ] **R8-3 (Implementation):** Implement R8 — implement only the approved R8 requirement, follow updated specifications. **Check:** run all original and new R8 tests -> all pass; manual verification done; committed and pushed as "Version 2"; Vercel deployment updated and verified.

---

# Project Completion Checklist

- [ ] AGENTS.md finalized.
- [x] spec.md completed.
- [x] plan.md completed.
- [x] tasks.md completed.
- [ ] Version 1 implementation completed.
- [ ] All eight provided tests pass.
- [ ] Additional manual checks pass.
- [ ] Version 1 committed and pushed.
- [ ] R8 received from client.
- [ ] Specifications updated for R8.
- [ ] At least two R8 tests added.
- [ ] Version 2 implementation completed.
- [ ] All old and new tests pass.
- [ ] Version 2 committed and pushed.
- [ ] Vercel deployment completed.
- [ ] GitHub link ready.
- [ ] Live Vercel link ready.
- [ ] Answer sheet link ready.
