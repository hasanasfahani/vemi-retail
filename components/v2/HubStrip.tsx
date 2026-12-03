import Icon from "@/components/vemi/Icon";

/* The 16 field hubs as a slow moving strip under the hero (owner,
   2 Dec 2026: "make the cities on the header like a moving slider"). No
   caption under it (owner, 3 Dec 2026: "remove the text below the
   cities"); the list stays for screen readers.
   CSS only: the list is drawn twice and the track slides by half its
   width, so it loops without a seam. The copy is hidden from assistive
   tech, and the strip stops for reduced motion and on hover. */
export default function HubStrip({ hubs }: { hubs: readonly string[] }) {
  return (
    <div className="mt-14 sm:mt-[72px]">
      <p className="sr-only">Field hubs: {hubs.join(", ")}.</p>
      <div className="vm-hubstrip" aria-hidden>
        <div className="vm-hubstrip__track">
          {[0, 1].map((copy) =>
            hubs.map((hub) => (
              <span key={`${copy}-${hub}`} className="vm-hubstrip__hub">
                <Icon name="pin" size={20} />
                {hub}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
