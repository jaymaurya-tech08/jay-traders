
import {
  IndianRupee,
  ShoppingBag,
  Package,
  Users,
  ArrowUpRight,
} from "lucide-react";

import StatCard from "../../components/admin/StatCard";
import SalesChart from "../../components/admin/SalesChart";
import RecentOrders from "../../components/admin/RecentOrders";
import TopProducts from "../../components/admin/TopProducts";
import { useAuth } from "../../context/AuthContext";

function Dashboard() {
  const { user } = useAuth();

  const displayName =
    user?.first_name ||
    user?.username ||
    "Administrator";

  const stats = [
    {
      title: "Total Revenue",
      value: "₹2,45,800",
      change: "+12.8%",
      description: "vs previous period",
      icon: IndianRupee,
      positive: true,
    },
    {
      title: "Total Orders",
      value: "1,248",
      change: "+8.2%",
      description: "vs previous period",
      icon: ShoppingBag,
      positive: true,
    },
    {
      title: "Total Products",
      value: "356",
      change: "+4.5%",
      description: "vs previous period",
      icon: Package,
      positive: true,
    },
    {
      title: "Total Customers",
      value: "892",
      change: "+10.3%",
      description: "vs previous period",
      icon: Users,
      positive: true,
    },
  ];

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-gray-500">
            Welcome back,
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
            Hello, {displayName}!
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Here's what's happening with your store today.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-xl border border-[#c49a50]/20 bg-[#c49a50]/10 px-4 py-2.5">
          <span className="h-2 w-2 rounded-full bg-[#c49a50]" />
          <span className="text-xs font-semibold text-[#8b692e]">
            Dashboard preview · Demo data
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <SalesChart />
        </div>

        <div className="rounded-2xl bg-[#111827] p-6 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-300">
              Store performance
            </p>
            <ArrowUpRight size={20} className="text-[#c49a50]" />
          </div>

          <h3 className="mt-5 text-3xl font-bold">
            92.8%
          </h3>

          <p className="mt-2 text-sm text-gray-400">
            Sample performance indicator
          </p>

          <div className="mt-7 h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-[92.8%] rounded-full bg-[#c49a50]" />
          </div>

          <div className="mt-7 border-t border-white/10 pt-5">
            <p className="text-xs text-gray-400">
              Your store dashboard
            </p>
            <p className="mt-2 text-sm leading-6 text-gray-300">
              Manage products, monitor orders and keep your
              store operations organized in one place.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RecentOrders />
        </div>

        <div>
          <TopProducts />
        </div>
      </div>

      <p className="pb-3 text-center text-xs text-gray-400">
        © {new Date().getFullYear()} JAY TRADERS. Admin Dashboard.
      </p>
    </div>
  );
}

export default Dashboard;
