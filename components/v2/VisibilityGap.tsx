import { gap, ids, hero } from "@/lib/v2Content";
import Reveal from "@/components/ui/Reveal";
import Icon from "@/components/vemi/Icon";
import GapWidget from "@/components/v2/GapWidget";
import SectionHead from "@/components/v2/SectionHead";

/* The visibility gap (brand v2.0, approved 2 Dec 2026): one Haze panel.
   The title runs across the panel with its second part in violet; the
   four blind spots are check-circle bullets; the figure that makes the
   argument and one audit record float beside them. */
export default function VisibilityGap() {
  const e = gap.evidence;
  return (
    <section id={ids.gap} className="section-panel pt-20 sm:pt-[90px]">
      <div className="container-vemi">
        <div className="vm-panel grid gap-x-[60px] gap-y-11 px-5 py-12 sm:px-10 sm:py-16 lg:grid-cols-2 lg:items-center lg:px-20 lg:pb-20 lg:pt-[72px]">
          <Reveal className="lg:col-span-2">
            <SectionHead eyebrow={gap.eyebrow} lead={gap.headlineLead} accent={gap.headlineAccent} />
          </Reveal>

          <div>
            <p className="vm-body-lg max-w-[520px]">{gap.subhead}</p>
            <ul className="mt-8 grid gap-[22px]">
              {gap.items.map((g) => (
                <li key={g.title} className="flex gap-4">
                  <span className="vm-check">
                    <Icon name="tick" size={16} className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <b className="mb-1 block text-base font-semibold text-text">{g.title}</b>
                    <span className="text-[15.5px] leading-[1.55] text-text-body">{g.body}</span>
                  </div>
                </li>
              ))}
            </ul>
            <a href={hero.primaryCta.href} data-demo-cta className="vm-btn vm-btn--primary vm-btn--lg mt-10">
              {hero.primaryCta.label}
            </a>
          </div>

          <Reveal delay={0.08}>
            <div className="flex flex-col gap-5 xl:relative xl:block xl:h-[600px]">
              <span className="vm-chipfloat hidden xl:absolute xl:left-0 xl:top-3 xl:z-10 xl:inline-flex">
                <span className="vm-iconchip !h-7 !w-7">
                  <Icon name="pin" size={16} className="h-[15px] w-[15px]" />
                </span>
                {gap.widget.chip}
              </span>
              <div className="xl:absolute xl:left-[50px] xl:top-[46px] xl:w-[490px]">
                <GapWidget />
              </div>
              <article className="vm-floatcard p-6 xl:absolute xl:left-0 xl:top-[440px] xl:w-[440px]">
                <div className="flex flex-wrap items-center gap-3.5 xl:flex-nowrap">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-panel text-text">
                    <Icon name="camera" size={20} className="h-[22px] w-[22px]" />
                  </span>
                  <div className="min-w-0">
                    <b className="block text-[17px] font-bold leading-[1.2] text-text">{e.outlet}</b>
                    <small className="text-[13px] text-text-muted">{e.meta}</small>
                  </div>
                  <span className="vm-band vm-band--critical ml-auto">
                    <Icon name="alert-octagon" className="vm-band__glyph h-3.5 w-3.5" />
                    {e.status}
                  </span>
                </div>
                <p className="mt-3.5 text-[17px] leading-[1.45] text-text">{e.finding}</p>
              </article>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
