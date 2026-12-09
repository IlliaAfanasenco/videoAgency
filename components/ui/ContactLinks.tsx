import type { ReactNode } from "react";
import { contactInfo } from "@/data/contact";

/**
 * E-mail, WhatsApp and Instagram list items, shared by the footer and the contact section.
 * Render inside a <ul>.
 */
export function ContactLinks({
  instagramLabel,
  whatsappNote,
}: {
  instagramLabel: string;
  whatsappNote: string;
}) {
  const { email, whatsapp, instagram } = contactInfo;
  return (
    <>
      <li>
        <ContactLink href={`mailto:${email}`} icon={<MailIcon />}>
          {email}
        </ContactLink>
      </li>
      <li>
        <ContactLink
          href={whatsapp.url}
          icon={<WhatsAppIcon />}
          label={`WhatsApp: ${whatsapp.display}`}
          external
        >
          {whatsapp.display}
        </ContactLink>
        {/* Indented to line up with the number: icon circle (size-9) + gap-3. */}
        <p className="-mt-1 mb-2 max-w-64 text-balance pl-12 text-[11px] leading-5 text-white/45">
          {whatsappNote}
        </p>
      </li>
      <li>
        <ContactLink
          href={instagram.url}
          icon={<InstagramIcon />}
          label={`${instagramLabel}: ${instagram.handle}`}
          external
        >
          {instagram.handle}
        </ContactLink>
      </li>
    </>
  );
}

function ContactLink({
  href,
  icon,
  label,
  external,
  children,
}: {
  href: string;
  icon: ReactNode;
  label?: string;
  external?: boolean;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
      className="group inline-flex min-h-11 items-center gap-3 whitespace-nowrap transition-colors duration-300 hover:text-white"
    >
      <span className="grid size-9 place-items-center rounded-full border border-white/15 transition-colors duration-300 group-hover:border-gold group-hover:text-gold group-focus-visible:border-gold group-focus-visible:text-gold">
        {icon}
      </span>
      {children}
    </a>
  );
}

/* Thin outline icons, drawn like the rest of the site's inline SVGs (see CertIcon). */
const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.25,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  className: "size-4",
} as const;

function MailIcon() {
  return (
    <svg {...iconProps}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

export function WhatsAppIcon() {
  return (
    <svg {...iconProps}>
      <path d="M3.5 20.5 4.8 16A8.5 8.5 0 1 1 8 19.2l-4.5 1.3Z" />
      <path d="M9 8.2c.3-.4 1-.4 1.2 0l.8 1.8-.8 1a6 6 0 0 0 2.8 2.8l1-.8 1.8.8c.4.2.4.9 0 1.2-.6.7-1.6 1-2.5.7-2.5-.8-4.2-2.5-5-5-.3-.9 0-1.9.7-2.5Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg {...iconProps}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17 7h.01" />
    </svg>
  );
}
