import { trust, ids } from "@/lib/v2Content";
import Reveal from "@/components/ui/Reveal";
import Icon from "@/components/vemi/Icon";
import EvidenceCard from "@/components/v2/EvidenceCard";
import SectionHead from "@/components/v2/SectionHead";

/* Intelligence you can trust (brand v2.0): one Haze panel, the six
   controls as white cards with an icon chip, the audit record floating
   beside them, and the claim set large with its last phrase in violet. */
export default function Trust() {
  const words = trust.supportingLine.split(". ");
  const last = words.pop();
  return (
    <section id={ids.trust} className="section-panel">
      <div className="container-vemi">
        <div className="vm-panel px-5 py-12 sm:px-10 sm:py-16 lg:px-20 lg:pb-20 lg:pt-[72px]">
          <Reveal>
            <SectionHead eyebrow={trust.eyebrow} lead={trust.headlineLead} accent={trust.headlineAccent} sub={trust.subhead} />
          </Reveal>

          <div className="mt-12 grid gap-6 lg:grid-cols-2 lg:items-stretch lg:gap-10">
            <div className="grid gap-4 sm:grid-cols-2 lg:h-full lg:grid-rows-3">
              {trust.items.map((t, i) => (
                <Reveal key={t.title} delay={i * 0.05} className="h-full">
                  <div className="h-full rounded-[24px] bg-surface p-6">
                    <span className="vm-iconchip">
                      <Icon name={t.icon} size={16} className="h-[17px] w-[17px]" />
                    </span>
                    <h3 className="mt-4 text-[17px] font-bold tracking-[-0.01em] text-text">{t.title}</h3>
                    <p className="mt-1 text-sm leading-[1.5] text-text-body">{t.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={0.1} className="h-full">
              <EvidenceCard />
            </Reveal>
          </div>

          {/* the claim, stated plainly */}
          <Reveal delay={0.1}>
            <p className="mt-14 text-center text-[26px] font-bold leading-[1.2] tracking-[-0.025em] text-text sm:text-[40px]">
              {words.join(". ")}. <span className="vm-acc">{last}</span>
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
