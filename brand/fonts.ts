import localFont from "next/font/local";

/* The brand faces, self-hosted from brand/fonts (SIL OFL): Inter for
   everything (v2.0), IBM Plex Mono for codes only, IBM Plex Sans Arabic.

   next/font rather than the kit's @font-face sheet: it preloads the
   files, generates a metric-matched fallback so the swap does not shift
   the layout, and bundles the files into the build (the Vercel build
   once failed on fonts it could not reach).

   Each loader exposes a private variable; brand/tokens.css turns them
   into the --vm-font-* stacks everything else uses. v2.0 titles are
   Inter 700. */

/* Inter (brand v2.0) is one variable file per script range. next/font
   can't give one family two unicode ranges, so Latin Extended is a second
   loader that the stack falls through to; only Latin is preloaded. The
   files and their OFL licence are the platform's (apps/portal/brand/fonts). */
export const inter = localFont({
  src: [{ path: "./fonts/Inter-Variable-latin.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-inter",
  display: "swap",
});

export const interExt = localFont({
  src: [{ path: "./fonts/Inter-Variable-latin-ext.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-inter-ext",
  display: "swap",
  preload: false,
});

export const plexMono = localFont({
  src: [
    { path: "./fonts/IBMPlexMono-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/IBMPlexMono-Medium.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-plex-mono",
  display: "swap",
});

/* Arabic ships with the tokens but is not preloaded: no English page
   sets Arabic yet, and a preload nobody uses costs every visitor. */
export const plexSansArabic = localFont({
  src: [
    { path: "./fonts/IBMPlexSansArabic-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/IBMPlexSansArabic-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/IBMPlexSansArabic-SemiBold.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-plex-arabic",
  display: "swap",
  preload: false,
});

export const fontVariables = [
  inter.variable,
  interExt.variable,
  plexMono.variable,
  plexSansArabic.variable,
].join(" ");
