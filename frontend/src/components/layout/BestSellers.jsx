
import { TrendingUp } from "lucide-react";
import Container from "../ui/Container";
import SectionHeading from "../common/SectionHeading";
import ProductCard from "../ui/ProductCard";

const bestSellers = [
  {
    id: 5,
    name: "Modern Smart Watch",
    slug: "modern-smart-watch",
    category: "Electronics",
    price: 3299,
    originalPrice: 4299,
    rating: 4.8,
    reviews: 215,
    badge: "Top Seller",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700&auto=format&fit=crop&q=85",
  },
  {
    id: 6,
    name: "Premium Leather Handbag",
    slug: "premium-leather-handbag",
    category: "Fashion",
    price: 2199,
    originalPrice: 2999,
    rating: 4.7,
    reviews: 148,
    badge: "Popular",
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=700&auto=format&fit=crop&q=85",
  },
  {
    id: 7,
    name: "Modern Home Decor Vase",
    slug: "modern-home-decor-vase",
    category: "Home & Living",
    price: 799,
    originalPrice: 1099,
    rating: 4.6,
    reviews: 97,
    badge: "",
    image:
      "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=700&auto=format&fit=crop&q=85",
  },
  {
    id: 8,
    name: "Essential Skincare Set",
    slug: "essential-skincare-set",
    category: "Beauty",
    price: 1199,
    originalPrice: 1599,
    rating: 4.9,
    reviews: 184,
    badge: "Customer Favorite",
    image:
      "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?w=700&auto=format&fit=crop&q=85",
  },
];

function BestSellers() {
  return (
    <section className="section-spacing bg-ivory">
      <Container>
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Customer Favorites"
            title="Our Best Sellers"
            description="Discover popular picks that customers love across our collections."
          />

          <div className="inline-flex items-center gap-2 text-sm font-semibold text-success">
            <TrendingUp size={18} />
            Popular Choices
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </Container>
    </section>
  );
}

export default BestSellers;
