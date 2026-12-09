
import {
  Smartphone,
  Shirt,
  Home,
  Sparkles,
  Dumbbell,
  ShoppingBasket,
  ArrowUpRight,
} from "lucide-react";

import Container from "../ui/Container";
import SectionHeading from "../common/SectionHeading";

const categories = [
  {
    name: "Electronics",
    description: "Smart gadgets and accessories",
    icon: Smartphone,
    color: "bg-blue-50 text-blue-600",
    href: "/categories/electronics",
  },
  {
    name: "Fashion",
    description: "Style for every occasion",
    icon: Shirt,
    color: "bg-pink-50 text-pink-600",
    href: "/categories/fashion",
  },
  {
    name: "Home & Living",
    description: "Make your space special",
    icon: Home,
    color: "bg-amber-50 text-amber-700",
    href: "/categories/home-living",
  },
  {
    name: "Beauty",
    description: "Everyday beauty essentials",
    icon: Sparkles,
    color: "bg-purple-50 text-purple-600",
    href: "/categories/beauty",
  },
  {
    name: "Sports",
    description: "Gear for an active lifestyle",
    icon: Dumbbell,
    color: "bg-green-50 text-green-600",
    href: "/categories/sports",
  },
  {
    name: "Daily Essentials",
    description: "Useful products for everyday life",
    icon: ShoppingBasket,
    color: "bg-orange-50 text-orange-600",
    href: "/categories/daily-essentials",
  },
];

function CategorySection() {
  return (
    <section className="section-spacing bg-white">
      <Container>
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Browse Collections"
            title="Shop by Category"
            description="Discover products across a range of categories, all in one convenient place."
          />

          <a
            href="/categories"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand transition hover:text-accent"
          >
            View All Categories
            <ArrowUpRight size={17} />
          </a>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <a
                key={category.name}
                href={category.href}
                className="group rounded-card border border-border bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-accent/50 hover:shadow-lg"
              >
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl ${category.color} transition-transform duration-300 group-hover:scale-110`}
                >
                  <Icon size={26} strokeWidth={1.8} />
                </div>

                <h3 className="mt-5 text-sm font-bold text-brand">
                  {category.name}
                </h3>

                <p className="mt-2 text-xs leading-5 text-text-secondary">
                  {category.description}
                </p>

                <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-accent opacity-0 transition-opacity group-hover:opacity-100">
                  Explore
                  <ArrowUpRight size={14} />
                </div>
              </a>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

export default CategorySection;
