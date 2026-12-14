"use client";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { flushSync } from "react-dom";
import { contactInfo } from "@/data/contact";
import type { Messages } from "@/messages/de";
import type { Locale } from "@/lib/locales";
import {
  CONTACT_TRAP,
  LIMITS,
  projectTypeIds,
  validateContact,
  type ContactErrors,
  type ContactValues,
} from "@/lib/contact-schema";
import type { ContactPrefill } from "@/lib/pricing-view";

const REQUEST_TIMEOUT_MS = 20_000;

/** 128 random bits as 32 hex digits (SUBMISSION_ID). getRandomValues also works on plain-HTTP origins. */
const noSubscription = () => () => {};

const newSubmissionId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");

type Status = "idle" | "sending" | "success" | "error";
const input =
  "mt-2 block min-h-12 w-full border border-white/25 bg-transparent px-4 py-3 text-base text-white placeholder:text-white/30 focus:border-white/70 aria-[invalid=true]:border-red-300/70";

function Field({
  name,
  label,
  optional,
  optionalLabel,
  error,
  children,
}: {
  name: string;
  label: string;
  optional?: boolean;
  optionalLabel: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={name} className="block text-xs text-white/70">
        {label}
        {optional && <span className="text-white/50"> · {optionalLabel}</span>}
      </label>
      {children}
      {error && (
        <p id={`${name}-error`} className="mt-2 text-xs text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}

export function ContactForm({
  labels: f,
  locale,
  prefill,
}: {
  labels: Messages["contact"]["form"];
  locale: Locale;
  prefill: ContactPrefill;
}) {
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [failure, setFailure] = useState("");
  // Until hydration the button stays disabled: a native submission would bypass validation and the
  // JSON endpoint (and, without method="post", put the visitor's data into the URL).
  const hydrated = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
  /** Synchronous guard: two clicks can arrive before React re-renders with status "sending". */
  const inFlight = useRef(false);
  /** The last unconfirmed submission: retrying the same content reuses its id, so it is sent once. */
  const pending = useRef<{ id: string; content: string } | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const success = useRef<HTMLDivElement>(null);
  // The form is gone after sending: move focus to the confirmation instead of losing it.
  useEffect(() => {
    if (status === "success") success.current?.focus();
  }, [status]);
  // "Request a Project" on /pricing links here with ?service=<id>: preselect the type and name the service.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("service");
    if (!id || !Object.hasOwn(prefill, id)) return;
    const { projectType, message } = prefill[id];
    const typeField =
      form.current?.querySelector<HTMLSelectElement>("#projectType");
    const messageField =
      form.current?.querySelector<HTMLTextAreaElement>("#message");
    if (typeField && !typeField.value) typeField.value = projectType;
    if (messageField && !messageField.value) messageField.value = message;
  }, [prefill]);
  const clearError = (key: keyof ContactValues) => {
    if (errors[key]) setErrors((other) => ({ ...other, [key]: undefined }));
  };
  /** Focuses the first invalid field in visual order (the order of the form, not of the checks). */
  const focusFirst = (found: ContactErrors) => {
    const fields = Array.from(form.current?.elements ?? []) as HTMLElement[];
    fields
      .find((el) => found[el.getAttribute("name") as keyof ContactValues])
      ?.focus();
  };
  const err = (k: keyof ContactValues) =>
    errors[k] ? f.errors[errors[k]!] : undefined;
  const describe = (k: keyof ContactValues) =>
    errors[k] ? `${k}-error` : undefined;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    setFailure("");
    // Read the actual fields, including autofill that did not dispatch a React change event.
    const fields = new FormData(event.currentTarget);
    const read = (key: string) => String(fields.get(key) ?? "").trim();
    const values: ContactValues = {
      name: read("name"),
      company: read("company"),
      email: read("email"),
      phone: read("phone"),
      projectType: read("projectType"),
      message: read("message"),
      privacy: fields.has("privacy"),
    };
    const result = validateContact(values);
    if (!result.valid) {
      flushSync(() => setErrors(result.errors));
      focusFirst(result.errors);
      return;
    }
    setErrors({});
    const payload = { ...values, [CONTACT_TRAP]: read(CONTACT_TRAP), locale };
    const content = JSON.stringify(payload);
    if (pending.current?.content !== content)
      pending.current = { id: newSubmissionId(), content };
    const { id } = pending.current;
    inFlight.current = true;
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, submissionId: id }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      const data = (await res.json().catch(() => null)) ?? {};
      if (res.ok && data.ok === true) {
        pending.current = null;
        setStatus("success");
        return;
      }
      if (res.status === 422 && data.errors) {
        flushSync(() => setErrors(data.errors));
        focusFirst(data.errors);
        setFailure(f.errors.summary);
      } else if (data.error === "blocked") {
        setFailure(f.errors.blocked);
      } else if (data.error === "not_configured") {
        setFailure(f.errors.notConfigured);
      } else if (data.error === "rate_limited") {
        setFailure(f.errors.rateLimited);
      } else if (data.error === "temporary") {
        setFailure(f.errors.temporary);
      } else {
        setFailure(f.errors.sendFailed);
      }
    } catch (error) {
      // A timeout is ambiguous (the message may have arrived); a failed fetch never left the browser.
      setFailure(
        error instanceof DOMException && error.name === "TimeoutError"
          ? f.errors.timeout
          : f.errors.network,
      );
    } finally {
      inFlight.current = false;
    }
    setStatus("error");
  }

  if (status === "success") {
    return (
      <div
        ref={success}
        role="status"
        tabIndex={-1}
        className="border border-white/20 p-8 lg:p-10"
      >
        <h3 className="text-2xl font-light tracking-tight">{f.successTitle}</h3>
        <p className="mt-4 text-sm leading-7 text-white/65">{f.successText}</p>
      </div>
    );
  }

  return (
    <form
      ref={form}
      onSubmit={submit}
      // Never GET: should the browser ever submit natively, the data goes in the body, not the URL.
      method="post"
      action="/api/contact"
      noValidate
      className="contact-form space-y-5"
    >
      <noscript>
        <p className="border border-white/25 p-4 text-sm leading-6 text-white/80">
          {f.noScript}{" "}
          <a
            href={`mailto:${contactInfo.email}`}
            className="underline underline-offset-4"
          >
            {contactInfo.email}
          </a>
        </p>
      </noscript>
      <div hidden>
        <input
          type="text"
          name={CONTACT_TRAP}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <Field
        name="name"
        label={f.name}
        optionalLabel={f.optional}
        error={err("name")}
      >
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          maxLength={LIMITS.name}
          required
          aria-required="true"
          aria-invalid={!!errors.name}
          aria-describedby={describe("name")}
          onChange={() => clearError("name")}
          className={input}
        />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          name="company"
          label={f.company}
          optional
          optionalLabel={f.optional}
          error={err("company")}
        >
          <input
            id="company"
            name="company"
            type="text"
            autoComplete="organization"
            maxLength={LIMITS.company}
            aria-invalid={!!errors.company}
            aria-describedby={describe("company")}
            onChange={() => clearError("company")}
            className={input}
          />
        </Field>
        <Field
          name="phone"
          label={f.phone}
          optional
          optionalLabel={f.optional}
          error={err("phone")}
        >
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={LIMITS.phone}
            aria-invalid={!!errors.phone}
            aria-describedby={describe("phone")}
            onChange={() => clearError("phone")}
            className={input}
          />
        </Field>
      </div>
      <Field
        name="email"
        label={f.email}
        optionalLabel={f.optional}
        error={err("email")}
      >
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          maxLength={LIMITS.email}
          required
          aria-required="true"
          aria-invalid={!!errors.email}
          aria-describedby={describe("email")}
          onChange={() => clearError("email")}
          className={input}
        />
      </Field>
      <Field
        name="projectType"
        label={f.projectType}
        optionalLabel={f.optional}
        error={err("projectType")}
      >
        <select
          id="projectType"
          name="projectType"
          required
          aria-required="true"
          aria-invalid={!!errors.projectType}
          aria-describedby={describe("projectType")}
          onChange={() => clearError("projectType")}
          className={`${input} bg-background`}
        >
          <option value="">{f.choose}</option>
          {projectTypeIds.map((id) => (
            <option key={id} value={id}>
              {f.types[id]}
            </option>
          ))}
        </select>
      </Field>
      <Field
        name="message"
        label={f.message}
        optionalLabel={f.optional}
        error={err("message")}
      >
        <textarea
          id="message"
          name="message"
          rows={5}
          maxLength={LIMITS.message}
          required
          aria-required="true"
          aria-invalid={!!errors.message}
          aria-describedby={describe("message")}
          onChange={() => clearError("message")}
          className={`${input} resize-y`}
        />
      </Field>
      <div>
        <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm leading-6 text-white/70">
          <input
            type="checkbox"
            name="privacy"
            required
            aria-required="true"
            aria-invalid={!!errors.privacy}
            aria-describedby={describe("privacy")}
            onChange={() => clearError("privacy")}
            className="mt-1 size-5 shrink-0 accent-white"
          />
          <span>
            {f.privacyBefore}
            <a
              href={`/${locale}/datenschutz`}
              target="_blank"
              rel="noopener"
              className="underline underline-offset-4"
            >
              {f.privacyLink}
            </a>
            {f.privacyAfter}
          </span>
        </label>
        {errors.privacy && (
          <p id="privacy-error" className="mt-1 text-xs text-red-300">
            {err("privacy")}
          </p>
        )}
      </div>
      {failure && (
        <p
          role="alert"
          className="border border-red-300/40 p-4 text-sm text-red-200"
        >
          {failure}
        </p>
      )}
      <button
        type="submit"
        disabled={!hydrated || status === "sending"}
        aria-busy={status === "sending"}
        className="flex min-h-12 w-full items-center justify-center gap-4 rounded-full bg-white px-8 text-sm text-black transition hover:bg-white/80 disabled:opacity-60 sm:w-auto"
      >
        {status === "sending" ? f.sending : f.submit}
        <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}
