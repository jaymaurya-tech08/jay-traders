
import { Heart, Star } from "lucide-react";

function ProductCard({ product }) {
  return (
    <article className="group overflow-hidden rounded-card border border-border bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative overflow-hidden bg-ivory">
        <a href={`/products/${product.slug}`} aria-label={`View ${product.name}`}>
          <img
            src={product.image}
            alt={product.name}
            className="aspect-[4/4.5] w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        </a>

        {product.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-brand px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
            {product.badge}
          </span>
        )}

        <button
          type="button"
          aria-label={`Add ${product.name} to wishlist`}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand shadow-sm transition hover:bg-accent hover:text-white"
        >
          <Heart size={17} />
        </button>
      </div>

      <div className="p-4">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-accent">
          {product.category}
        </p>

        <a href={`/products/${product.slug}`}>
          <h3 className="mt-2 line-clamp-1 text-sm font-bold text-brand transition hover:text-accent">
            {product.name}
          </h3>
        </a>

        <div className="mt-2 flex items-center gap-1">
          <Star size={13} className="fill-amber-400 text-amber-400" />
          <span className="text-xs font-semibold text-brand">
            {product.rating}
          </span>
          <span className="text-xs text-text-secondary">
            ({product.reviews} reviews)
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <div>
            <span className="text-base font-bold text-brand">
              ₹{product.price.toLocaleString("en-IN")}
            </span>

            {product.originalPrice && (
              <span className="ml-2 text-xs text-text-secondary line-through">
                ₹{product.originalPrice.toLocaleString("en-IN")}
              </span>
            )}
          </div>

          <a
            href={`/products/${product.slug}`}
            className="rounded-button bg-brand px-3 py-2 text-xs font-semibold text-white transition hover:bg-accent"
          >
            View
          </a>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
