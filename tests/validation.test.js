const test = require("node:test");
const assert = require("node:assert/strict");
const { validateRegistration, validateNote } = require("../src/utils/validation");

test("registration accepts valid details and normalizes email", () => {
  const result = validateRegistration({
    username: "student_01",
    email: "STUDENT@example.com",
    password: "strongPass123"
  });
  assert.deepEqual(result.errors, []);
  assert.equal(result.email, "student@example.com");
});

test("registration rejects weak password and malformed email", () => {
  const result = validateRegistration({ username: "ab", email: "wrong", password: "123" });
  assert.ok(result.errors.length >= 3);
});

test("note validation trims title and content", () => {
  const result = validateNote({ title: "  Lab notes ", content: "  Secure API  " });
  assert.equal(result.title, "Lab notes");
  assert.equal(result.content, "Secure API");
});

test("note validation rejects empty content", () => {
  assert.ok(validateNote({ title: "A title", content: " " }).error);
});
