
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Check,
  ChevronRight,
  Package,
  ShieldCheck,
  Truck,
  RotateCcw,
  ShoppingBag,
  Heart,
  Image as ImageIcon,
} from "lucide-react";

import {
  getProduct,
  getProducts,
} from "../../services/catalog";

import ProductCard from "../../components/shop/ProductCard";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
function formatPrice(price) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(price));
}

function ProductDetail() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const {
  addItem: addWishlistItem,
  removeItem: removeWishlistItem,
  isInWishlist,
} = useWishlist();

  const [addingToCart, setAddingToCart] = useState(false);
  const [cartMessage, setCartMessage] = useState("");

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);

  const [loading, setLoading] = useState(true);
  const [relatedLoading, setRelatedLoading] = useState(false);
  const [error, setError] = useState("");
  const handleAddToCart = async () => {
  if (!product) return;

  setAddingToCart(true);
  setCartMessage("");

  try {
    await addItem(product, selectedVariant, 1);
    setCartMessage("Product added to your shopping cart.");
  } catch (err) {
    setCartMessage(
      err.response?.data?.detail ||
        err.message ||
        "Unable to add this product."
    );
  } finally {
    setAddingToCart(false);
  }
};

  useEffect(() => {
    let cancelled = false;

    const loadProduct = async () => {
      setLoading(true);
      setError("");
      setProduct(null);
      setRelatedProducts([]);
      setSelectedImage(0);
      setSelectedVariant(null);

      try {
        const data = await getProduct(slug);

        if (cancelled) return;

        setProduct(data);

        if (data.category_slug) {
          setRelatedLoading(true);

          try {
            const result = await getProducts({
              category: data.category_slug,
            });

            if (!cancelled) {
              const items = Array.isArray(result)
                ? result
                : result.results || [];

              setRelatedProducts(
                items
                  .filter((item) => item.id !== data.id)
                  .slice(0, 4)
              );
            }
          } catch (relatedError) {
            console.error(
              "Related products error:",
              relatedError
            );
          } finally {
            if (!cancelled) setRelatedLoading(false);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.status === 404
              ? "This product could not be found."
              : "Unable to load product details."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadProduct();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className="min-h-screen bg-white px-5 py-16">
        <div className="mx-auto grid max-w-7xl animate-pulse gap-10 lg:grid-cols-2">
          <div className="aspect-square rounded-3xl bg-gray-100" />
          <div className="space-y-5">
            <div className="h-5 w-1/3 rounded bg-gray-100" />
            <div className="h-10 w-3/4 rounded bg-gray-100" />
            <div className="h-8 w-1/3 rounded bg-gray-100" />
            <div className="h-28 rounded bg-gray-100" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center px-5 text-center">
        <h2 className="text-2xl font-bold text-gray-950">
          Product unavailable
        </h2>

        <p className="mt-3 text-sm text-gray-500">
          {error || "We couldn't find this product."}
        </p>

        <Link
          to="/shop"
          className="mt-6 rounded-xl bg-gray-950 px-6 py-3 text-sm font-semibold text-white"
        >
          Back to Shop
        </Link>
      </main>
    );
  }

  const images = product.images || [];

  const activeImage = images[selectedImage]?.image_url;

  const variants = (product.variants || []).filter(
    (variant) => variant.is_active
  );

  const displayPrice =
    selectedVariant?.price ?? product.price;

  const discount =
    product.compare_at_price &&
    Number(product.compare_at_price) > Number(displayPrice)
      ? Math.round(
          ((Number(product.compare_at_price) -
            Number(displayPrice)) /
            Number(product.compare_at_price)) *
            100
        )
      : null;
  const handleWishlistToggle = async () => {
  try {
    if (isInWishlist(product.id)) {
      await removeWishlistItem(product.id);
    } else {
      await addWishlistItem(product);
    }
  } catch (err) {
    console.error("Wishlist error:", err);
  }
};
  return (
    <main className="min-h-screen bg-[#fafafa]">
      <div className="mx-auto max-w-7xl px-5 py-8 md:py-12">

        {/* Breadcrumb */}
        <nav className="mb-8 flex flex-wrap items-center gap-2 text-xs text-gray-400">
          <Link to="/" className="hover:text-black">
            Home
          </Link>

          <ChevronRight size={14} />

          <Link to="/shop" className="hover:text-black">
            Shop
          </Link>

          <ChevronRight size={14} />

          <span>{product.category_name}</span>

          <ChevronRight size={14} />

          <span className="font-semibold text-gray-900">
            {product.name}
          </span>
        </nav>

        {/* Product section */}
        <section className="grid gap-10 lg:grid-cols-2 lg:gap-16">

          {/* Image gallery */}
          <div>
            <div className="group relative aspect-square overflow-hidden rounded-3xl bg-gray-100">
              {activeImage ? (
                <img
                  key={activeImage}
                  src={activeImage}
                  alt={
                    images[selectedImage]?.alt_text ||
                    product.name
                  }
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-gray-400">
                  <ImageIcon size={45} />
                  <span className="text-sm">
                    No product image available
                  </span>
                </div>
              )}

              {discount && (
                <span className="absolute left-5 top-5 rounded-full bg-red-600 px-4 py-2 text-xs font-bold text-white">
                  {discount}% OFF
                </span>
              )}

              {product.is_featured && (
                <span className="absolute right-5 top-5 rounded-full bg-gray-950 px-4 py-2 text-xs font-bold text-white">
                  FEATURED
                </span>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 0 && (
              <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
                {images.map((image, index) => (
                  <button
                    key={image.id}
                    onClick={() => setSelectedImage(index)}
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={selectedImage === index}
                    className={`aspect-square overflow-hidden rounded-xl border-2 bg-white transition ${
                      selectedImage === index
                        ? "border-gray-950"
                        : "border-transparent hover:border-gray-300"
                    }`}
                  >
                    <img
                      src={image.image_url}
                      alt={image.alt_text || product.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product information */}
          <div className="py-2 lg:py-5">

            <p className="text-xs font-bold uppercase tracking-[0.25em] text-gray-400">
              {product.brand_name || "JAY TRADERS"}
            </p>

            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-gray-950 md:text-5xl">
              {product.name}
            </h1>

            <p className="mt-3 text-sm text-gray-500">
              Category: {product.category_name}
            </p>

            {/* Price */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <span className="text-3xl font-bold text-gray-950">
                {formatPrice(displayPrice)}
              </span>

              {product.compare_at_price &&
                Number(product.compare_at_price) >
                  Number(displayPrice) && (
                  <span className="text-lg text-gray-400 line-through">
                    {formatPrice(product.compare_at_price)}
                  </span>
                )}

              {discount && (
                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                  Save {discount}%
                </span>
              )}
            </div>
            {/* Add to cart */}
<div className="mt-8 flex flex-col gap-3">
  <div className="flex gap-3">
    <button
      type="button"
      onClick={handleAddToCart}
      disabled={addingToCart || product.stock_quantity <= 0}
      className="flex flex-1 items-center justify-center gap-3 rounded-xl bg-gray-950 px-6 py-4 text-sm font-bold text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:bg-gray-400"
    >
      <ShoppingBag size={19} />

      {addingToCart
        ? "Adding to cart..."
        : product.stock_quantity <= 0
          ? "Out of Stock"
          : "Add to Cart"}
    </button>

    <button
      type="button"
      onClick={handleWishlistToggle}
      aria-label={
        isInWishlist(product.id)
          ? "Remove from wishlist"
          : "Add to wishlist"
      }
      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-gray-300 bg-white transition hover:border-red-400 hover:bg-red-50"
    >
      <Heart
        size={22}
        className={
          isInWishlist(product.id)
            ? "fill-red-500 text-red-500"
            : "text-gray-700"
        }
      />
    </button>
  </div>

  {cartMessage && (
    <p className="text-center text-sm text-gray-600">
      {cartMessage}

      {cartMessage.startsWith("Product added") && (
        <>
          {" "}
          <Link to="/cart" className="font-bold underline">
            View Cart
          </Link>
        </>
      )}
    </p>
  )}
</div>

            {product.short_description && (
              <p className="mt-6 text-sm leading-7 text-gray-600">
                {product.short_description}
              </p>
            )}

            {/* Variants */}
            {variants.length > 0 && (
              <div className="mt-9 border-t border-gray-200 pt-7">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-gray-950">
                    Select product option
                  </h3>

                  {selectedVariant && (
                    <button
                      onClick={() => setSelectedVariant(null)}
                      className="text-xs font-semibold text-gray-500 hover:text-black"
                    >
                      Clear selection
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {variants.map((variant) => {
                    const active =
                      selectedVariant?.id === variant.id;

                    return (
                      <button
                        key={variant.id}
                        onClick={() =>
                          setSelectedVariant(
                            active ? null : variant
                          )
                        }
                        className={`rounded-xl border p-4 text-left transition ${
                          active
                            ? "border-gray-950 bg-gray-950 text-white"
                            : "border-gray-200 bg-white text-gray-900 hover:border-gray-500"
                        }`}
                      >
                        <span className="block text-sm font-bold">
                          {variant.name}
                        </span>

                        {variant.price && (
                          <span
                            className={`mt-2 block text-xs ${
                              active
                                ? "text-gray-300"
                                : "text-gray-500"
                            }`}
                          >
                            {formatPrice(variant.price)}
                          </span>
                        )}

                        {active && (
                          <span className="mt-2 flex items-center gap-1 text-xs">
                            <Check size={13} />
                            Selected
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Variant attributes */}
                {selectedVariant &&
                  Object.keys(
                    selectedVariant.attributes || {}
                  ).length > 0 && (
                    <div className="mt-5 rounded-xl border border-gray-200 bg-white p-4">
                      <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-400">
                        Selected option details
                      </h4>

                      <div className="grid grid-cols-2 gap-4">
                        {Object.entries(
                          selectedVariant.attributes
                        ).map(([key, value]) => (
                          <div key={key}>
                            <p className="text-xs capitalize text-gray-400">
                              {key.replaceAll("_", " ")}
                            </p>
                            <p className="mt-1 text-sm font-semibold text-gray-900">
                              {String(value)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            )}

            {/* SKU */}
            <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-5">
              <div className="flex items-center gap-3">
                <Package size={20} className="text-gray-500" />

                <div>
                  <p className="text-sm font-bold text-gray-900">
                    Product information
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    SKU: {selectedVariant?.sku || product.sku}
                  </p>
                </div>
              </div>
            </div>

            {/* Service information */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="flex items-center gap-3">
                <Truck size={20} className="shrink-0 text-gray-500" />
                <span className="text-xs font-medium text-gray-600">
                  Delivery information
                </span>
              </div>

              <div className="flex items-center gap-3">
                <ShieldCheck size={20} className="shrink-0 text-gray-500" />
                <span className="text-xs font-medium text-gray-600">
                  Secure shopping
                </span>
              </div>

              <div className="flex items-center gap-3">
                <RotateCcw size={20} className="shrink-0 text-gray-500" />
                <span className="text-xs font-medium text-gray-600">
                  Return policy
                </span>
              </div>
            </div>

            <p className="mt-8 border-t border-gray-200 pt-6 text-xs leading-6 text-gray-400">
              Delivery availability, shipping charges and return
              eligibility will be shown during checkout.
            </p>
          </div>
        </section>

        {/* Description */}
        <section className="mt-20 rounded-3xl border border-gray-200 bg-white p-6 md:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gray-400">
            Product information
          </p>

          <h2 className="mt-3 text-2xl font-bold text-gray-950">
            Description
          </h2>

          <p className="mt-5 max-w-4xl whitespace-pre-line text-sm leading-8 text-gray-600">
            {product.description ||
              product.short_description ||
              "No additional product description is available."}
          </p>
        </section>

        {/* Related products */}
        <section className="mt-20 pb-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-gray-400">
                You may also like
              </p>

              <h2 className="mt-2 text-3xl font-bold text-gray-950">
                Related Products
              </h2>
            </div>

            <Link
              to="/shop"
              className="text-sm font-semibold text-gray-600 hover:text-black"
            >
              Explore all products →
            </Link>
          </div>

          {relatedLoading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="aspect-4/5 animate-pulse rounded-2xl bg-gray-200"
                />
              ))}
            </div>
          ) : relatedProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">
              More products will appear here as our collection grows.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

export default ProductDetail;
