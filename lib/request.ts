import { isIP } from "node:net";
import { parseProxyHops } from "@/lib/launch.mjs";

type JsonBody =
  | { ok: true; value: unknown }
  | { ok: false; reason: "too_large" | "invalid" | "timeout" };

/**
 * Reads a request body as JSON without ever buffering more than `maxBytes` or waiting longer than
 * `timeoutMs` for all of it. Whatever the outcome, the body stream is released.
 */
export async function readJson(
  request: Request,
  maxBytes: number,
  timeoutMs: number,
): Promise<JsonBody> {
  // Content-Length is only a hint (absent on chunked requests, free to lie): reject early, then count.
  if (Number(request.headers.get("content-length") ?? 0) > maxBytes)
    return { ok: false, reason: "too_large" };
  if (!request.body) return { ok: false, reason: "invalid" };

  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<"timeout">((resolve) => {
    timer = setTimeout(() => resolve("timeout"), timeoutMs);
  });
  let received = 0;
  let text = "";
  let complete = false;
  try {
    for (;;) {
      const chunk = await Promise.race([reader.read(), deadline]);
      if (chunk === "timeout") return { ok: false, reason: "timeout" };
      if (chunk.done) break;
      received += chunk.value.byteLength;
      if (received > maxBytes) return { ok: false, reason: "too_large" };
      text += decoder.decode(chunk.value, { stream: true });
    }
    complete = true;
    return { ok: true, value: JSON.parse(text + decoder.decode()) };
  } catch {
    return { ok: false, reason: "invalid" };
  } finally {
    clearTimeout(timer);
    // Not awaited: a stalled sender could keep the cancellation pending as well.
    if (!complete) reader.cancel().catch(() => {});
  }
}

/** Rate-limit key for an address: IPv4 as is, IPv6 by /64 (one subscriber owns a whole /64). */
function addressKey(raw: string) {
  const ip = raw.trim().replace(/^::ffff:(?=\d+\.)/i, "");
  if (isIP(ip) === 4) return ip;
  if (isIP(ip) !== 6) return UNKNOWN;
  const [head, tail] = ip.split("%")[0].split("::");
  const left = head ? head.split(":") : [];
  if (tail === undefined) return groups(left);
  const right = tail ? tail.split(":") : [];
  const missing = Math.max(0, 8 - left.length - right.length);
  return groups([...left, ...Array<string>(missing).fill("0"), ...right]);
}
const groups = (parts: string[]) =>
  `${parts
    .slice(0, 4)
    .map((p) => parseInt(p, 16).toString(16))
    .join(":")}::/64`;

/** Every caller whose address is not known for certain shares this key, and with it one limit. */
const UNKNOWN = "unknown";

/**
 * Who is calling, for rate limiting only (never for authorisation).
 *
 * X-Forwarded-For is written left to right: the client can put anything on the left, and each proxy
 * appends the address it really saw. So the only trustworthy entry is counted from the RIGHT:
 * `trustedHops` is the number of proxies in front of the app. With 0 the header is not believed at all.
 *
 * A chain shorter than that, or with anything but plain addresses in the trusted part, means the setting
 * and the deployment do not match: the caller is then unknown rather than guessed. Entries left of the
 * trusted part are the client's own claims and are ignored.
 */
export function clientKey(headers: Headers, trustedHops: number) {
  if (trustedHops < 1) return UNKNOWN;
  const chain = (headers.get("x-forwarded-for") ?? "").split(",");
  if (chain.length < trustedHops) return UNKNOWN;
  const keys = chain.slice(-trustedHops).map(addressKey);
  return keys.includes(UNKNOWN) ? UNKNOWN : keys[0];
}

/** TRUSTED_PROXY_HOPS as a number from 0 to 10; not set or malformed means 0: trust nothing. */
export function trustedProxyHops(value = process.env.TRUSTED_PROXY_HOPS) {
  return parseProxyHops(value) ?? 0;
}
