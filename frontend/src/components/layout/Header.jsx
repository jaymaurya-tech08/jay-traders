
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  UserRound,
  Heart,
  ShoppingBag,
  Menu,
  X,
} from "lucide-react";

import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";

const navigation = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "/shop" },
  { name: "Categories", href: "/shop" },
];

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");

  const navigate = useNavigate();
  const { totalItems } = useCart();
  const { totalItems: wishlistCount } = useWishlist();

  const handleSearch = (event) => {
    event.preventDefault();

    const query = search.trim();

    navigate(
      query ? `/shop?search=${encodeURIComponent(query)}` : "/shop"
    );

    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white">
      <div className="container-width">
        <div className="flex min-h-20 items-center justify-between gap-5">
          <Link to="/" className="shrink-0">
            <span className="block text-2xl font-extrabold tracking-tight text-brand">
              JAY <span className="text-accent">TRADERS</span>
            </span>

            <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-text-secondary">
              Your Trusted Store
            </span>
          </Link>

          <form
            onSubmit={handleSearch}
            className="hidden max-w-md flex-1 items-center rounded-button border border-border bg-ivory px-4 py-2.5 md:flex"
          >
            <input
              type="search"
              placeholder="Search products..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full bg-transparent text-sm outline-none placeholder:text-text-secondary"
            />

            <button type="submit" aria-label="Search products">
              <Search size={19} className="text-brand" />
            </button>
          </form>

          <div className="flex items-center gap-4">
            <Link
              to="/account"
              aria-label="My account"
              className="hidden text-brand transition hover:text-accent sm:block"
            >
              <UserRound size={21} />
            </Link>

            <Link
              to="/wishlist"
              aria-label={`Wishlist, ${wishlistCount} items`}
              className="relative hidden text-brand transition hover:text-accent sm:block"
            >
              <Heart size={21} />

              {wishlistCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label={`Shopping cart, ${totalItems} items`}
              className="relative text-brand transition hover:text-accent"
            >
              <ShoppingBag size={22} />

              {totalItems > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((current) => !current)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="text-brand md:hidden"
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        <nav className="hidden items-center gap-9 pb-4 md:flex">
          {navigation.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              className="text-sm font-medium text-text-secondary transition hover:text-accent"
            >
              {item.name}
            </Link>
          ))}
        </nav>

        {menuOpen && (
          <nav className="border-t border-border py-4 md:hidden">
            <form
              onSubmit={handleSearch}
              className="mb-4 flex items-center rounded-button border border-border bg-ivory px-4 py-3"
            >
              <input
                type="search"
                placeholder="Search products..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full bg-transparent text-sm outline-none"
              />

              <button type="submit" aria-label="Search products">
                <Search size={19} className="text-brand" />
              </button>
            </form>

            <div className="flex flex-col">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-border py-3 text-sm font-medium text-brand transition hover:text-accent"
                >
                  {item.name}
                </Link>
              ))}

              <Link
                to="/account"
                onClick={() => setMenuOpen(false)}
                className="border-b border-border py-3 text-sm font-medium text-brand"
              >
                My Account
              </Link>

              <Link
                to="/wishlist"
                onClick={() => setMenuOpen(false)}
                className="border-b border-border py-3 text-sm font-semibold text-brand"
              >
                Wishlist ({wishlistCount})
              </Link>

              <Link
                to="/cart"
                onClick={() => setMenuOpen(false)}
                className="border-b border-border py-3 text-sm font-semibold text-brand"
              >
                Shopping Cart ({totalItems})
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}

export default Header;
