import { footer, ids } from "@/lib/v2Content";
import { Logo } from "@/components/vemi/Logo";
import Icon from "@/components/vemi/Icon";

/* The close and the Ink footer. The footer sits on the dark token set,
   so every colour below comes from the tokens rather than
   white-at-some-alpha. */

export default function Footer() {
  return (
    <footer>
      {/* The close (brand v2.0, approved 2 Dec 2026): centred on Mist, the
          headline's second line in violet, two pills, and two soft glows
          under them (D11, owner 3 Dec 2026). The dark footer with the
          contact details stays below it. */}
      <section className="relative overflow-hidden py-24 text-center sm:py-[120px]" aria-labelledby="closing-title">
        <div className="vm-glows !absolute inset-x-0 bottom-0 h-full" aria-hidden>
          <i className="vm-glows__a bottom-[-90px] left-[12%]" />
          <i className="vm-glows__b bottom-[-90px] right-[12%]" />
        </div>
        <div className="container-vemi relative">
          <h2
            id="closing-title"
            className="mx-auto max-w-[900px] text-[clamp(36px,4.6vw,60px)] font-bold leading-[1.12] tracking-[-0.03em] text-text"
          >
            {footer.headlineLead} <span className="vm-acc block">{footer.headlineAccent}</span>
          </h2>
          <p className="mx-auto mt-6 max-w-[640px] text-[clamp(17px,1.4vw,19px)] leading-[1.55] text-text-body">{footer.body}</p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <a href={footer.primaryCta.href} data-demo-cta className="vm-btn vm-btn--primary vm-btn--lg">
              {footer.primaryCta.label}
              <Icon name="arrow-right" size={16} />
            </a>
            <a href={footer.secondaryCta.href} className="vm-btn vm-btn--soft vm-btn--lg">
              {footer.secondaryCta.label}
            </a>
          </div>
        </div>
      </section>

      <div data-theme="dark" className="bg-surface text-text">
        <div className="container-vemi">
          <div className="grid gap-10 py-14 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <div className="max-w-sm">
              <a href={`#${ids.top}`} className="inline-flex rounded-sm" aria-label="Vemi, back to top">
                <Logo height={32} tone="onInk" title="" />
              </a>
              <p className="mt-5 text-sm leading-6 text-text-muted">{footer.tagline}</p>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-[1fr_1fr_auto] sm:gap-12">
              {footer.columns.map((column) => (
                <div key={column.title}>
                  <span className="vm-label">{column.title}</span>
                  <nav className="mt-3 flex flex-col" aria-label={`${column.title} links`}>
                    {column.links.map((link) => (
                      <a
                        key={link.label}
                        href={link.href}
                        className="flex min-h-10 items-center text-sm font-medium text-text underline-offset-4 hover:underline"
                      >
                        {link.label}
                      </a>
                    ))}
                  </nav>
                </div>
              ))}

              <address className="col-span-2 not-italic sm:col-span-1">
                <span className="vm-label">{footer.contact.title}</span>
                <a
                  href={`mailto:${footer.contact.email}`}
                  className="mt-3 flex min-h-10 items-center whitespace-nowrap text-sm font-medium text-text underline-offset-4 hover:underline"
                >
                  {footer.contact.email}
                </a>
                <ul className="mt-4 grid grid-cols-2 gap-8 sm:grid-cols-1 sm:gap-4">
                  {footer.contact.offices.map((office) => (
                    <li key={office.city}>
                      <span className="text-xs text-text-muted">
                        {office.city}, {office.country}
                      </span>
                      <a
                        href={`tel:${office.tel}`}
                        aria-label={`Call ${office.city} office, ${office.phone}`}
                        className="flex min-h-8 items-center whitespace-nowrap text-sm font-medium tabular-nums text-text underline-offset-4 hover:underline"
                      >
                        {office.phone}
                      </a>
                    </li>
                  ))}
                </ul>
              </address>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-line py-5 text-xs text-text-muted sm:flex-row sm:items-center sm:justify-between">
            <span>
              © {new Date().getFullYear()} {footer.brand}. All rights reserved.
            </span>
            <a href={`#${ids.top}`} className="inline-flex min-h-10 items-center hover:text-text">
              Back to top ↑
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
