
import { ArrowRight } from "lucide-react";
import Container from "../ui/Container";
import SectionHeading from "../common/SectionHeading";
import ProductCard from "../ui/ProductCard";

const products = [
  {
    id: 1,
    name: "Premium Wireless Headphones",
    slug: "premium-wireless-headphones",
    category: "Electronics",
    price: 2499,
    originalPrice: 3499,
    rating: 4.8,
    reviews: 124,
    badge: "Best Value",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&auto=format&fit=crop&q=85",
  },
  {
    id: 2,
    name: "Classic Everyday Sneakers",
    slug: "classic-everyday-sneakers",
    category: "Fashion",
    price: 1899,
    originalPrice: 2499,
    rating: 4.6,
    reviews: 86,
    badge: "Popular",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700&auto=format&fit=crop&q=85",
  },
  {
    id: 3,
    name: "Minimal Ceramic Table Lamp",
    slug: "minimal-ceramic-table-lamp",
    category: "Home & Living",
    price: 1499,
    originalPrice: 1999,
    rating: 4.7,
    reviews: 53,
    badge: "New",
    image:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700&auto=format&fit=crop&q=85",
  },
  {
    id: 4,
    name: "Luxury Skincare Essentials",
    slug: "luxury-skincare-essentials",
    category: "Beauty",
    price: 999,
    originalPrice: 1299,
    rating: 4.5,
    reviews: 72,
    badge: "",
    image:
      "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&auto=format&fit=crop&q=85",
  },
];

function FeaturedProducts() {
  return (
    <section className="section-spacing bg-ivory">
      <Container>
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Handpicked for You"
            title="Featured Products"
            description="Explore some of our selected products, chosen to bring quality and value to your everyday shopping."
          />

          <a
            href="/shop"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand transition hover:text-accent"
          >
            Explore All Products
            <ArrowRight size={17} />
          </a>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </Container>
    </section>
  );
}

export default FeaturedProducts;
