import type { ContactValues } from "@/lib/contact-schema";

const ENDPOINT = "https://api.resend.com/emails";
const TIMEOUT_MS = 10_000;

export const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/** Header values must never contain line breaks (header injection). */
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

export type MailConfig = { apiKey: string; to: string; from: string };

/** RESEND_API_KEY must be printable ASCII without spaces. */
const API_KEY = /^[\x21-\x7e]+$/;
const ADDRESS = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
/** "a@b.de" or "Name <a@b.de>". */
const isSender = (s: string) =>
  ADDRESS.test(/^[^<>\r\n]*<([^<>]+)>$/.exec(s)?.[1] ?? s);

/**
 * Mail settings from RESEND_API_KEY, CONTACT_FROM_EMAIL and CONTACT_TO_EMAIL, or null when the form
 * cannot send. All three unset is a normal state (nothing configured yet); anything in between is a
 * mistake and is logged by variable name. Values are never logged.
 */
export function getMailConfig(
  env: Record<string, string | undefined> = process.env,
): MailConfig | null {
  const apiKey = env.RESEND_API_KEY?.trim() ?? "";
  const to = env.CONTACT_TO_EMAIL?.trim() ?? "";
  const from = env.CONTACT_FROM_EMAIL?.trim() ?? "";
  if (!apiKey && !to && !from) return null;
  const wrong = [
    !API_KEY.test(apiKey) && "RESEND_API_KEY",
    !ADDRESS.test(to) && "CONTACT_TO_EMAIL",
    !isSender(from) && "CONTACT_FROM_EMAIL",
  ].filter((n) => typeof n === "string");
  if (wrong.length) {
    console.error(`[contact] missing or malformed: ${wrong.join(", ")}`);
    return null;
  }
  return { apiKey, to, from };
}

/**
 * What the provider said, as far as the visitor is concerned:
 *  - accepted:  Resend took the message and returned its id (not proof of delivery to the inbox);
 *  - temporary: timeout, network error, 429 or 5xx;
 *  - rejected:  Resend refused the request itself (usually configuration: key, sender domain).
 */
export type SendResult = "accepted" | "temporary" | "rejected";

/** Resend's error name, e.g. "validation_error": safe to log, it never echoes the request. */
async function providerErrorName(res: Response) {
  try {
    const body: unknown = await res.json();
    const name =
      body && typeof body === "object" && "name" in body ? body.name : "";
    return typeof name === "string" && /^[a-z_]{1,64}$/.test(name) ? name : "";
  } catch {
    return "";
  }
}

/**
 * Sends the enquiry through the Resend HTTPS API (plain fetch, no extra dependency).
 * To use another provider, replace only this function. Never throws; the log line carries no visitor
 * data. Every filled-in field goes into the mail; Reply-To is the visitor's address.
 */
export async function sendContactMail(
  config: MailConfig,
  v: ContactValues,
  typeLabel: string,
  language?: string,
): Promise<SendResult> {
  const rows: [string, string][] = [
    ["Name", v.name],
    ["Unternehmen", v.company || "–"],
    ["E-Mail", v.email],
    ["Telefon", v.phone || "–"],
    ["Projektart", typeLabel],
    ["Datenschutz", v.privacy ? "zugestimmt" : "–"],
  ];
  if (language) rows.push(["Sprache der Website", language]);
  const text =
    rows.map(([k, val]) => `${k}: ${oneLine(val)}`).join("\n") +
    `\n\nProjektbeschreibung:\n${v.message}\n`;
  const html =
    `<table cellpadding="6" style="font-family:sans-serif;font-size:14px">` +
    rows
      .map(
        ([k, val]) =>
          `<tr><td><strong>${escapeHtml(k)}</strong></td><td>${escapeHtml(val)}</td></tr>`,
      )
      .join("") +
    `</table><p style="font-family:sans-serif;font-size:14px"><strong>Projektbeschreibung</strong></p>` +
    `<p style="font-family:sans-serif;font-size:14px;white-space:pre-wrap">${escapeHtml(v.message)}</p>`;
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: config.from,
        to: [config.to],
        reply_to: oneLine(v.email),
        subject: oneLine(`Neue Anfrage: ${typeLabel} – ${v.name}`).slice(
          0,
          200,
        ),
        text,
        html,
      }),
      redirect: "error", // the API key must not follow a redirect to another host
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.ok) {
      const body: unknown = await res.json().catch(() => null);
      if (
        body &&
        typeof body === "object" &&
        "id" in body &&
        typeof body.id === "string" &&
        body.id.trim()
      )
        return "accepted";
      console.error("[contact] mail provider returned no message id");
      return "temporary";
    }
    const name = await providerErrorName(res);
    console.error(
      `[contact] mail provider answered ${res.status}${name ? ` ${name}` : ""}`,
    );
    return res.status === 429 || res.status >= 500 ? "temporary" : "rejected";
  } catch (error) {
    const reason = error instanceof Error ? error.name : "unknown error";
    console.error(`[contact] mail provider unreachable (${reason})`);
    return "temporary";
  }
}
