
# AGENTS.md: rules for AI in this project

## How we work
- Read spec.md, plan.md and tasks.md before any work.
- Do not write app code until these three files are filled in.
- Do one task at a time. Stop after each task so I can check it.
- If a rule is missing or unclear, ask me. Do not guess.
- When a rule changes, update spec.md, plan.md and tasks.md before the code.

## Tech rules
- Use only HTML, CSS and JavaScript. Do not install anything. No build step.
- index.html: the page, UI, CSS, buttons, event handling and localStorage.
- logic.js: business rules only. It must not touch the page, DOM or localStorage.
- Do not create ui.js. Keep UI and localStorage code inside index.html.
- Load the files with normal script tags, not type="module".
- Do not change test-tool.js, tests.html or the given tests T1 to T8 in tests.js.

## Function names in logic.js (the tests use these names)
- createClinic({ limit, tokens }) returns an object with the functions below. Both arguments are optional. The normal limit is 20. tokens is saved data.
- book({ name, phone }) returns { ok: true, token: 1 }
- cancel(token) returns { ok: true }
- callNext() returns { ok: true, token: 1 }
- getTokens() returns a list like [{ token: 1, name, phone, status: "waiting" }]
- Status is "waiting", "called" or "cancelled".
- When something is refused, return { ok: false, error: "clear message" }.

## My rules
- Follow the requirements in spec.md. Do not add features without approval.
- Keep business logic separate from UI and DOM operations.
- Do not modify the provided tests or test helper files.
- Validate inputs and handle errors without corrupting existing data.
- Write clean, readable JavaScript and explain how to test each completed task.
