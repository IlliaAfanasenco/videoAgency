import { createHash } from "node:crypto";
import { parseContact, validateContact } from "@/lib/contact-schema";
import { getMailConfig, sendContactMail, type SendResult } from "@/lib/mail";
import { RateLimiter } from "@/lib/rate-limit";
import { clientKey, readJson, trustedProxyHops } from "@/lib/request";
import { de } from "@/messages/de";

const MAX_BODY_BYTES = 20_000;
const BODY_TIMEOUT_MS = 10_000;
const bodyErrors = { too_large: 413, timeout: 408, invalid: 400 } as const;
const WINDOW_MS = 10 * 60_000;
/** Resend keeps an idempotency key for 24 hours; remembering accepted keys longer is pointless. */
const ACCEPTED_TTL_MS = 24 * 60 * 60_000;
const MAX_REMEMBERED = 1000;

// Per server instance, reset on restart. Production also needs a limit at the edge/WAF (see README).
/** Any request: keeps one client from burning CPU on parsing and validation. */
const attempts = new RateLimiter({
  max: 30,
  windowMs: WINDOW_MS,
  maxKeys: 5000,
});
/** Messages that would really be sent, per client ... */
const sends = new RateLimiter({ max: 5, windowMs: WINDOW_MS, maxKeys: 5000 });
/** ... and overall, so that rotating addresses cannot flood the inbox or use up the mail quota. */
const sendsTotal = new RateLimiter({
  max: 50,
  windowMs: WINDOW_MS,
  maxKeys: 1,
});

/**
 * Submissions this instance is sending or has had accepted, by idempotency key. A double click or a
 * retry that reaches the same instance joins the first attempt instead of calling the provider again
 * (and is not counted twice). Across instances and restarts, Resend's own idempotency check applies.
 */
const submissions = new Map<
  string,
  { result: Promise<SendResult>; expires: number }
>();

function remember(key: string, result: Promise<SendResult>, now: number) {
  for (const [k, entry] of submissions)
    if (entry.expires <= now || submissions.size >= MAX_REMEMBERED)
      submissions.delete(k);
    else break;
  const entry = { result, expires: now + ACCEPTED_TTL_MS };
  submissions.set(key, entry);
  // Only an accepted submission is final; after any failure the next retry must reach the provider.
  result.then((r) => {
    if (r !== "accepted" && submissions.get(key) === entry)
      submissions.delete(key);
  });
}

/**
 * The key sent to the provider. It covers the content as well as the browser's submission id, so changed
 * content can never be mistaken for a retry, even if a client reused an id. Contains no visitor data.
 */
const idempotencyKey = (submissionId: string, content: unknown) =>
  `contact/${createHash("sha256")
    .update(submissionId)
    .update("\n")
    .update(JSON.stringify(content))
    .digest("hex")}`;

const json = (body: object, status: number, headers?: HeadersInit) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });

const rateLimited = (retryAfterSeconds: number) =>
  json({ error: "rate_limited" }, 429, {
    "Retry-After": String(retryAfterSeconds),
  });

const answer = (result: SendResult) =>
  result === "accepted"
    ? json({ ok: true }, 200)
    : result === "temporary"
      ? // The message may have gone out; a retry with the same submission id cannot send it twice.
        json({ error: "temporary" }, 503, { "Retry-After": "60" })
      : json({ error: "send_failed" }, 502);

export async function POST(request: Request) {
  // Browsers set Sec-Fetch-Site themselves. The form lives on this origin: nothing else may post here,
  // not even a sibling subdomain. (Without the header, cross-origin browsers still need a CORS preflight
  // for a JSON body, which this route never grants.)
  const site = request.headers.get("sec-fetch-site");
  if (site !== null && site !== "same-origin")
    return json({ error: "forbidden" }, 403);

  const client = clientKey(request.headers, trustedProxyHops());
  const attempt = attempts.hit(client);
  if (!attempt.allowed) return rateLimited(attempt.retryAfterSeconds);

  const type = request.headers.get("content-type")?.split(";")[0].trim();
  if (type?.toLowerCase() !== "application/json")
    return json({ error: "invalid" }, 415);

  const body = await readJson(request, MAX_BODY_BYTES, BODY_TIMEOUT_MS);
  if (!body.ok) return json({ error: "invalid" }, bodyErrors[body.reason]);
  const input = parseContact(body.value);
  if (!input || input.submissionId === null)
    return json({ error: "invalid" }, 400);

  if (input.honeypot) return json({ error: "blocked" }, 400);

  const { values, submissionId } = input;
  const result = validateContact(values);
  if (!result.valid)
    return json({ error: "validation", errors: result.errors }, 422);

  const config = getMailConfig();
  if (!config) return json({ error: "not_configured" }, 503);

  const typeLabel = de.contact.form.types[result.projectType];
  const key = submissionId && idempotencyKey(submissionId, values);
  const now = Date.now();
  const known = key ? submissions.get(key) : undefined;
  if (known && known.expires > now) return answer(await known.result);

  const send = sends.hit(client);
  if (!send.allowed) return rateLimited(send.retryAfterSeconds);
  const total = sendsTotal.hit("all");
  if (!total.allowed) return rateLimited(total.retryAfterSeconds);

  const sending = sendContactMail(config, values, typeLabel, key);
  if (key) remember(key, sending, now);
  return answer(await sending);
}
