import { hero, ids } from "@/lib/v2Content";
import Icon from "@/components/vemi/Icon";
import HubStrip from "@/components/v2/HubStrip";
import ProductShowcase from "@/components/v2/ProductShowcase";

/* The hero (brand v2.0, approved 2 Dec 2026): centred on Mist, the
   tagline at 76px with its last line in violet, one primary action set
   between two proof points, the 16 field hubs as a moving strip, three
   soft glows (D11, owner 3 Dec 2026, as on the approved trial), then the
   product in a Haze panel. */
export default function Hero() {
  const lines = hero.headlineLines;
  return (
    <>
      <section id={ids.top} className="relative overflow-x-clip pt-12 text-center sm:pt-16 lg:pt-14">
        <div className="container-vemi">
          <h1 className="vm-display mx-auto max-w-[1000px]">
            {lines.slice(0, -1).map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
            <span className="vm-acc block">{lines[lines.length - 1]}</span>
          </h1>
          <p className="mx-auto mt-7 max-w-[760px] text-[clamp(17px,1.5vw,21px)] leading-[1.5] text-text-body [text-wrap:balance]">
            {hero.subhead}
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-5 lg:mt-12 lg:flex-row lg:gap-14">
            <span className="order-2 inline-flex items-center gap-2.5 text-sm font-medium text-text-body lg:order-1">
              <Icon name="camera" size={20} className="h-[18px] w-[18px] text-text" />
              {hero.ctaNote}
            </span>
            <a href={hero.primaryCta.href} data-demo-cta className="vm-btn vm-btn--primary vm-btn--lg order-1 lg:order-2">
              {hero.primaryCta.label}
              <Icon name="arrow-right" size={16} />
            </a>
            <span className="order-3 inline-flex gap-3.5 text-sm font-medium text-text-body">
              {hero.ctaStats.map((s) => (
                <span key={s.label}>
                  <b className="font-bold text-text">{s.value}</b> {s.label}
                </span>
              ))}
            </span>
          </div>

          <HubStrip hubs={hero.hubs} />
        </div>
        <div className="vm-glows relative mx-auto mt-4 h-20 max-w-[1300px] sm:h-[120px]" aria-hidden>
          <i className="vm-glows__a bottom-[-80px] left-[6%]" />
          <i className="vm-glows__b bottom-[-80px] left-[37%]" />
          <i className="vm-glows__c bottom-[-80px] right-[6%]" />
        </div>
      </section>

      <ProductShowcase />
    </>
  );
}
