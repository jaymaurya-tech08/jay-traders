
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

  const closeMenu = () => setMenuOpen(false);

  const iconClass =
    "relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-brand transition hover:bg-ivory hover:text-accent";

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white">
      <div className="container-width">
        {/* Main header row */}
        <div className="flex min-h-[68px] items-center justify-between gap-2 sm:min-h-[76px] sm:gap-4">
          {/* Brand */}
          <Link
            to="/"
            onClick={closeMenu}
            className="min-w-0 shrink-0"
          >
            <span className="block whitespace-nowrap text-lg font-extrabold tracking-tight text-brand sm:text-2xl">
              JAY <span className="text-accent">TRADERS</span>
            </span>

            <span className="block text-[8px] font-medium uppercase tracking-[0.2em] text-text-secondary sm:text-[10px] sm:tracking-[0.25em]">
              Your Trusted Store
            </span>
          </Link>

          {/* Desktop search */}
          <form
            onSubmit={handleSearch}
            className="hidden max-w-md flex-1 items-center rounded-button border border-border bg-ivory px-4 py-2.5 md:flex"
          >
            <input
              type="search"
              placeholder="Search products..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full bg-transparent text-sm outline-none"
            />

            <button
              type="submit"
              aria-label="Search products"
              className="flex h-8 w-8 shrink-0 items-center justify-center"
            >
              <Search size={19} className="text-brand" />
            </button>
          </form>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Link
              to="/account"
              aria-label="My account"
              className={`${iconClass} hidden sm:flex`}
            >
              <UserRound size={21} />
            </Link>

            <Link
              to="/wishlist"
              aria-label={`Wishlist, ${wishlistCount} items`}
              className={`${iconClass} hidden sm:flex`}
            >
              <Heart size={21} />

              {wishlistCount > 0 && (
                <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label={`Shopping cart, ${totalItems} items`}
              className={iconClass}
            >
              <ShoppingBag size={21} />

              {totalItems > 0 && (
                <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
                  {totalItems > 99 ? "99+" : totalItems}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((current) => !current)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              className={`${iconClass} md:hidden`}
            >
              {menuOpen ? <X size={23} /> : <Menu size={23} />}
            </button>
          </div>
        </div>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-9 pb-4 md:flex">
          <Link
            to="/"
            className="text-sm font-medium text-text-secondary transition hover:text-accent"
          >
            Home
          </Link>

          <Link
            to="/shop"
            className="text-sm font-medium text-text-secondary transition hover:text-accent"
          >
            Shop
          </Link>
        </nav>

        {/* Mobile navigation */}
        {menuOpen && (
          <nav
            id="mobile-navigation"
            className="border-t border-border py-4 md:hidden"
          >
            <form
              onSubmit={handleSearch}
              className="mb-4 flex min-h-12 items-center rounded-button border border-border bg-ivory px-3"
            >
              <input
                type="search"
                placeholder="Search products..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full bg-transparent px-1 text-base outline-none"
              />

              <button
                type="submit"
                aria-label="Search products"
                className="flex h-10 w-10 shrink-0 items-center justify-center"
              >
                <Search size={19} className="text-brand" />
              </button>
            </form>

            <div className="flex flex-col">
              {[
                { label: "Home", to: "/" },
                { label: "Shop All Products", to: "/shop" },
                { label: "My Account", to: "/account" },
                { label: `Wishlist (${wishlistCount})`, to: "/wishlist" },
                { label: `Shopping Cart (${totalItems})`, to: "/cart" },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={closeMenu}
                  className="flex min-h-12 items-center border-b border-border py-3 text-sm font-medium text-brand transition hover:text-accent"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}

export default Header;
