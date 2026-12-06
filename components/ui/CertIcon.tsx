export type CertIconKind = "drone" | "badge" | "target" | "registry" | "seal";

/** Minimal outline icons in the gold accent; decorative (the label next to them carries the meaning). */
export function CertIcon({
  kind,
  className = "size-8",
}: {
  kind: CertIconKind;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 text-gold ${className}`}
    >
      {kind === "drone" && (
        <>
          <rect x="12.5" y="13" width="7" height="6" rx="1.5" />
          <path d="M12.5 14 7 9.5M19.5 14 25 9.5M12.5 18 7 22.5M19.5 18 25 22.5" />
          <circle cx="6" cy="8.5" r="2.5" />
          <circle cx="26" cy="8.5" r="2.5" />
          <circle cx="6" cy="23.5" r="2.5" />
          <circle cx="26" cy="23.5" r="2.5" />
        </>
      )}
      {kind === "badge" && (
        <>
          <path d="M16 3.5 26 7v8c0 6.2-4 11.2-10 13.5C10 26.2 6 21.2 6 15V7l10-3.5Z" />
          <path d="m11.5 15.5 3.2 3.2 6-6.4" />
        </>
      )}
      {kind === "target" && (
        <>
          <circle cx="16" cy="16" r="11" />
          <circle cx="16" cy="16" r="5.5" />
          <path d="M16 2.5v5M16 24.5v5M2.5 16h5M24.5 16h5" />
        </>
      )}
      {kind === "registry" && (
        <>
          <path d="M8 3.5h12l5 5V28.5H8V3.5Z" />
          <path d="M20 3.5v5h5" />
          <path d="m12 17 2.7 2.7 5.3-5.6M12 24h8" />
        </>
      )}
      {kind === "seal" && (
        <>
          <circle cx="16" cy="13" r="8.5" />
          <circle cx="16" cy="13" r="4.5" />
          <path d="m11.5 20.2-2 8.3 6.5-3.2 6.5 3.2-2-8.3" />
        </>
      )}
    </svg>
  );
}
