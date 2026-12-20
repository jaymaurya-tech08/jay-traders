import { NavLink, Link } from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  MapPin,
  Package,
  Heart,
  LogOut,
  Store,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const links = [
  {
    to: "/account/dashboard",
    label: "Overview",
    icon: LayoutDashboard,
  },
  {
    to: "/account",
    label: "My Profile",
    icon: UserRound,
    end: true,
  },
  {
    to: "/account/addresses",
    label: "Saved Addresses",
    icon: MapPin,
  },
  {
    to: "/account/orders",
    label: "My Orders",
    icon: Package,
  },
  {
    to: "/wishlist",
    label: "My Wishlist",
    icon: Heart,
  },
];

export default function CustomerSidebar() {
  const { user, logout } = useAuth();

  async function handleLogout() {
    await logout();
    window.location.href = "/login";
  }

  return (
    <aside className="rounded-2xl border border-gray-200 bg-white p-5">
      <div className="border-b border-gray-100 pb-5">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-950 text-xl font-bold text-white">
          {user?.username?.charAt(0)?.toUpperCase() || "U"}
        </div>

        <h2 className="mt-3 font-bold text-gray-950">
          {user?.first_name || user?.username}
        </h2>

        <p className="mt-1 break-all text-xs text-gray-500">
          {user?.email}
        </p>
      </div>

      <nav className="mt-5 space-y-1">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                isActive
                  ? "bg-gray-950 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-5 border-t border-gray-100 pt-4">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-100"
        >
          <Store size={18} />
          Continue Shopping
        </Link>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}