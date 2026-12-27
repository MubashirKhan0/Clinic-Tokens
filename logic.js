// Clinic Tokens - business rules only.
// This file must not access the DOM, HTML or localStorage.

function createClinic(options) {
  var opts = options || {};

  // R3: default daily limit is 20. An explicit limit (including 0) is respected.
  var limit = opts.limit === undefined ? 20 : opts.limit;

  var ALLOWED_STATUSES = ["waiting", "called", "cancelled"];

  function copyToken(item) {
    return {
      token: item.token,
      name: item.name,
      phone: item.phone,
      status: item.status
    };
  }

  // R7: restore previously saved tokens. Invalid entries are skipped safely.
  var tokens = [];
  if (Array.isArray(opts.tokens)) {
    opts.tokens.forEach(function (item) {
      if (!item || typeof item !== "object") return;
      if (typeof item.token !== "number" || !isFinite(item.token)) return;
      if (ALLOWED_STATUSES.indexOf(item.status) === -1) return;
      tokens.push({
        token: item.token,
        name: typeof item.name === "string" ? item.name : "",
        phone: typeof item.phone === "string" ? item.phone : "",
        status: item.status
      });
    });
  }

  // R1, R4: next token continues after the highest assigned number and is never reused.
  var highestToken = tokens.reduce(function (highest, item) {
    return item.token > highest ? item.token : highest;
  }, 0);
  var nextToken = highestToken + 1;

  function findToken(tokenNumber) {
    for (var i = 0; i < tokens.length; i++) {
      if (tokens[i].token === tokenNumber) return tokens[i];
    }
    return null;
  }

  // R3: waiting and called patients count; cancelled patients do not.
  function activeCount() {
    var count = 0;
    for (var i = 0; i < tokens.length; i++) {
      if (tokens[i].status === "waiting" || tokens[i].status === "called") count++;
    }
    return count;
  }

  // R1, R2, R3, R6: book a new patient token.
  function book(patient) {
    if (!patient || typeof patient !== "object") {
      return { ok: false, error: "Patient name and phone number are required." };
    }

    var name = typeof patient.name === "string" ? patient.name.trim() : "";
    var phone = typeof patient.phone === "string" ? patient.phone.trim() : "";

    if (!name) return { ok: false, error: "Patient name is required." };
    if (!phone) return { ok: false, error: "Phone number is required." };

    // R2: one phone number cannot have two waiting tokens.
    for (var i = 0; i < tokens.length; i++) {
      if (tokens[i].status === "waiting" && tokens[i].phone === phone) {
        return { ok: false, error: "This phone number already has a waiting token." };
      }
    }

    // R3: refuse when the daily limit is reached.
    if (activeCount() >= limit) {
      return {
        ok: false,
        error: "Daily booking limit of " + limit + " patients has been reached."
      };
    }

    var token = nextToken;
    nextToken = nextToken + 1;
    tokens.push({ token: token, name: name, phone: phone, status: "waiting" });
    return { ok: true, token: token };
  }

  // R4, R6: only a waiting token can be cancelled.
  function cancel(tokenNumber) {
    if (typeof tokenNumber !== "number" || !isFinite(tokenNumber)) {
      return { ok: false, error: "Please provide a valid token number." };
    }

    var record = findToken(tokenNumber);
    if (!record) {
      return { ok: false, error: "Token " + tokenNumber + " was not found." };
    }
    if (record.status === "called") {
      return {
        ok: false,
        error: "Token " + tokenNumber + " has already been called and cannot be cancelled."
      };
    }
    if (record.status === "cancelled") {
      return { ok: false, error: "Token " + tokenNumber + " is already cancelled." };
    }

    record.status = "cancelled";
    return { ok: true };
  }

  // R5, R6: call the waiting token with the lowest token number.
  function callNext() {
    var next = null;
    for (var i = 0; i < tokens.length; i++) {
      if (tokens[i].status === "waiting" && (next === null || tokens[i].token < next.token)) {
        next = tokens[i];
      }
    }

    if (!next) {
      return { ok: false, error: "Nobody is waiting. There is no token to call." };
    }

    next.status = "called";
    return { ok: true, token: next.token };
  }

  // R7: return all tokens (copies, so callers cannot change clinic data).
  function getTokens() {
    return tokens.map(copyToken);
  }

  return {
    book: book,
    cancel: cancel,
    callNext: callNext,
    getTokens: getTokens
  };
}
