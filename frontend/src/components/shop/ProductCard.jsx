
import { Link } from "react-router-dom";
import { ShoppingBag, ArrowUpRight } from "lucide-react";

function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(price));
}

export default function ProductCard({ product }) {
  const image = product.images?.[0]?.image_url;
  const discount =
    product.compare_at_price &&
    Number(product.compare_at_price) > Number(product.price)
      ? Math.round(
          ((Number(product.compare_at_price) - Number(product.price)) /
            Number(product.compare_at_price)) *
            100
        )
      : null;

  return (
    <article className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link
        to={`/product/${product.slug}`}
        className="relative block aspect-[4/4.5] overflow-hidden bg-gray-100"
      >
        {image ? (
          <img
            src={image}
            alt={product.images?.[0]?.alt_text || product.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-gray-400">
            No product image
          </div>
        )}

        {discount && (
          <span className="absolute left-3 top-3 rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white">
            {discount}% OFF
          </span>
        )}

        {product.is_featured && (
          <span className="absolute right-3 top-3 rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">
            Featured
          </span>
        )}

        <span className="absolute bottom-3 right-3 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-white text-gray-900 opacity-0 shadow transition group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight size={19} />
        </span>
      </Link>

      <div className="p-4">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-400">
          {product.brand_name || product.category_name}
        </p>

        <Link to={`/product/${product.slug}`}>
          <h3 className="line-clamp-2 min-h-12 text-sm font-semibold text-gray-900 transition hover:text-gray-500">
            {product.name}
          </h3>
        </Link>

        <p className="mt-2 text-lg font-bold text-gray-950">
          {formatPrice(product.price)}
        </p>

        {product.compare_at_price &&
          Number(product.compare_at_price) > Number(product.price) && (
            <p className="text-sm text-gray-400 line-through">
              {formatPrice(product.compare_at_price)}
            </p>
          )}

        <Link
          to={`/product/${product.slug}`}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-900 px-3 py-2.5 text-sm font-semibold text-gray-900 transition hover:bg-gray-900 hover:text-white"
        >
          <ShoppingBag size={16} />
          View Product
        </Link>
      </div>
    </article>
  );
}
