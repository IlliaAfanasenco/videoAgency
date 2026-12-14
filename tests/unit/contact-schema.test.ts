import { describe, expect, it } from "vitest";
import {
  LIMITS,
  parseContact,
  projectTypeIds,
  validateContact,
  type ContactValues,
} from "@/lib/contact-schema";

const valid: ContactValues = {
  name: "Ada Lovelace",
  company: "",
  email: "ada@example.com",
  phone: "",
  projectType: "other",
  message: "A film about engines.",
  privacy: true,
};
const errorsOf = (patch: Partial<ContactValues>) => {
  const result = validateContact({ ...valid, ...patch });
  return result.valid ? {} : result.errors;
};

describe("validateContact", () => {
  it("accepts a minimal enquiry", () => {
    expect(validateContact(valid)).toEqual({
      valid: true,
      projectType: "other",
    });
  });

  it.each([
    ["name", { name: "  " }, "required"],
    ["name", { name: "x".repeat(LIMITS.name + 1) }, "tooLong"],
    ["company", { company: "x".repeat(LIMITS.company + 1) }, "tooLong"],
    ["email", { email: "" }, "required"],
    ["email", { email: `${"x".repeat(LIMITS.email)}@example.com` }, "tooLong"],
    ["phone", { phone: "call me" }, "phone"],
    ["phone", { phone: "1".repeat(LIMITS.phone + 1) }, "tooLong"],
    ["message", { message: " \n " }, "required"],
    ["message", { message: "x".repeat(LIMITS.messageMin - 1) }, "messageShort"],
    ["message", { message: "x".repeat(LIMITS.message + 1) }, "tooLong"],
    ["privacy", { privacy: false }, "privacy"],
    ["projectType", { projectType: "" }, "required"],
    ["projectType", { projectType: "__proto__" }, "required"],
    ["projectType", { projectType: "constructor" }, "required"],
  ] as const)("rejects a wrong %s %#", (field, patch, code) => {
    expect(errorsOf(patch)).toEqual({ [field]: code });
  });

  it("accepts values exactly at their limits", () => {
    expect(
      errorsOf({
        name: "x".repeat(LIMITS.name),
        message: "x".repeat(LIMITS.messageMin),
      }),
    ).toEqual({});
    expect(errorsOf({ message: "x".repeat(LIMITS.message) })).toEqual({});
  });

  it.each(["a@b.de", "first.last+tag@sub.example.co.uk", "ü@müller.de"])(
    "accepts the address %s",
    (email) => expect(errorsOf({ email })).toEqual({}),
  );

  it.each([
    "plain",
    "a@b",
    "a@b.c",
    "a b@c.de",
    "a@@b.de",
    "a@b.de\nBcc: x@y.de",
    "a@b.de,x@y.de",
    "a,b@c.de",
    "Name <a@b.de>",
  ])("rejects the address %j", (email) =>
    expect(errorsOf({ email })).toEqual({ email: "email" }),
  );

  it.each(["1", "１２３", "١٢٣", "--", "💬"])(
    "rejects a name without letters: %s",
    (name) => expect(errorsOf({ name })).toEqual({ name: "name" }),
  );

  it.each(["李", "A", "Ія", "Δήμητρα", "Jean-Luc", "O’Neil"])(
    "accepts the name %s",
    (name) => expect(errorsOf({ name })).toEqual({}),
  );

  it.each([
    "+972898",
    "1----",
    "0000000000",
    "11111111",
    "+0123456789",
    "1234567890123456",
    "12345678--",
    "12345678)",
  ])("rejects an incomplete or malformed phone number: %s", (phone) =>
    expect(errorsOf({ phone })).toEqual({ phone: "phone" }),
  );

  it.each([
    "+972 54-123-4567",
    "0049 (30) 12345678",
    "(212) 555-0148",
    "020 7946 0958",
    "+380 44 123 4567",
    "+1 (212) 555-0148",
  ])("accepts the phone number %s", (phone) =>
    expect(errorsOf({ phone })).toEqual({}),
  );

  it.each(projectTypeIds)("knows the project type %s", (projectType) =>
    expect(errorsOf({ projectType })).toEqual({}),
  );
});

describe("parseContact", () => {
  it.each([null, undefined, 1, "text", [], [valid]])("refuses %j", (raw) =>
    expect(parseContact(raw)).toBeNull(),
  );

  it("trims text and ignores values of the wrong type", () => {
    const result = parseContact({
      ...valid,
      name: "  Ada  ",
      email: { toString: () => "x" },
      phone: 42,
      privacy: "true",
    });
    expect(result?.values).toMatchObject({
      name: "Ada",
      email: "",
      phone: "",
      privacy: false,
    });
  });

  it("reports a filled honeypot", () => {
    expect(parseContact({ ...valid, website: "" })?.honeypot).toBe(false);
    expect(parseContact({ ...valid, website: "http://spam" })?.honeypot).toBe(
      true,
    );
  });

  it.each([
    [undefined, undefined],
    ["0123456789abcdef0123456789abcdef", "0123456789abcdef0123456789abcdef"],
    ["0123456789ABCDEF0123456789ABCDEF", null],
    ["0123456789abcdef", null],
    ["0123456789abcdef0123456789abcdef0", null],
    [42, null],
    [null, null],
  ])("reads the submission id %j as %j", (submissionId, expected) => {
    expect(parseContact({ ...valid, submissionId })?.submissionId).toBe(
      expected,
    );
  });
});
