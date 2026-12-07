import type { Product, TeeColour } from "../types";

// Swatch order and look follow the Bosnian Dragons shop, plus dark grey.
export const TEE_COLOURS: TeeColour[] = ["black", "grey", "blue", "white"];

export const TEE_LABEL: Record<TeeColour, string> = {
  black: "Black",
  grey: "Dark Grey",
  blue: "Navy",
  white: "White",
};

export const TEE_HEX: Record<TeeColour, string> = {
  black: "#141414",
  grey: "#3e3e3e",
  blue: "#0f1432",
  white: "#ffffff",
};

/** Tee colours a product's design is sold in, in swatch order. */
export function teeColours(product: Product): TeeColour[] {
  return TEE_COLOURS.filter((c) => product.mockups?.[c]);
}
