export type Size = "XS" | "S" | "M" | "L" | "XL" | "XXL";

/** Sub-group of the Faceless prints */
export type Theme = "Movies" | "Music" | "Sport";

/** Colours of the photo t-shirt blanks the printed designs come on */
export type TeeColour = "black" | "grey" | "blue" | "white";

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  /** Tailwind-friendly hex used to render the garment swatch */
  color: string;
  colorName: string;
  category: "Essentials" | "Collections" | "Limited" | "Faceless";
  /** for Faceless prints: Movies (films and TV), Music or Sport */
  theme?: Theme;
  /** Photo mockups of a printed design, one per tee colour it is sold in */
  mockups?: Partial<Record<TeeColour, string>>;
  description: string;
  details: string[];
  sizes: Size[];
  featured?: boolean;
  isNew?: boolean;
}

export interface CartItem {
  product: Product;
  size: Size;
  /** chosen tee colour, for products with photo mockups */
  colour?: TeeColour;
  quantity: number;
}
