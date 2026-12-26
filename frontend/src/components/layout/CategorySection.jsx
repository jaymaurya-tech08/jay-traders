
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Smartphone,
  Shirt,
  House,
  Sparkles,
  Dumbbell,
  ShoppingBasket,
  Shapes,
  ArrowUpRight,
} from "lucide-react";

import Container from "../ui/Container";
import SectionHeading from "../common/SectionHeading";
import { getCategories } from "../../services/catalog";

const categoryStyles = [
  "bg-blue-50 text-blue-600",
  "bg-pink-50 text-pink-600",
  "bg-amber-50 text-amber-700",
  "bg-purple-50 text-purple-600",
  "bg-green-50 text-green-600",
  "bg-orange-50 text-orange-600",
];

function getCategoryIcon(name = "") {
  const value = name.toLowerCase();

  if (value.includes("electronic") || value.includes("mobile")) {
    return Smartphone;
  }

  if (value.includes("fashion") || value.includes("cloth")) {
    return Shirt;
  }

  if (value.includes("home") || value.includes("living")) {
    return House;
  }

  if (value.includes("beauty") || value.includes("skin")) {
    return Sparkles;
  }

  if (value.includes("sport") || value.includes("fitness")) {
    return Dumbbell;
  }

  if (value.includes("daily") || value.includes("essential")) {
    return ShoppingBasket;
  }

  return Shapes;
}

function CategorySection() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadCategories = async () => {
      try {
        const data = await getCategories();

        const results = Array.isArray(data)
          ? data
          : data.results || [];

        if (!cancelled) {
          setCategories(results);
        }
      } catch (err) {
        console.error("Homepage categories error:", err);

        if (!cancelled) {
          setError("Categories could not be loaded.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="section-spacing bg-white">
      <Container>
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Browse Collections"
            title="Shop by Category"
            description="Discover products across our available categories."
          />

          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand transition hover:text-accent"
          >
            View All Products
            <ArrowUpRight size={17} />
          </Link>
        </div>

        {loading ? (
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-44 animate-pulse rounded-2xl bg-gray-100"
              />
            ))}
          </div>
        ) : error ? (
          <p className="mt-10 rounded-xl bg-gray-50 p-6 text-center text-sm text-red-600">
            {error}
          </p>
        ) : categories.length > 0 ? (
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((category, index) => {
              const Icon = getCategoryIcon(category.name);
              const color = categoryStyles[index % categoryStyles.length];

              return (
                <Link
                  key={category.id}
                  to={`/shop?category=${encodeURIComponent(category.slug)}`}
                  className="group rounded-card border border-border bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-accent/50 hover:shadow-lg"
                >
                  <div
                    className={`flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl ${color} transition-transform duration-300 group-hover:scale-110`}
                  >
                    {category.image_url ? (
                      <img
                        src={category.image_url}
                        alt={category.name}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <Icon size={26} strokeWidth={1.8} />
                    )}
                  </div>

                  <h3 className="mt-5 text-sm font-bold text-brand">
                    {category.name}
                  </h3>

                  <p className="mt-2 line-clamp-2 text-xs leading-5 text-text-secondary">
                    {category.description || "Explore this collection."}
                  </p>

                  <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-accent opacity-0 transition-opacity group-hover:opacity-100">
                    Explore
                    <ArrowUpRight size={14} />
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-gray-300 px-5 py-12 text-center">
            <h3 className="font-semibold text-gray-900">
              Categories coming soon
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Active categories added in the admin dashboard will appear here.
            </p>
          </div>
        )}
      </Container>
    </section>
  );
}

export default CategorySection;
