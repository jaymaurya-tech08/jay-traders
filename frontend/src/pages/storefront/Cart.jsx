
import { Link } from "react-router-dom";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShoppingCart,
} from "lucide-react";

import { useCart } from "../../context/CartContext";

function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(price));
}

export default function Cart() {
  const {
    items,
    loading,
    error,
    totalItems,
    subtotal,
    changeQuantity,
    removeItem,
    emptyCart,
  } = useCart();

  const handleQuantity = async (item, quantity) => {
    try {
      await changeQuantity(item.id, quantity);
    } catch (err) {
      alert(
        err.response?.data?.detail ||
          err.message ||
          "Unable to update quantity."
      );
    }
  };

  const handleRemove = async (itemId) => {
    try {
      await removeItem(itemId);
    } catch (err) {
      alert(
        err.response?.data?.detail ||
          "Unable to remove this product."
      );
    }
  };

  const handleClear = async () => {
    if (!window.confirm("Remove all products from your cart?")) {
      return;
    }

    try {
      await emptyCart();
    } catch {
      alert("Unable to clear your cart.");
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-gray-500">
          Loading your shopping cart...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fafafa] px-5 py-12 md:py-16">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-gray-400">
            JAY TRADERS
          </p>

          <h1 className="mt-3 text-3xl font-bold text-gray-950 md:text-4xl">
            Shopping Cart
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {totalItems} {totalItems === 1 ? "item" : "items"} in your cart
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {items.length === 0 ? (
          <div className="rounded-3xl border border-gray-200 bg-white px-5 py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
              <ShoppingBag size={28} className="text-gray-500" />
            </div>

            <h2 className="mt-6 text-xl font-bold text-gray-950">
              Your cart is empty
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Discover products and add your favourites to the cart.
            </p>

            <Link
              to="/shop"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gray-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-gray-700"
            >
              <ShoppingCart size={17} />
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-[1fr_350px]">
            {/* Cart items */}
            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
              <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5 md:px-7">
                <h2 className="font-bold text-gray-950">
                  Cart Items
                </h2>

                <button
                  type="button"
                  onClick={handleClear}
                  className="text-xs font-semibold text-red-600 hover:text-red-800"
                >
                  Clear cart
                </button>
              </div>

              <div className="divide-y divide-gray-100">
                {items.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center md:p-7"
                  >
                    <Link
                      to={`/product/${item.product_slug}`}
                      className="h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-gray-100"
                    >
                      {item.product_image ? (
                        <img
                          src={item.product_image}
                          alt={item.product_name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-gray-400">
                          No image
                        </div>
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/product/${item.product_slug}`}
                        className="font-bold text-gray-950 hover:text-gray-500"
                      >
                        {item.product_name}
                      </Link>

                      {item.variant_name && (
                        <p className="mt-1 text-xs text-gray-500">
                          Option: {item.variant_name}
                        </p>
                      )}

                      <p className="mt-1 text-xs text-gray-400">
                        SKU: {item.product_sku}
                      </p>

                      <p className="mt-3 text-sm font-bold text-gray-900">
                        {formatPrice(item.unit_price)}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-4">
                        <div className="flex items-center rounded-lg border border-gray-200">
                          <button
                            type="button"
                            disabled={item.quantity <= 1}
                            onClick={() =>
                              handleQuantity(item, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="p-2.5 text-gray-600 hover:text-black disabled:opacity-30"
                          >
                            <Minus size={15} />
                          </button>

                          <span className="min-w-9 text-center text-sm font-semibold">
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              handleQuantity(item, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="p-2.5 text-gray-600 hover:text-black"
                          >
                            <Plus size={15} />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemove(item.id)}
                          className="flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-800"
                        >
                          <Trash2 size={14} />
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-xs text-gray-400">
                        Item total
                      </p>
                      <p className="mt-1 text-base font-bold text-gray-950">
                        {formatPrice(item.line_total)}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Order summary */}
            <aside className="rounded-2xl border border-gray-200 bg-white p-6 lg:sticky lg:top-28">
              <h2 className="text-lg font-bold text-gray-950">
                Order Summary
              </h2>

              <div className="mt-6 space-y-4 border-b border-gray-100 pb-6 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Items ({totalItems})</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>

                <div className="flex justify-between text-gray-500">
                  <span>Shipping</span>
                  <span className="text-xs">Calculated at checkout</span>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <span className="font-bold text-gray-950">
                  Subtotal
                </span>
                <span className="text-xl font-bold text-gray-950">
                  {formatPrice(subtotal)}
                </span>
              </div>

              <button
                type="button"
                disabled
                className="mt-7 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-gray-300 px-5 py-4 text-sm font-bold text-gray-600"
              >
                Checkout <ArrowRight size={17} />
              </button>

              <p className="mt-3 text-center text-xs leading-5 text-gray-400">
                Checkout and delivery options will be enabled in Step 31.
              </p>

              <Link
                to="/shop"
                className="mt-5 block text-center text-sm font-semibold text-gray-600 hover:text-black"
              >
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
