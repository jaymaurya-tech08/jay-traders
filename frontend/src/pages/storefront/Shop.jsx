
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import ProductCard from "../../components/shop/ProductCard";

import {
  getProducts,
  getCategories,
  getBrands,
} from "../../services/catalog";

const PAGE_SIZE = 12;

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [brand, setBrand] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [featured, setFeatured] = useState(false);
  const [ordering, setOrdering] = useState("-created_at");

  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  // Update URL search parameter.
  const setSearch = (value) => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);

        if (value.trim()) {
          next.set("search", value);
        } else {
          next.delete("search");
        }

        return next;
      },
      { replace: true }
    );
  };

  // Update URL category parameter.
  const setCategory = (value) => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);

        if (value) {
          next.set("category", value);
        } else {
          next.delete("category");
        }

        return next;
      },
      { replace: true }
    );
  };

  // Load categories and brands.
  useEffect(() => {
    let cancelled = false;

    const loadOptions = async () => {
      try {
        const [categoryData, brandData] = await Promise.all([
          getCategories(),
          getBrands(),
        ]);

        if (!cancelled) {
          setCategories(
            Array.isArray(categoryData)
              ? categoryData
              : categoryData.results || []
          );

          setBrands(
            Array.isArray(brandData)
              ? brandData
              : brandData.results || []
          );
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Catalogue options error:", err);
        }
      }
    };

    loadOptions();

    return () => {
      cancelled = true;
    };
  }, []);

  // Reset pagination when URL or filters change.
  // This is handled by the filter update functions below,
  // rather than synchronizing URL state inside an effect.

  // Load products whenever filters or page change.
  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      if (
        minPrice !== "" &&
        maxPrice !== "" &&
        Number(minPrice) > Number(maxPrice)
      ) {
        setProducts([]);
        setTotalCount(0);
        setError("Minimum price cannot exceed maximum price.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const params = {
          page,
          page_size: PAGE_SIZE,
          ordering,
        };

        if (search.trim()) params.search = search.trim();
        if (category) params.category = category;
        if (brand) params.brand = brand;
        if (minPrice !== "") params.min_price = minPrice;
        if (maxPrice !== "") params.max_price = maxPrice;
        if (featured) params.featured = "true";

        const data = await getProducts(params);

        if (!cancelled) {
          if (Array.isArray(data)) {
            setProducts(data);
            setTotalCount(data.length);
          } else {
            setProducts(data.results || []);
            setTotalCount(data.count || 0);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setProducts([]);
          setTotalCount(0);
          setError(
            err.response?.data?.detail ||
              err.response?.data?.price?.[0] ||
              "Unable to load products. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    const timer = setTimeout(loadProducts, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    search,
    category,
    brand,
    minPrice,
    maxPrice,
    featured,
    ordering,
    page,
  ]);

  // Clear all filters.
  const clearFilters = () => {
    setSearchParams({}, { replace: true });

    setBrand("");
    setMinPrice("");
    setMaxPrice("");
    setFeatured(false);
    setOrdering("-created_at");
    setPage(1);
  };

  // Update a filter and return to page one.
  const updateFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };

  const firstItem =
    totalCount === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;

  const lastItem = Math.min(page * PAGE_SIZE, totalCount);

  return (
    <main className="min-h-screen bg-[#fafafa]">
      {/* Shop hero */}
      <section className="bg-brand px-5 py-16 text-white md:py-24">
        <div className="mx-auto max-w-7xl">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.3em] text-gray-400">
            JAY TRADERS COLLECTION
          </p>

          <h1 className="max-w-3xl text-4xl font-bold tracking-tight md:text-6xl">
            Discover products.
            <br />
            Find your style.
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-7 text-gray-300 md:text-base">
            Explore our collection of carefully selected products
            and discover something you'll love.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 md:py-14">
        {/* Heading and search */}
        <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
              Explore our store
            </p>

            <h2 className="mt-2 text-3xl font-bold text-gray-950">
              All Products
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              {loading
                ? "Loading products..."
                : `${totalCount} products found`}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 sm:min-w-64">
              <Search size={18} className="text-gray-400" />

              <input
                type="search"
                placeholder="Search products..."
                value={search}
                onChange={(e) =>
                  updateFilter(setSearch, e.target.value)
                }
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>

            <select
              value={ordering}
              onChange={(e) =>
                updateFilter(setOrdering, e.target.value)
              }
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none"
            >
              <option value="-created_at">Newest first</option>
              <option value="created_at">Oldest first</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
              <option value="-name">Name: Z to A</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_1fr]">
          {/* Sidebar filters */}
          <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-5">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-bold text-gray-900">
                <SlidersHorizontal size={17} />
                Filters
              </h3>

              <button
                onClick={clearFilters}
                className="text-xs font-semibold text-gray-500 hover:text-black"
              >
                Clear all
              </button>
            </div>

            {/* Categories */}
            <div className="border-t border-gray-100 py-5">
              <h4 className="mb-3 text-sm font-semibold">
                Categories
              </h4>

              <div className="space-y-3">
                <button
                  onClick={() => updateFilter(setCategory, "")}
                  className={`block text-left text-sm ${
                    !category
                      ? "font-bold text-black"
                      : "text-gray-500 hover:text-black"
                  }`}
                >
                  All Categories
                </button>

                {categories.map((item) => (
                  <button
                    key={item.id}
                    onClick={() =>
                      updateFilter(setCategory, item.slug)
                    }
                    className={`block text-left text-sm ${
                      category === item.slug
                        ? "font-bold text-black"
                        : "text-gray-500 hover:text-black"
                    }`}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Brands */}
            <div className="border-t border-gray-100 py-5">
              <h4 className="mb-3 text-sm font-semibold">
                Brands
              </h4>

              <select
                value={brand}
                onChange={(e) =>
                  updateFilter(setBrand, e.target.value)
                }
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none"
              >
                <option value="">All Brands</option>

                {brands.map((item) => (
                  <option key={item.id} value={item.slug}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Price range */}
            <div className="border-t border-gray-100 py-5">
              <h4 className="mb-3 text-sm font-semibold">
                Price Range (₹)
              </h4>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) =>
                    updateFilter(setMinPrice, e.target.value)
                  }
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-gray-900"
                />

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) =>
                    updateFilter(setMaxPrice, e.target.value)
                  }
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-gray-900"
                />
              </div>
            </div>

            {/* Featured */}
            <div className="border-t border-gray-100 py-5">
              <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-gray-700">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) =>
                    updateFilter(setFeatured, e.target.checked)
                  }
                  className="h-4 w-4 accent-black"
                />
                Featured products only
              </label>
            </div>
          </aside>

          {/* Product results */}
          <div>
            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className="aspect-4/5 animate-pulse rounded-2xl bg-gray-200"
                  />
                ))}
              </div>
            ) : products.length > 0 ? (
              <>
                <div className="mb-5 flex items-center justify-between text-xs text-gray-500">
                  <span>
                    Showing {firstItem}–{lastItem} of {totalCount}
                  </span>

                  <span>
                    Page {page} of {Math.max(totalPages, 1)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-12 flex flex-wrap items-center justify-center gap-2">
                    <button
                      disabled={page <= 1}
                      onClick={() =>
                        setPage((current) => current - 1)
                      }
                      className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-gray-900 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft size={16} />
                      Previous
                    </button>

                    {Array.from(
                      { length: totalPages },
                      (_, index) => index + 1
                    )
                      .filter(
                        (number) =>
                          number === 1 ||
                          number === totalPages ||
                          Math.abs(number - page) <= 1
                      )
                      .map((number, index, visiblePages) => (
                        <span key={number} className="contents">
                          {index > 0 &&
                            number - visiblePages[index - 1] > 1 && (
                              <span className="px-1 text-gray-400">
                                ...
                              </span>
                            )}

                          <button
                            onClick={() => setPage(number)}
                            className={`h-11 min-w-11 rounded-lg border px-3 text-sm font-bold transition ${
                              page === number
                                ? "border-gray-950 bg-gray-950 text-white"
                                : "border-gray-200 bg-white text-gray-700 hover:border-gray-900"
                            }`}
                          >
                            {number}
                          </button>
                        </span>
                      ))}

                    <button
                      disabled={page >= totalPages}
                      onClick={() =>
                        setPage((current) => current + 1)
                      }
                      className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:border-gray-900 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-20 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                  <X size={20} className="text-gray-500" />
                </div>

                <h3 className="text-lg font-bold text-gray-900">
                  No products found
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Try changing your search or filters.
                </p>

                <button
                  onClick={clearFilters}
                  className="mt-5 rounded-xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
