
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import Container from "../ui/Container";
import SectionHeading from "../common/SectionHeading";
import ProductCard from "../shop/ProductCard";
import { getProducts } from "../../services/catalog";

function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadProducts = async () => {
      try {
        const data = await getProducts({
          featured: "true",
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
        console.error("Featured products error:", err);

        if (!cancelled) {
          setError("Featured products could not be loaded.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="section-spacing bg-ivory">
      <Container>
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Handpicked for You"
            title="Featured Products"
            description="Explore selected products from the JAY TRADERS collection."
          />

          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand transition hover:text-accent"
          >
            Explore All Products
            <ArrowRight size={17} />
          </Link>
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
              Featured products coming soon
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Products marked as featured in the admin dashboard will appear here.
            </p>
            <Link
              to="/shop"
              className="mt-5 inline-flex rounded-xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white"
            >
              Browse all products
            </Link>
          </div>
        )}
      </Container>
    </section>
  );
}

export default FeaturedProducts;
