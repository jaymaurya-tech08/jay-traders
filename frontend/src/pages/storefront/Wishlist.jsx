import { Link } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  Trash2,
} from "lucide-react";

import { useWishlist } from "../../context/WishlistContext";
import { useCart } from "../../context/CartContext";

function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(price));
}

export default function Wishlist() {
  const {
    items,
    loading,
    error,
    totalItems,
    removeItem,
    emptyWishlist,
  } = useWishlist();

  const { addItem } = useCart();

  const handleMoveToCart = async (item) => {
    try {
      await addItem(item.product, null, 1);
      await removeItem(item.product_id);
    } catch (err) {
      alert(
        err.response?.data?.detail ||
          err.message ||
          "Unable to add this product to your cart."
      );
    }
  };

  if (loading) {
    return (
      <main className="min-h-[60vh] px-5 py-16">
        <div className="mx-auto max-w-6xl animate-pulse space-y-5">
          <div className="h-10 w-64 rounded bg-gray-200" />
          <div className="h-32 rounded-2xl bg-gray-100" />
          <div className="h-32 rounded-2xl bg-gray-100" />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fafafa] px-5 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-gray-400">
              Your favourites
            </p>

            <h1 className="mt-3 text-3xl font-bold text-gray-950 md:text-4xl">
              My Wishlist
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              {totalItems} saved product(s)
            </p>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={emptyWishlist}
              className="flex items-center gap-2 text-sm font-semibold text-red-600 hover:text-red-800"
            >
              <Trash2 size={17} />
              Clear Wishlist
            </button>
          )}
        </div>

        {error && (
          <p className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        {items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-gray-300 bg-white px-6 py-20 text-center">
            <Heart
              size={45}
              className="mx-auto text-gray-300"
            />

            <h2 className="mt-5 text-xl font-bold text-gray-900">
              Your wishlist is empty
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Save products you love and find them here later.
            </p>

            <Link
              to="/shop"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gray-950 px-6 py-3 text-sm font-semibold text-white hover:bg-gray-700"
            >
              <ShoppingBag size={17} />
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => {
              const product = item.product;
              const image = product.images?.[0]?.image_url;

              return (
                <article
                  key={item.product_id}
                  className="flex flex-col gap-5 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center"
                >
                  <Link
                    to={`/product/${product.slug}`}
                    className="h-32 w-full shrink-0 overflow-hidden rounded-xl bg-gray-100 sm:w-32"
                  >
                    {image ? (
                      <img
                        src={image}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-gray-400">
                        No image
                      </div>
                    )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                      {product.brand_name ||
                        product.category_name ||
                        "JAY TRADERS"}
                    </p>

                    <Link
                      to={`/product/${product.slug}`}
                      className="mt-2 block text-lg font-bold text-gray-950 hover:text-gray-600"
                    >
                      {product.name}
                    </Link>

                    <p className="mt-2 text-lg font-bold text-gray-900">
                      {formatPrice(product.price)}
                    </p>

                    <p
                      className={`mt-1 text-xs font-semibold ${
                        product.stock_quantity > 0
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {product.stock_quantity > 0
                        ? "In Stock"
                        : "Out of Stock"}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={product.stock_quantity <= 0}
                      onClick={() => handleMoveToCart(item)}
                      className="flex items-center justify-center gap-2 rounded-xl bg-gray-950 px-4 py-3 text-xs font-bold text-white hover:bg-gray-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                    >
                      <ShoppingBag size={16} />
                      Move to Cart
                    </button>

                    <button
                      type="button"
                      onClick={() => removeItem(item.product_id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="flex items-center justify-center rounded-xl border border-gray-200 p-3 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}