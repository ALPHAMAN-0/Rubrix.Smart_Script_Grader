import { Atma, Caveat, Hind_Siliguri, IBM_Plex_Mono, Kalam, Tiro_Bangla } from "next/font/google";

// Type roles from "00 Foundations" in doc/SmartScriptGrader.pen.
export const display = Tiro_Bangla({ weight: "400", subsets: ["bengali", "latin"], variable: "--font-tiro", display: "swap" });
export const ui = Hind_Siliguri({ weight: ["400", "500", "600", "700"], subsets: ["bengali", "latin"], variable: "--font-hind", display: "swap" });
export const mono = IBM_Plex_Mono({ weight: ["400", "500", "600"], subsets: ["latin"], variable: "--font-plex-mono", display: "swap" });
/** Student handwriting in Bangla: blue ballpoint. */
export const handBn = Atma({ weight: ["400", "500"], subsets: ["bengali", "latin"], variable: "--font-atma", display: "swap" });
/** Student handwriting in English. */
export const handEn = Kalam({ weight: ["400"], subsets: ["latin"], variable: "--font-kalam", display: "swap" });
/** The teacher's red pen. */
export const pen = Caveat({ weight: ["500", "700"], subsets: ["latin"], variable: "--font-caveat", display: "swap" });

export const fontVariables = [display, ui, mono, handBn, handEn, pen].map((f) => f.variable).join(" ");
