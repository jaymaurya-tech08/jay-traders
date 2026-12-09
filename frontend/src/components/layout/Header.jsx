
import { useState } from "react";
import {
  Search,
  UserRound,
  Heart,
  ShoppingBag,
  Menu,
  X,
} from "lucide-react";

const navigation = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "/shop" },
  { name: "Categories", href: "/categories" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white">
      <div className="container-width">
        <div className="flex min-h-20 items-center justify-between gap-5">

          {/* Logo */}
          <a href="/" className="shrink-0">
            <span className="block text-2xl font-extrabold tracking-tight text-brand">
              JAY <span className="text-accent">TRADERS</span>
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.25em] text-text-secondary">
              Your Trusted Store
            </span>
          </a>

          {/* Desktop Search */}
          <form
            className="hidden max-w-md flex-1 items-center rounded-button border border-border bg-ivory px-4 py-2.5 md:flex"
            onSubmit={(event) => event.preventDefault()}
          >
            <input
              type="search"
              placeholder="Search products..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-text-secondary"
            />
            <button type="submit" aria-label="Search">
              <Search size={19} className="text-brand" />
            </button>
          </form>

          {/* Action Icons */}
          <div className="flex items-center gap-4">
            <a
              href="/account"
              aria-label="My account"
              className="hidden text-brand transition hover:text-accent sm:block"
            >
              <UserRound size={21} />
            </a>

            <a
              href="/wishlist"
              aria-label="Wishlist"
              className="hidden text-brand transition hover:text-accent sm:block"
            >
              <Heart size={21} />
            </a>

            <a
              href="/cart"
              aria-label="Shopping cart"
              className="relative text-brand transition hover:text-accent"
            >
              <ShoppingBag size={22} />
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-white">
                0
              </span>
            </a>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="text-brand md:hidden"
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-9 pb-4 md:flex">
          {navigation.map((item) => (
            <a
              key={item.name}
              href={item.href}
              className="text-sm font-medium text-text-secondary transition hover:text-accent"
            >
              {item.name}
            </a>
          ))}
        </nav>

        {/* Mobile Navigation */}
        {menuOpen && (
          <nav className="border-t border-border py-4 md:hidden">
            <div className="mb-4 flex items-center rounded-button border border-border bg-ivory px-4 py-3">
              <input
                type="search"
                placeholder="Search products..."
                className="w-full bg-transparent text-sm outline-none"
              />
              <Search size={19} className="text-brand" />
            </div>

            <div className="flex flex-col">
              {navigation.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-border py-3 text-sm font-medium text-brand transition hover:text-accent"
                >
                  {item.name}
                </a>
              ))}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}

export default Header;
