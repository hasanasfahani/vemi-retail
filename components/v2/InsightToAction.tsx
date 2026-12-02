import Image from "next/image";
import { insightToAction, ids } from "@/lib/v2Content";
import Reveal from "@/components/ui/Reveal";
import { Figure } from "@/components/v2/Figure";
import { ConfidenceBadge } from "@/components/vemi/ConfidenceBadge";
import SectionHead from "@/components/v2/SectionHead";

/* §5 is an evidence-led sequence rather than a feature-card grid. Each
   example shows the physical market condition first, then the action
   path and measured result that make the signal commercially useful.
   v2.0: borderless white cards on Mist, white pills on the photo. */

export default function InsightToAction() {
  return (
    <section id={ids.action} className="section-v2">
      <div className="container-vemi">
        <Reveal>
          <SectionHead
            eyebrow={insightToAction.eyebrow}
            lead={insightToAction.headlineLead}
            accent={insightToAction.headlineAccent}
            sub={insightToAction.subhead}
          />
        </Reveal>

        <div className="mt-14 space-y-8">
          {insightToAction.cases.map((c, i) => (
            <Reveal key={c.signal} delay={i * 0.05}>
              <article className="grid overflow-hidden rounded-[30px] bg-surface lg:grid-cols-2">
                <div className={`relative min-h-[320px] lg:min-h-[470px] ${i % 2 === 1 ? "lg:order-2" : ""}`}>
                  <Image
                    src={c.image.src}
                    alt={c.image.alt}
                    fill
                    sizes="(max-width: 1023px) 100vw, 50vw"
                    className="object-cover"
                    style={{ objectPosition: c.image.position }}
                  />

                  {/* Solid white panels on the photo (brand: nothing sits on a
                      photo without one), no glass. */}
                  <span className="absolute left-4 top-4 rounded-full bg-surface px-3.5 py-2 text-[13px] font-semibold text-text shadow-chip sm:left-5 sm:top-5">
                    0{i + 1} · {c.image.caption}
                  </span>

                  <div className="absolute bottom-4 left-4 max-w-[calc(100%-2rem)] rounded-[18px] bg-surface px-4 py-3 shadow-chip sm:bottom-5 sm:left-5">
                    <span className="vm-caps">Signal detected</span>
                    <p className="mt-1 text-base font-semibold text-text">{c.signal}</p>
                  </div>
                </div>

                <div className={`flex flex-col justify-center p-6 sm:p-8 lg:p-10 ${i % 2 === 1 ? "lg:order-1" : ""}`}>
                  <span className="vm-label">What happens next</span>
                  <h3 className="mt-3 text-[22px] font-bold leading-7 tracking-[-0.02em] text-text sm:text-[28px] sm:leading-9">{c.signal}</h3>
                  <p className="mt-3 text-base text-text-body">{c.detail}</p>

                  <ol className="mt-7 space-y-4 border-l border-line pl-5">
                    {c.steps.map((step, stepIndex) => (
                      <li key={step} className="relative">
                        <span
                          aria-hidden
                          className="absolute -left-[1.47rem] top-1 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-primary-softer"
                        />
                        <span className="vm-label">Step {stepIndex + 1}</span>
                        <p className="mt-1 text-base text-text">{step}</p>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-8 border-t border-line pt-6">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <div className="vm-label">{c.outcome.label}</div>
                        <div className="mt-1 flex items-baseline gap-2">
                          <span className="tnum !text-lg !text-text-muted line-through">{c.outcome.from}</span>
                          <span aria-hidden className="text-text-muted">→</span>
                          <span className="tnum !text-[36px] text-text">
                            <Figure value={c.outcome.to} />
                          </span>
                        </div>
                      </div>
                      <span className="flex flex-col items-end gap-2">
                        <ConfidenceBadge level="estimated" size="sm">Sample figure</ConfidenceBadge>
                        <span className="text-[13px] text-text-muted">{c.outcome.note}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
