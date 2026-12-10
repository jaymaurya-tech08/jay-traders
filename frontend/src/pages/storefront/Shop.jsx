
import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import ProductCard from "../../components/shop/ProductCard";
import {
  getProducts,
  getCategories,
  getBrands,
} from "../../services/catalog";

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [ordering, setOrdering] = useState("-created_at");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [categoryData, brandData] = await Promise.all([
          getCategories(),
          getBrands(),
        ]);

        setCategories(categoryData);
        setBrands(brandData);
      } catch (err) {
        console.error("Catalogue options error:", err);
      }
    };

    loadOptions();
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      setLoading(true);
      setError("");

      try {
        const params = { ordering };

        if (search.trim()) params.search = search.trim();
        if (category) params.category = category;
        if (brand) params.brand = brand;

        const data = await getProducts(params);

        if (!cancelled) {
          setProducts(Array.isArray(data) ? data : data.results || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.detail ||
              "Unable to load products. Please try again."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    const timer = setTimeout(loadProducts, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, category, brand, ordering]);

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setBrand("");
    setOrdering("-created_at");
  };

  return (
    <main className="min-h-screen bg-[#fafafa]">
      <section className="bg-[#111827] px-5 py-16 text-white md:py-24">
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
            Explore our collection of carefully selected products and discover
            something you'll love.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 md:py-14">
        <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
              Explore our store
            </p>
            <h2 className="mt-2 text-3xl font-bold text-gray-950">
              All Products
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              {products.length} products found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 sm:min-w-64">
              <Search size={18} className="text-gray-400" />
              <input
                type="search"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>

            <select
              value={ordering}
              onChange={(e) => setOrdering(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none"
            >
              <option value="-created_at">Newest first</option>
              <option value="price">Price: Low to High</option>
              <option value="-price">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[230px_1fr]">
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

            <div className="border-t border-gray-100 py-5">
              <h4 className="mb-3 text-sm font-semibold">Categories</h4>

              <div className="space-y-3">
                <button
                  onClick={() => setCategory("")}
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
                    onClick={() => setCategory(item.slug)}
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

            <div className="border-t border-gray-100 py-5">
              <h4 className="mb-3 text-sm font-semibold">Brands</h4>

              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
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
          </aside>

          <div>
            {error && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <div
                    key={item}
                    className="aspect-[4/5] animate-pulse rounded-2xl bg-gray-200"
                  />
                ))}
              </div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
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
