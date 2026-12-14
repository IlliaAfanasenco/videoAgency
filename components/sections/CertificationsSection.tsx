import type { Messages } from "@/messages/de";
import { CertIcon, type CertIconKind } from "@/components/ui/CertIcon";

const icons: CertIconKind[] = ["badge", "target", "seal"];

/** Compact trust strip between Services and Our Work. Texts: messages.certs.home. */
export function CertificationsSection({ t }: { t: Messages }) {
  const { title, items } = t.certs.home;
  return (
    <section
      id="certifications"
      aria-labelledby="certifications-title"
      className="container-x py-(--section-y)"
    >
      <div
        data-reveal
        className="border-y border-white/10 py-8 sm:py-10 lg:flex lg:items-center lg:justify-between lg:gap-12"
      >
        <h2
          id="certifications-title"
          className="max-w-md text-[clamp(1.4rem,2.2vw,2rem)] font-light leading-tight tracking-[-.03em]"
        >
          {title}
        </h2>
        <ul className="mt-7 grid gap-5 sm:grid-cols-3 sm:gap-8 lg:mt-0 lg:gap-12">
          {items.map((label, i) => (
            <li
              key={label}
              className="flex items-center gap-4 sm:max-w-[13rem]"
            >
              <CertIcon kind={icons[i]} />
              <span className="text-sm leading-6 text-white/70">{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
