#!/usr/bin/env node
// Checks a staging or production configuration before (and after) `npm run build`.
// Reads the environment and the .env files exactly as `next build` / `next start` do.
// Prints variable names and public values only, never a secret. Exit code 1 on any error.
//
//   npm run preflight            configuration, plus the build in .next if there is one
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import nextEnv from "@next/env";
import { parseProxyHops, readLaunch, readMailEnv } from "../lib/launch.mjs";

const root = path.resolve(import.meta.dirname, "..");
nextEnv.loadEnvConfig(root, false, { info: () => {}, error: console.error });
const env = process.env;

const errors = [];
const warnings = [];
const notes = [];

// --- Stage, origin, indexing ---
const { launch, errors: launchErrors } = readLaunch(env);
errors.push(...launchErrors);
if (launch.stage === "local")
  errors.push(
    "SITE_ENV is not set: set SITE_ENV=staging or SITE_ENV=production for a deployment",
  );
if (launch.stage === "staging" && !launch.origin)
  warnings.push("NEXT_PUBLIC_SITE_URL is not set: no canonical URLs");
if (launch.origin)
  notes.push(
    `public origin ${launch.origin}: must be the domain the owner confirmed`,
  );
notes.push(
  `stage ${launch.stage}, search engines: ${launch.indexable ? "INDEX" : "noindex"}`,
);

// --- Contact form ---
const mail = readMailEnv(env);
if (mail.state === "wrong")
  errors.push(`missing or malformed: ${mail.names.join(", ")}`);
else if (mail.state === "none") {
  const text =
    "mail is not configured (RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL): the form answers 503";
  if (launch.stage === "production") errors.push(text);
  else warnings.push(text);
} else {
  const domain = mail.from.replace(/^.*<|>$/g, "").split("@")[1];
  notes.push(
    `mail sender domain ${domain}: must be verified in Resend (SPF/DKIM)`,
  );
}

// --- Client address for rate limits ---
const hops = parseProxyHops(env.TRUSTED_PROXY_HOPS);
if (hops === null)
  errors.push("TRUSTED_PROXY_HOPS must be a number from 0 to 10");
else if (!env.TRUSTED_PROXY_HOPS?.trim()) {
  const text =
    "TRUSTED_PROXY_HOPS is not set: all visitors share one rate limit (set it explicitly, 0 if no proxy)";
  if (launch.stage === "production") errors.push(text);
  else warnings.push(text);
} else if (hops === 0)
  warnings.push(
    "TRUSTED_PROXY_HOPS=0: all visitors share one rate limit; correct only without a proxy in front",
  );
else
  notes.push(
    `TRUSTED_PROXY_HOPS=${hops}: exactly ${hops} proxies must append to X-Forwarded-For`,
  );

// --- The build, if there is one ---
const dist = path.join(root, ".next");
if (!existsSync(path.join(dist, "BUILD_ID")))
  warnings.push("no build in .next yet: run `npm run build`, then this again");
else {
  const page = path.join(dist, "server/app/de.html");
  if (!existsSync(page)) errors.push("build has no prerendered /de page");
  else {
    const html = readFileSync(page, "utf8");
    const robots = /<meta name="robots" content="([^"]+)"/.exec(html)?.[1];
    const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
    const builtIndexable = robots === "index, follow";
    if (builtIndexable !== launch.indexable)
      errors.push(
        `the build says "${robots}" but this configuration says ${launch.indexable ? "index" : "noindex"}: rebuild with the same variables`,
      );
    const builtOrigin = canonical ? new URL(canonical).origin : undefined;
    if (builtOrigin !== launch.origin)
      errors.push(
        `the build was made for origin ${builtOrigin ?? "(none)"}, not ${launch.origin ?? "(none)"}: rebuild`,
      );
  }
  // The form collects personal data: production needs the owner's approved legal texts first.
  for (const name of ["datenschutz", "impressum"]) {
    const file = path.join(dist, `server/app/de/${name}.html`);
    if (
      existsSync(file) &&
      readFileSync(file, "utf8").includes("data-legal-draft")
    ) {
      const text = `/${name} is still a draft placeholder: publish the owner-approved text first`;
      if (launch.stage === "production") errors.push(text);
      else warnings.push(text);
    }
  }
  // Server-only secrets must never reach files that browsers download.
  const secrets = [["RESEND_API_KEY", env.RESEND_API_KEY?.trim()]].filter(
    ([, value]) => value && value.length >= 8,
  );
  if (secrets.length) {
    const leaked = new Set();
    const scan = (dir) => {
      for (const name of readdirSync(dir)) {
        const file = path.join(dir, name);
        if (statSync(file).isDirectory()) scan(file);
        else {
          const text = readFileSync(file, "latin1");
          for (const [secret, value] of secrets)
            if (text.includes(value)) leaked.add(secret);
        }
      }
    };
    for (const dir of ["static", "server/app"])
      if (existsSync(path.join(dist, dir))) scan(path.join(dist, dir));
    for (const secret of leaked)
      errors.push(
        `${secret} appears in the built files: never prefix it with NEXT_PUBLIC_`,
      );
  }
}

for (const n of notes) console.log(`  note     ${n}`);
for (const w of warnings) console.log(`  warning  ${w}`);
for (const e of errors) console.log(`  ERROR    ${e}`);
console.log(
  errors.length
    ? `preflight failed: ${errors.length} error(s)`
    : `preflight passed${warnings.length ? ` with ${warnings.length} warning(s)` : ""}`,
);
process.exit(errors.length ? 1 : 0);
