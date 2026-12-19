
import { NavLink, Link } from "react-router-dom";

import {
  LayoutDashboard,
  Package,
  Tags,
  Users,
  ShoppingCart,
  BarChart3,
  Store,
  X,
  Crown,
  ChevronRight,
} from "lucide-react";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      {
        name: "Dashboard",
        path: "/admin",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "STORE MANAGEMENT",
    items: [
      {
        name: "Products",
        path: "/admin/products",
        icon: Package,
      },
      {
  name: "Categories & Brands",
  path: "/admin/categories-brands",
  icon: Tags,
},
     {
  name: "Customers",
  path: "/admin/customers",
  icon: Users,
},
      {
        name: "Orders",
        path: "/admin/orders",
        icon: ShoppingCart,
        step: "28",
      },
    ],
  },
  {
    title: "ANALYTICS",
    items: [
      {
        name: "Reports",
        icon: BarChart3,
        step: "Later",
      },
    ],
  },
];

function AdminSidebar({ open, onClose }) {
  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-screen w-[270px] flex-col bg-[#111827] text-white transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Brand */}
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-white/10 px-5">
          <Link
            to="/admin"
            onClick={onClose}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#c49a50] text-lg font-bold text-[#111827]">
              JT
            </div>

            <div>
              <p className="text-base font-bold tracking-[0.12em]">
                JAY TRADERS
              </p>

              <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400">
                Administration
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-gray-400 hover:bg-white/10 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          {navigation.map((group) => (
            <div key={group.title} className="mb-8">
              <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.18em] text-gray-500">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  if (item.path) {
                    return (
                      <NavLink
                        key={item.name}
                        to={item.path}
                        end={item.path === "/admin"}
                        onClick={onClose}
                        className={({ isActive }) =>
                          `flex items-center justify-between rounded-xl px-3 py-3 text-sm transition ${
                            isActive
                              ? "bg-[#c49a50] font-semibold text-[#111827] shadow-lg shadow-black/10"
                              : "text-gray-300 hover:bg-white/5 hover:text-white"
                          }`
                        }
                      >
                        <span className="flex items-center gap-3">
                          <Icon size={18} />
                          {item.name}
                        </span>

                        <ChevronRight size={15} />
                      </NavLink>
                    );
                  }

                  return (
                    <div
                      key={item.name}
                      title={`Available in Step ${item.step}`}
                      className="flex cursor-not-allowed items-center justify-between rounded-xl px-3 py-3 text-sm text-gray-500"
                    >
                      <span className="flex items-center gap-3">
                        <Icon size={18} />
                        {item.name}
                      </span>

                      <span className="rounded-md border border-white/10 px-1.5 py-0.5 text-[9px]">
                        {item.step}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Store information */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[#c49a50]/15 text-[#c49a50]">
              <Crown size={18} />
            </div>

            <p className="text-sm font-semibold">
              Store management
            </p>

            <p className="mt-1 text-xs leading-5 text-gray-400">
              Manage your products, customers and orders from one place.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-white/10 p-4">
          <Link
            to="/"
            onClick={onClose}
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-gray-400 transition hover:bg-white/5 hover:text-white"
          >
            <Store size={18} />
            Visit storefront
          </Link>
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;
