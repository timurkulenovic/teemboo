export type Size = "XS" | "S" | "M" | "L" | "XL" | "XXL";

/** Shop tabs: every tee is a faceless print from one of these */
export type Category = "Movies" | "Music" | "Sport";

/** Colours of the photo t-shirt blanks the printed designs come on */
export type TeeColour = "black" | "grey" | "blue" | "white";

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  /** Movies covers films and TV shows */
  category: Category;
  /** Photo mockups of the printed design, one per tee colour it is sold in */
  mockups: Partial<Record<TeeColour, string>>;
  description: string;
  details: string[];
  sizes: Size[];
  featured?: boolean;
  isNew?: boolean;
}

export interface CartItem {
  product: Product;
  size: Size;
  colour: TeeColour;
  quantity: number;
}
