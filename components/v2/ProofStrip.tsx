import { proof, ids } from "@/lib/v2Content";
import Reveal from "@/components/ui/Reveal";
import CoverageMap from "@/components/v2/CoverageMap";
import SectionHead from "@/components/v2/SectionHead";

/* Proof, not promises (brand v2.0, owner 2 Dec 2026: "add the Iraq map
   on the last section"). Four Haze tiles with the figures, beside the
   field network on a map of Iraq. */
export default function ProofStrip() {
  return (
    <section id={ids.proof} className="section-v2">
      <div className="container-vemi">
        <Reveal>
          <SectionHead eyebrow={proof.eyebrow} lead={proof.headlineLead} accent={proof.headlineAccent} />
        </Reveal>

        <div className="mt-10 grid gap-5 lg:grid-cols-[1fr_minmax(0,500px)] lg:items-stretch">
          <div className="grid gap-5 sm:grid-cols-2">
            {proof.tiles.map((t, i) => (
              <Reveal key={t.foot} delay={i * 0.05} className="h-full">
                <div className="flex h-full min-h-[220px] flex-col rounded-[30px] bg-panel px-8 pb-8 pt-9 lg:min-h-[260px]">
                  <b className="text-[44px] font-bold leading-none tracking-[-0.03em] text-text tabular-nums sm:text-[48px]">{t.value}</b>
                  <p className="mt-5 text-[15.5px] leading-[1.5] text-text-body">{t.body}</p>
                  <em className="mt-auto pt-5 text-sm font-medium not-italic text-primary-text">{t.foot}</em>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.08} className="h-full">
            <CoverageMap />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
