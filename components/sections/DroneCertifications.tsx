import type { Messages } from "@/messages/de";
import { CertIcon, type CertIconKind } from "@/components/ui/CertIcon";

const icons: CertIconKind[] = ["badge", "badge", "target", "registry"];

/** Qualifications + official general authorisation for the Drone & Aerial view. Texts: messages.certs.drone. */
export function DroneCertifications({ t }: { t: Messages }) {
  const d = t.certs.drone;
  return (
    <section aria-labelledby="drone-certs-title" className="mb-14 lg:mb-20">
      <h2
        id="drone-certs-title"
        className="text-[clamp(1.6rem,3vw,2.6rem)] font-light leading-tight tracking-[-.035em]"
      >
        {d.title}
      </h2>
      <ul className="mt-8 grid gap-px overflow-hidden border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
        {d.items.map((it, i) => (
          <li key={it.code} className="bg-[#050505] p-6 sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <span className="text-2xl font-light tracking-[.04em] text-white">
                {it.code}
              </span>
              <CertIcon kind={icons[i]} className="size-7" />
            </div>
            <p className="mt-5 text-sm text-white/85">{it.title}</p>
            <p className="mt-1 text-xs tracking-[.06em] text-white/50">
              {it.sub}
            </p>
          </li>
        ))}
      </ul>
      <div className="mt-6 border border-gold/40 bg-gold/[.04] p-6 sm:p-8 lg:flex lg:items-center lg:gap-10 lg:p-10">
        <CertIcon kind="seal" className="size-12 lg:size-14" />
        <div className="mt-5 lg:mt-0">
          <p className="text-[10px] tracking-[.2em] text-gold">
            {d.authority.label.toUpperCase()}
          </p>
          <p className="mt-2 text-xl font-light tracking-[-.02em] sm:text-2xl">
            {d.authority.name}
          </p>
          <p className="mt-2 text-sm text-white/70">{d.authority.scope}</p>
          <p className="mt-1 text-sm text-white/50">{d.authority.validity}</p>
        </div>
      </div>
      <div className="mt-10 max-w-3xl">
        <h3 className="text-lg font-light sm:text-xl">{d.textTitle}</h3>
        {d.text.map((p) => (
          <p key={p} className="mt-4 text-sm leading-7 text-white/60">
            {p}
          </p>
        ))}
      </div>
    </section>
  );
}
