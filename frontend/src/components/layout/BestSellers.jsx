
import { useEffect, useState } from "react";
import { TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";

import Container from "../ui/Container";
import SectionHeading from "../common/SectionHeading";
import ProductCard from "../shop/ProductCard";
import { getProducts } from "../../services/catalog";

function BestSellers() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadLatestProducts = async () => {
      try {
        const data = await getProducts({
          page_size: 4,
          ordering: "-created_at",
        });

        const results = Array.isArray(data)
          ? data
          : data.results || [];

        if (!cancelled) {
          setProducts(results);
        }
      } catch (err) {
        console.error("Latest products error:", err);

        if (!cancelled) {
          setError("New arrivals could not be loaded.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadLatestProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="section-spacing bg-ivory">
      <Container>
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Recently Added"
            title="New Arrivals"
            description="Discover the latest additions to our growing collection."
          />

          <div className="inline-flex items-center gap-2 text-sm font-semibold text-success">
            <TrendingUp size={18} />
            Fresh Collection
          </div>
        </div>

        {loading ? (
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="aspect-[4/5] animate-pulse rounded-2xl bg-gray-200"
              />
            ))}
          </div>
        ) : error ? (
          <p className="mt-10 rounded-xl bg-white p-6 text-center text-sm text-red-600">
            {error}
          </p>
        ) : products.length > 0 ? (
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-12 text-center">
            <h3 className="font-semibold text-gray-900">
              No products available yet
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              New products will appear here when they are added to the store.
            </p>
          </div>
        )}

        <div className="mt-8 text-center">
          <Link
            to="/shop"
            className="inline-flex items-center justify-center rounded-xl border border-gray-900 px-6 py-3 text-sm font-semibold text-gray-900 transition hover:bg-gray-900 hover:text-white"
          >
            View All Products
          </Link>
        </div>
      </Container>
    </section>
  );
}

export default BestSellers;
