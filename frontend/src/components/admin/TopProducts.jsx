
import { Package } from "lucide-react";

const products = [
  {
    name: "Premium Cotton Shirt",
    category: "Men's Fashion",
    sold: 128,
    revenue: "₹64,000",
    initials: "CS",
  },
  {
    name: "Classic Casual Shoes",
    category: "Footwear",
    sold: 96,
    revenue: "₹48,000",
    initials: "SH",
  },
  {
    name: "Leather Wallet",
    category: "Accessories",
    sold: 84,
    revenue: "₹25,200",
    initials: "LW",
  },
  {
    name: "Everyday Backpack",
    category: "Bags",
    sold: 67,
    revenue: "₹33,500",
    initials: "BP",
  },
];

function TopProducts() {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-#111827">
            Top Selling Products
          </h3>
          <p className="mt-1 text-xs text-gray-400">
            Popular products overview
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-#c49a50/10 text-#ad8540">
          <Package size={20} />
        </div>
      </div>

      <div className="mt-5 space-y-5">
        {products.map((product, index) => (
          <div
            key={product.name}
            className="flex items-center gap-3"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-#f8f7f4 text-xs font-bold text-#ad8540">
              {product.initials}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-gray-800">
                {product.name}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                {product.category} · {product.sold} sold
              </p>
            </div>

            <div className="text-right">
              <p className="text-sm font-bold text-#111827">
                {product.revenue}
              </p>
              <p className="mt-1 text-[10px] text-gray-400">
                #{index + 1}
              </p>
            </div>
          </div>
        ))}
      </div>

      <p className="mt-5 border-t border-gray-100 pt-4 text-xs text-gray-400">
        Sample product performance — real product data will be connected later.
      </p>
    </div>
  );
}

export default TopProducts;
