import {
  Bebas_Neue,
  Caveat,
  Fraunces,
  Noto_Sans_Myanmar,
  Noto_Serif_Myanmar,
  Pacifico,
  Padauk,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Special_Elite,
} from "next/font/google";

/**
 * Handwriting for playful and letter-style templates. Latin only; Burmese
 * falls back. Not preloaded: only gifts use it, so pages without one skip it.
 */
export const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-caveat",
  display: "swap",
  preload: false,
});

/*
 * Preloading: only Jakarta (27 KB) is preloaded. A preloaded font downloads
 * at high priority beside the stylesheet, and on weak mobile data the
 * stylesheet is what holds up the first text: preloading every face (about
 * 430 KB) put the first text on a phone at 7 to 11 s. The others download
 * once the page shows text that needs them, and until then the text shows in
 * a fallback (display: swap). The Myanmar faces carry a unicode-range, so
 * English pages never fetch them.
 */

/** Interface text. */
export const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

/**
 * Wordmark and gift headings. Optical size only: the SOFT axis, which nothing
 * sets, nearly doubled the file (117 KB to 65 KB without it).
 */
export const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  axes: ["opsz"],
  preload: false,
});

/**
 * Burmese interface text. Only the myanmar subset is loaded. One variable
 * file (150 KB) for every weight: Google serves a single static weight at
 * 46 KB, but two or more come back as the whole variable file each.
 */
export const notoSansMyanmar = Noto_Sans_Myanmar({
  subsets: ["myanmar"],
  variable: "--font-myanmar",
  display: "swap",
  preload: false,
});

/** Burmese headings. A page fetches only the weights it uses. */
export const notoSerifMyanmar = Noto_Serif_Myanmar({
  subsets: ["myanmar"],
  weight: ["400", "600", "700"],
  variable: "--font-myanmar-serif",
  display: "swap",
  preload: false,
});

/*
 * Extra faces a creator can pick for a text on a gift, see
 * components/gift/text-fonts.ts. Not preloaded: a browser fetches one only
 * when a gift on the page actually uses it.
 */

/** Rounded brush script. Latin only; Burmese falls back. */
export const pacifico = Pacifico({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pacifico",
  display: "swap",
  preload: false,
});

/** High-contrast serif for elegant headings. Latin only; Burmese falls back. */
export const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
  preload: false,
});

/** Tall poster capitals. Latin only; Burmese falls back. */
export const bebasNeue = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bebas",
  display: "swap",
  preload: false,
});

/** Worn typewriter. Latin only; Burmese falls back. */
export const specialElite = Special_Elite({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-special-elite",
  display: "swap",
  preload: false,
});

/** A third Burmese face beside the two Noto ones, with its own Latin. */
export const padauk = Padauk({
  subsets: ["latin", "myanmar"],
  weight: ["400", "700"],
  variable: "--font-padauk-face",
  display: "swap",
  preload: false,
});

export const fontVariables = [
  jakarta.variable,
  fraunces.variable,
  caveat.variable,
  notoSansMyanmar.variable,
  notoSerifMyanmar.variable,
  pacifico.variable,
  playfair.variable,
  bebasNeue.variable,
  specialElite.variable,
  padauk.variable,
].join(" ");
