import type { ContactValues } from "@/lib/contact-schema";
import { readMailEnv } from "@/lib/launch.mjs";

const ENDPOINT = "https://api.resend.com/emails";
const TIMEOUT_MS = 10_000;

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/** Header values must never contain line breaks (header injection). */
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

export type MailConfig = { apiKey: string; to: string; from: string };

/**
 * Mail settings from the environment, or null when the form cannot send.
 * All three unset is a normal state (nothing configured yet); anything in between is a mistake and is
 * logged by variable name. Values are never logged.
 */
export function getMailConfig(
  env: Record<string, string | undefined> = process.env,
): MailConfig | null {
  const mail = readMailEnv(env);
  if (mail.state === "none") return null;
  if (mail.state === "wrong") {
    console.error(`[contact] missing or malformed: ${mail.names.join(", ")}`);
    return null;
  }
  const { apiKey, to, from } = mail;
  return { apiKey, to, from };
}

/**
 * What the provider said, as far as the visitor is concerned:
 *  - accepted:  the provider took the message (not proof of delivery to the inbox);
 *  - temporary: timeout, network error, 429 or 5xx. The message may or may not have gone out, so a retry
 *               must carry the same idempotency key;
 *  - rejected:  the provider refused the request itself (usually configuration: key, sender domain).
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
 * data. `idempotencyKey` (1-256 characters) makes Resend send one logical submission at most once
 * within 24 hours, however often it is retried; the request body must then be byte-identical.
 */
export async function sendContactMail(
  config: MailConfig,
  v: ContactValues,
  typeLabel: string,
  idempotencyKey?: string,
): Promise<SendResult> {
  const rows: [string, string][] = [
    ["Name", v.name],
    ["Unternehmen", v.company || "–"],
    ["E-Mail", v.email],
    ["Telefon", v.phone || "–"],
    ["Projektart", typeLabel],
  ];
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
        ...(idempotencyKey && { "Idempotency-Key": idempotencyKey }),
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
      const body: unknown = await res.json();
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
    // 409 concurrent_idempotent_requests: the same submission is still being processed, retry later.
    if (res.status === 429 || res.status >= 500) return "temporary";
    if (res.status === 409 && name === "concurrent_idempotent_requests")
      return "temporary";
    return "rejected";
  } catch (error) {
    const reason = error instanceof Error ? error.name : "unknown error";
    console.error(`[contact] mail provider unreachable (${reason})`);
    return "temporary";
  }
}
