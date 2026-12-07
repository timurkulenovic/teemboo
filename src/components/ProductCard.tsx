import { useState } from "react";
import { Link } from "react-router-dom";
import type { Product, TeeColour } from "../types";
import { formatPrice } from "../utils/format";
import { TEE_HEX, TEE_LABEL, teeColours } from "../utils/tee";
import ProductImage from "./ProductImage";

interface ProductCardProps {
  product: Product;
  index?: number;
}

// Laid out like the Bosnian Dragons shop: the tee photo sits straight on the page (its white
// background is multiplied away), with a centred title, price and colour dots that swap the photo.
export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const colours = teeColours(product);
  const [hovered, setHovered] = useState<TeeColour | null>(null);
  const shown = hovered ?? colours[0];
  const photo = shown ? product.mockups?.[shown] : undefined;

  return (
    <Link
      to={`/shop/${product.id}`}
      className="group block text-center fade-up"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-paper">
        {photo ? (
          <img
            src={photo}
            alt={`${product.name}, ${TEE_LABEL[shown]}`}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-contain p-4 mix-blend-multiply transition duration-300 group-hover:scale-105"
          />
        ) : (
          <ProductImage
            color={product.color}
            colorName={product.colorName}
            className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        )}
        <div className="absolute left-3 top-3 flex gap-2">
          {product.isNew && (
            <span className="bg-paper/90 px-2 py-1 text-[10px] uppercase tracking-[0.18em] text-ink">
              New
            </span>
          )}
          {product.category === "Limited" && (
            <span className="bg-ink px-2 py-1 text-[10px] uppercase tracking-[0.18em] text-paper">
              Limited
            </span>
          )}
        </div>
      </div>
      <h3 className="mt-3 line-clamp-1 text-xs font-semibold">{product.name}</h3>
      <p className="mt-0.5 text-xs text-stone">{formatPrice(product.price)}</p>
      {colours.length > 1 && (
        <div
          className="mt-2 flex items-center justify-center gap-1.5"
          aria-label={colours.map((c) => TEE_LABEL[c]).join(", ")}
          onMouseLeave={() => setHovered(null)}
        >
          {colours.map((c) => (
            <span
              key={c}
              title={TEE_LABEL[c]}
              onMouseEnter={() => setHovered(c)}
              style={{ backgroundColor: TEE_HEX[c] }}
              className={`h-3.5 w-3.5 rounded-full border border-ink/25 ${c === shown ? "ring-1 ring-ink ring-offset-2" : ""}`}
            />
          ))}
        </div>
      )}
    </Link>
  );
}
