import { beyond, ids } from "@/lib/v2Content";
import Reveal from "@/components/ui/Reveal";
import BeyondExplorer from "@/components/v2/BeyondExplorer";
import { SignalField } from "@/components/vemi/SignalField";
import SectionHead from "@/components/v2/SectionHead";

/* The page's one Ink band (kept in v2.0, with v2 type and pills). `data-theme="dark"` switches every token to
   its Ink value (brand/tokens.css), so type, lines and violet all move
   to their on-Ink forms together. The signal field sits at the far edge,
   never behind text. */
export default function Beyond() {
  return (
    <section
      id={ids.market}
      data-theme="dark"
      className="section-v2 relative isolate mt-[45px] overflow-hidden bg-surface text-text"
    >
      <SignalField
        colorway="ink"
        fadeFrom="right"
        cols={14}
        rows={7}
        className="absolute right-0 top-0 -z-10 hidden h-[300px] w-[44%] opacity-80 lg:block"
      />
      <div className="container-vemi">
        <Reveal>
          <SectionHead eyebrow={beyond.eyebrow} lead={beyond.headlineLead} accent={beyond.headlineAccent} sub={beyond.subhead} onInk />
        </Reveal>

        <Reveal delay={0.05}>
          <div className="mt-14">
            <BeyondExplorer />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
