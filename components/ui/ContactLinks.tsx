import type { ReactNode } from "react";
import { contactInfo } from "@/data/contact";

/**
 * Phone and Instagram list items, shared by the footer and the contact section.
 * Render inside a <ul>.
 */
export function ContactLinks({ instagramLabel }: { instagramLabel: string }) {
  const { phone, instagram } = contactInfo;
  return (
    <>
      <li>
        <ContactLink href={phone.href} icon={<PhoneIcon />}>
          {phone.display}
        </ContactLink>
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

function PhoneIcon() {
  return (
    <svg {...iconProps}>
      <path d="M5 4h3.5l1.7 4.5-2.3 1.6a12 12 0 0 0 6 6l1.6-2.3L20 15.5V19a1.5 1.5 0 0 1-1.5 1.5C10.5 20.5 3.5 13.5 3.5 5.5A1.5 1.5 0 0 1 5 4Z" />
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
