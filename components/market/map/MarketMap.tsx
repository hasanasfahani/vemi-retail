"use client";

/* THE MAP, behind one door.

   Leaflet and its cluster plugin are imported here and nowhere else,
   and nothing above this file knows either exists: a page hands over
   points, a metric and a click handler. Swapping OpenStreetMap tiles
   for Mapbox, or Leaflet for something else entirely, is a change to
   this file alone.

   Leaflet touches `window` on import, so the module is loaded lazily
   inside an effect rather than at the top of the file — a static
   import would break the prerender of every page that draws a map.

   Marker colour carries execution state, and the four states are the
   same four the pills and the table use: one decision about what
   "needs attention" means, made in health.ts and read here. */

import { useEffect, useMemo, useRef, useState } from "react";
import { BAND_COLOR, BAND_EDGE, BAND_LABEL, BAND_ON, BAND_RING, MARK_ALARM, type Band } from "../ui/health";

export type MapPoint = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  value: number;
  band: Band;
  meta?: string;
  /* Numeric value behind the marker, so a cluster can report what its
     members typically look like rather than only their worst. */
  metric?: number;
  /* Aggregate points — a district rather than an outlet — carry their
     own size and colour: size says how much evidence sits under the
     bubble, colour says which brand leads it, and neither is a health
     band. When these are given the band is used only as a fallback. */
  radius?: number;
  color?: string;
};

export default function MarketMap({
  points,
  onSelect,
  height = 420,
  unit = "",
  center,
  zoom,
  cluster = true,
  bandOf,
}: {
  points: MapPoint[];
  onSelect?: (id: string) => void;
  height?: number;
  unit?: string;
  center?: [number, number];
  zoom?: number;
  /* Outlets cluster; aggregates do not. A bubble that already stands
     for twelve outlets must not be merged into a bubble standing for
     forty — the reader would have no idea what the number meant. */
  cluster?: boolean;
  /* How the caller turns a value into a band. A cluster needs it to
     band its own average the same way its members were banded — the
     rule differs per metric (a score band is not a rate against a
     target), and only the caller knows which is in play. */
  bandOf?: (value: number) => Band;
}) {
  const host = useRef<HTMLDivElement>(null);
  const map = useRef<import("leaflet").Map | null>(null);
  const layer = useRef<import("leaflet").LayerGroup | null>(null);
  const [ready, setReady] = useState(false);

  /* Iraq, framed so all six governorates sit in view at first paint. */
  const view = useMemo<{ center: [number, number]; zoom: number }>(
    () => ({ center: center ?? [33.2, 43.9], zoom: zoom ?? 6 }),
    [center, zoom]
  );

  useEffect(() => {
    let live = true;
    let created: import("leaflet").Map | null = null;
    let observer: ResizeObserver | null = null;
    let settle: number | undefined;

    (async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet.markercluster");
      if (!live || !host.current || map.current) return;

      created = L.map(host.current, {
        center: view.center,
        zoom: view.zoom,
        scrollWheelZoom: false,
        /* On a touch screen a one-finger drag would pan the map and the
           page could not be scrolled past it. Panning there is left to
           the zoom controls; a two-finger gesture overlay is deferred
           (plan §7). */
        dragging: !L.Browser.mobile,
        attributionControl: true,
      });
      /* A basemap with no place names (plan D7). The standard OSM tiles
         print each country's names in its own language, so the default
         frame over Iraq showed Hebrew city labels to the west, and
         tile.openstreetmap.org is not meant for production traffic.
         The outlets and governorates on top carry the names that
         matter. CARTO's terms must be confirmed before production
         (docs/DASHBOARD-UI-PLAN.md §7). */
      L.tileLayer("https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png", {
        attribution: "© OpenStreetMap contributors © CARTO",
        subdomains: "abcd",
        maxZoom: 19,
      }).addTo(created);
      map.current = created;
      setReady(true);

      /* Leaflet measures its container once, at construction. Inside a
         responsive grid that measurement is routinely taken before the
         layout settles, and the result is a map that paints a single
         square of tiles in the middle of a grey box — which is exactly
         what this did until the two lines below were added.

         So: re-measure immediately, again on a timer once layout has
         settled, and after that on every resize. Three belts, because
         each covers a case the others miss — the observer only fires
         when the size CHANGES, and the bad measurement happens before
         it starts watching, while a `requestAnimationFrame` never runs
         at all in a background tab, which is exactly where an
         automated check looks at the page. */
      created.invalidateSize();
      settle = window.setTimeout(() => created?.invalidateSize(), 120);
      observer = new ResizeObserver(() => created?.invalidateSize());
      observer.observe(host.current);
    })();

    return () => {
      live = false;
      observer?.disconnect();
      window.clearTimeout(settle);
      created?.remove();
      map.current = null;
      layer.current = null;
    };
    /* The frame is set once; changing it later would yank the map out
       from under a reader who had panned somewhere deliberately. */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Points are redrawn whenever the filters change. The whole cluster
     layer is replaced rather than diffed: at a thousand markers the
     rebuild is imperceptible, and a diff would be a second source of
     truth about what is on the map. */
  useEffect(() => {
    if (!ready || !map.current) return;
    let live = true;

    (async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet.markercluster");
      if (!live || !map.current) return;

      layer.current?.remove();

      const group = cluster
        ? (
            L as unknown as {
              markerClusterGroup: (o: Record<string, unknown>) => import("leaflet").LayerGroup;
            }
          ).markerClusterGroup({
        showCoverageOnHover: false,
        maxClusterRadius: 46,
        /* A cluster is coloured by what its members TYPICALLY look
           like, and ringed in red when any of them is critical.

           It used to take the colour of the worst outlet inside it.
           The intention was sound — a problem must not be averaged out
           of view — but at country zoom every bubble holds 130 to 237
           outlets, at least one of which is always critical, so all
           four painted red and the colour carried no information at
           all. The average says how the group is doing; the ring says
           somebody in there needs attention; and the bubble's tooltip
           counts them. Nothing is hidden and the map means something
           before you zoom in. */
        iconCreateFunction: (c: {
          getAllChildMarkers: () => { options: { band?: Band; metric?: number } }[];
        }) => {
          const kids = c.getAllChildMarkers();
          const bands = kids.map((m) => m.options.band ?? "average");
          const values = kids
            .map((m) => m.options.metric)
            .filter((v): v is number => typeof v === "number");

          const mean = values.length
            ? values.reduce((a, b) => a + b, 0) / values.length
            : null;
          /* Without a banding rule from the caller, fall back to the
             most common band among the members rather than the worst. */
          const typical: Band =
            mean !== null && bandOf
              ? bandOf(mean)
              : (["critical", "attention", "average", "strong"] as Band[])
                  .map((band) => ({ band, n: bands.filter((b) => b === band).length }))
                  .sort((a, b) => b.n - a.n)[0].band;

          const criticals = bands.filter((b) => b === "critical").length;
          const n = bands.length;
          const size = n > 200 ? 46 : n > 50 ? 40 : n > 10 ? 34 : 28;
          /* The cluster takes its members' band (the D1 ramp on the Vemi
             surface, the status colours in the portal), with its count
             in the text colour made for that fill. A cluster hiding
             critical outlets under a lighter band gets the alarm ring,
             so they are never averaged out of sight. */
          const ring =
            criticals && typical !== "critical"
              ? `0 0 0 2px var(--vm-surface), 0 0 0 4px ${MARK_ALARM}`
              : `0 0 0 2px var(--vm-surface)`;
          const edge = `inset 0 0 0 1.5px ${BAND_EDGE[typical]}, `;

          return L.divIcon({
            html: `<span title="${n} outlets${
              mean === null ? "" : `, averaging ${Math.round(mean)}`
            }${criticals ? ` · ${criticals} critical` : ""}" style="
              display:flex;align-items:center;justify-content:center;
              width:${size}px;height:${size}px;border-radius:999px;
              background:${BAND_COLOR[typical]};color:${BAND_ON[typical]};
              font:500 12px/1 var(--vm-font-mono);
              box-shadow:${edge}${ring}, var(--vm-shadow-raised);
            ">${n}</span>`,
            className: "vemi-cluster",
            iconSize: [size, size],
          });
        },
          })
        : L.layerGroup();

      for (const p of points) {
        /* Pins: the band fill, a surface ring, and critical drawn a step
           larger. The light step (Violet 100 here, yellow in the portal)
           takes its edge colour as the ring so it holds against the
           desaturated tiles. */
        const marker = L.circleMarker([p.lat, p.lng], {
          radius: p.radius ?? (p.band === "critical" ? 7 : 6),
          weight: 2,
          color: p.color ? "var(--vm-surface)" : BAND_RING[p.band],
          fillColor: p.color ?? BAND_COLOR[p.band],
          fillOpacity: p.color ? 0.9 : 1,
        }) as import("leaflet").CircleMarker & {
          options: { band?: Band; metric?: number };
        };
        marker.options.band = p.band;
        marker.options.metric = p.metric ?? p.value;
        marker.bindTooltip(
          `<strong>${p.name}</strong><br>${p.color ? "" : `${BAND_LABEL[p.band]} · `}${p.value}${unit}${
            p.meta ? `<br>${p.meta}` : ""
          }`,
          { direction: "top", offset: [0, -6] }
        );
        if (onSelect) marker.on("click", () => onSelect(p.id));
        group.addLayer(marker);
      }

      group.addTo(map.current);
      layer.current = group;
    })();

    return () => {
      live = false;
    };
  }, [points, ready, onSelect, unit, cluster, bandOf]);

  return (
    <div className="relative overflow-hidden rounded-md border border-line">
      <div ref={host} style={{ height }} className="z-0 w-full bg-bg" />
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-text-muted">
          Loading map…
        </div>
      )}
    </div>
  );
}
