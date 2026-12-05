import raw from "./tiger.svg?raw";
import { parseTigerSvg } from "./tigerShape";

/** The captain's tiger, read once from the one drawing both apps are made from. */
export const TIGER = parseTigerSvg(raw);
