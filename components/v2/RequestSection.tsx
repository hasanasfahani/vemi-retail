import { ids } from "@/lib/v2Content";
import QuoteForm from "@/components/quote/QuoteForm";

/* The pricing section is now just the frame. The form itself lives in
   components/quote/QuoteForm so the portal's "Request a Quote" modal
   renders exactly the same thing — same scope sliders, same contact
   fields, same submission — rather than a copy that drifts. */

export default function RequestSection() {
  return (
    <section id={ids.request} className="section-panel">
      <div className="container-vemi">
        {/* v2.0: the form on a white card inside a Haze panel. */}
        <div className="vm-panel p-3 sm:p-5">
          <div className="overflow-hidden rounded-[24px] bg-surface">
          <QuoteForm idPrefix="v2" />
          </div>
        </div>
      </div>
    </section>
  );
}
