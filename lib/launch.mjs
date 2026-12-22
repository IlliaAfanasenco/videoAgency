// Launch configuration: where the site runs and whether search engines may index it.
// Plain JavaScript without imports, so that next.config.ts, the app and scripts/preflight.mjs share it.

/** @typedef {"local" | "staging" | "production"} Stage */
/**
 * @typedef {object} Launch
 * @property {Stage} stage
 * @property {string | undefined} origin  public origin, e.g. https://www.example.de
 * @property {boolean} indexable          true for Vercel Production or an explicitly indexable self-hosted production
 */

const STAGES = ["local", "staging", "production"];

/** Hosts that can never be the public production origin. */
const PLACEHOLDER_HOST =
  /(^|\.)(localhost|example\.(com|org|net|de)|test|invalid|local|internal)$/i;
const IP_HOST = /^(\d{1,3}(\.\d{1,3}){3}|\[[0-9a-f:.]+\])$/i;

/**
 * An origin such as https://example.com, or undefined when the value is empty.
 * Throws on anything else: a wrong canonical URL is worse than none.
 * @param {string | undefined} value
 * @returns {string | undefined}
 */
export function parseOrigin(value) {
  const text = value?.trim();
  if (!text) return undefined;
  // Checked on the text: URL would quietly drop an empty "?", "#" or "@" and resolve "/a/..".
  const plain = /^https?:\/\/[^\s\\/?#@]+\/?$/i.test(text);
  if (!plain || !URL.canParse(text))
    throw new Error(
      "NEXT_PUBLIC_SITE_URL must be an origin such as https://example.com",
    );
  return new URL(text).origin;
}

/**
 * Vercel uses VERCEL_ENV and the production domain. Other hosts use SITE_ENV, NEXT_PUBLIC_SITE_URL and SITE_INDEXING. Never throws; `errors` names what is wrong
 * (never a secret value: none of these variables is secret).
 *
 *  - local (SITE_ENV unset): development and tests. noindex.
 *  - staging: a reachable test site. Always noindex, whatever else is set.
 *  - production: needs an https origin that is not a placeholder, and an explicit SITE_INDEXING
 *    decision: "index" or "noindex".
 *
 * @param {Record<string, string | undefined>} env
 * @returns {{ launch: Launch, errors: string[] }}
 */
export function readLaunch(env) {
  // NODE_ENV is production for both Vercel Preview and Production builds.
  // Never publish preview URLs as canonicals or inherit self-hosted staging flags.
  if (env.VERCEL_ENV) {
    const production = env.VERCEL_ENV === "production";
    return {
      launch: {
        stage: production ? "production" : "staging",
        origin: "https://www.frame-no9.com",
        indexable: production,
      },
      errors: [],
    };
  }
  if (env.VERCEL === "1") {
    return {
      launch: { stage: "staging", origin: undefined, indexable: false },
      errors: ["Expose VERCEL_ENV to the Vercel build"],
    };
  }
  /** @type {string[]} */
  const errors = [];
  const rawStage = env.SITE_ENV?.trim() || "local";
  /** @type {Stage} */
  let stage = "local";
  if (STAGES.includes(rawStage)) stage = /** @type {Stage} */ (rawStage);
  else errors.push("SITE_ENV must be local, staging or production");

  /** @type {string | undefined} */
  let origin;
  try {
    origin = parseOrigin(env.NEXT_PUBLIC_SITE_URL);
  } catch (error) {
    errors.push(/** @type {Error} */ (error).message);
  }

  const indexing = env.SITE_INDEXING?.trim() ?? "";
  if (indexing && indexing !== "index" && indexing !== "noindex")
    errors.push("SITE_INDEXING must be index or noindex");

  if (stage === "staging" && indexing === "index")
    errors.push("SITE_INDEXING=index is not allowed with SITE_ENV=staging");

  if (stage === "production") {
    if (!env.NEXT_PUBLIC_SITE_URL?.trim())
      errors.push("SITE_ENV=production needs NEXT_PUBLIC_SITE_URL");
    else if (origin) {
      const { protocol, hostname } = new URL(origin);
      if (protocol !== "https:")
        errors.push("NEXT_PUBLIC_SITE_URL must use https in production");
      if (PLACEHOLDER_HOST.test(hostname) || IP_HOST.test(hostname))
        errors.push(
          "NEXT_PUBLIC_SITE_URL is a placeholder, local or IP address, not a public domain",
        );
    }
    if (!indexing)
      errors.push(
        "SITE_ENV=production needs an explicit SITE_INDEXING=index or SITE_INDEXING=noindex",
      );
  }

  return {
    launch: {
      stage,
      origin,
      indexable:
        errors.length === 0 && stage === "production" && indexing === "index",
    },
    errors,
  };
}

/**
 * readLaunch, but a mistake stops the build or the server start.
 * @param {Record<string, string | undefined>} env
 * @returns {Launch}
 */
export function launchOrThrow(env) {
  const { launch, errors } = readLaunch(env);
  if (errors.length)
    throw new Error(`Launch configuration:\n  - ${errors.join("\n  - ")}`);
  return launch;
}

/** RESEND_API_KEY must be printable ASCII without spaces. */
const API_KEY = /^[\x21-\x7e]+$/;
const ADDRESS = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
/**
 * "a@b.de" or "Name <a@b.de>".
 * @param {string} s
 */
const isSender = (s) =>
  ADDRESS.test(/^[^<>\r\n]*<([^<>]+)>$/.exec(s)?.[1] ?? s);

/**
 * The mail settings: all three unset ("none"), complete ("ok") or the names of those that are missing
 * or malformed. Values are never returned in a message.
 * @param {Record<string, string | undefined>} env
 * @returns {{ state: "none" } | { state: "ok", apiKey: string, to: string, from: string } | { state: "wrong", names: string[] }}
 */
export function readMailEnv(env) {
  const apiKey = env.RESEND_API_KEY?.trim() ?? "";
  const to = env.CONTACT_TO_EMAIL?.trim() ?? "";
  const from = env.CONTACT_FROM_EMAIL?.trim() ?? "";
  if (!apiKey && !to && !from) return { state: "none" };
  const names = [
    !API_KEY.test(apiKey) && "RESEND_API_KEY",
    !ADDRESS.test(to) && "CONTACT_TO_EMAIL",
    !isSender(from) && "CONTACT_FROM_EMAIL",
  ].filter((n) => typeof n === "string");
  return names.length
    ? { state: "wrong", names }
    : { state: "ok", apiKey, to, from };
}

/**
 * TRUSTED_PROXY_HOPS as a number from 0 to 10, or null when it is set but malformed.
 * @param {string | undefined} value
 * @returns {number | null}
 */
export function parseProxyHops(value) {
  const text = value?.trim() ?? "";
  if (!text) return 0;
  return /^([0-9]|10)$/.test(text) ? Number(text) : null;
}
