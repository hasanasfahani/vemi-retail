import { retailAudit, ids } from "@/lib/v2Content";
import Reveal from "@/components/ui/Reveal";
import CapabilityExplorer from "@/components/v2/CapabilityExplorer";
import SectionHead from "@/components/v2/SectionHead";

/* What we measure (brand v2.0): the same Haze panel pattern as the
   visibility gap, mirrored — the live preview on the left. */
export default function RetailAudit() {
  return (
    <section id={ids.retail} className="section-panel">
      <div className="container-vemi">
        <div className="vm-panel px-5 py-12 sm:px-10 sm:py-16 lg:px-20 lg:pb-20 lg:pt-[72px]">
          <Reveal>
            <SectionHead eyebrow={retailAudit.eyebrow} lead={retailAudit.headlineLead} accent={retailAudit.headlineAccent} />
          </Reveal>
          <Reveal delay={0.05}>
            <div className="mt-11">
              <CapabilityExplorer lead={retailAudit.subhead} />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
