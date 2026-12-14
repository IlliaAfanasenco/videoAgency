// Validation shared by the browser form and the API route (single source of truth).
export const projectTypeIds = [
  "social-media-strategy",
  "content-creation",
  "drone-aerial",
  "photo-video",
  "hotels-hospitality",
  "weddings-events",
  "business-commercial",
  "tourism-destination",
  "other",
] as const;
export type ProjectTypeId = (typeof projectTypeIds)[number];
const isProjectType = (v: string): v is ProjectTypeId =>
  projectTypeIds.some((id) => id === v);

export const LIMITS = {
  name: 120,
  company: 120,
  email: 254,
  phone: 40,
  messageMin: 10,
  message: 5000,
} as const;

export type ContactValues = {
  name: string;
  company: string;
  email: string;
  phone: string;
  projectType: string;
  message: string;
  privacy: boolean;
};

type FieldError =
  | "required"
  | "name"
  | "email"
  | "phone"
  | "messageShort"
  | "tooLong"
  | "privacy";
export type ContactErrors = Partial<Record<keyof ContactValues, FieldError>>;

export type ContactResult =
  | { valid: true; projectType: ProjectTypeId }
  | { valid: false; errors: ContactErrors };

// One plain address: the separators , ; : would turn the Reply-To header into a list.
const EMAIL =
  /^[^\s@<>"(),;:\\[\]]+@[^\s@<>"(),;:\\[\]]+\.[^\s@<>"(),;:\\[\]]{2,}$/;
const PHONE =
  /^\+?(?:\d|\(\d+\))(?:[ \u00a0\u202f]*(?:[.\/-][ \u00a0\u202f]*)?(?:\d|\(\d+\)))*$/;
export const CONTACT_TRAP = "contact_reference";

function plausiblePhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  const international = phone.startsWith("+") || digits.startsWith("00");
  const number =
    !phone.startsWith("+") && digits.startsWith("00")
      ? digits.slice(2)
      : digits;
  return (
    number.length >= 7 &&
    number.length <= 15 &&
    (!international || !number.startsWith("0")) &&
    !/^(\d)\1+$/.test(number) &&
    PHONE.test(phone)
  );
}

/**
 * One logical submission, chosen by the browser: 32 hex digits (128 random bits). A retry of the same
 * content reuses it, so the mail provider can recognise the retry; new or changed content gets a new one.
 */
export const SUBMISSION_ID = /^[0-9a-f]{32}$/;

/**
 * Untrusted JSON -> trimmed values, the honeypot state and the submission id (undefined when absent,
 * null when malformed); null when it is not an object at all.
 */
export function parseContact(raw: unknown): {
  values: ContactValues;
  honeypot: boolean;
  submissionId: string | null | undefined;
} | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const input = raw as Record<string, unknown>;
  const str = (key: string) => {
    const v = input[key];
    return typeof v === "string" ? v.trim() : "";
  };
  return {
    values: {
      name: str("name"),
      company: str("company"),
      email: str("email"),
      phone: str("phone"),
      projectType: str("projectType"),
      message: str("message"),
      privacy: input.privacy === true,
    },
    honeypot: str(CONTACT_TRAP) !== "" || str("website") !== "",
    submissionId:
      input.submissionId === undefined
        ? undefined
        : typeof input.submissionId === "string" &&
            SUBMISSION_ID.test(input.submissionId)
          ? input.submissionId
          : null,
  };
}

export function validateContact(v: ContactValues): ContactResult {
  const e: ContactErrors = {};
  const name = v.name.trim();
  if (!name) e.name = "required";
  else if (name.length > LIMITS.name) e.name = "tooLong";
  else if (!/\p{L}/u.test(name)) e.name = "name";
  if (v.company.trim().length > LIMITS.company) e.company = "tooLong";
  const email = v.email.trim();
  if (!email) e.email = "required";
  else if (email.length > LIMITS.email) e.email = "tooLong";
  else if (!EMAIL.test(email)) e.email = "email";
  const phone = v.phone.trim();
  if (phone) {
    if (phone.length > LIMITS.phone) e.phone = "tooLong";
    else if (!plausiblePhone(phone)) e.phone = "phone";
  }
  const message = v.message.trim();
  if (!message) e.message = "required";
  else if (message.length < LIMITS.messageMin) e.message = "messageShort";
  else if (message.length > LIMITS.message) e.message = "tooLong";
  if (v.privacy !== true) e.privacy = "privacy";
  if (!isProjectType(v.projectType)) {
    e.projectType = "required";
    return { valid: false, errors: e };
  }
  return Object.keys(e).length
    ? { valid: false, errors: e }
    : { valid: true, projectType: v.projectType };
}
