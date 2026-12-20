import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  MapPin,
  Heart,
  ArrowRight,
} from "lucide-react";

import { getMyOrders } from "../../services/orders";
import { getAddresses } from "../../services/customer";

function getOrderList(data) {
  if (Array.isArray(data)) return data;
  return data?.results || [];
}

function formatPrice(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

export default function CustomerDashboard() {
  const [orders, setOrders] = useState([]);
  const [addressCount, setAddressCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const [orderData, addressData] = await Promise.all([
          getMyOrders(),
          getAddresses(),
        ]);

        if (!active) return;

        setOrders(getOrderList(orderData));
        setAddressCount(
          Array.isArray(addressData)
            ? addressData.length
            : addressData?.results?.length || 0
        );
      } catch {
        if (active) {
          setError("Unable to load your account information.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  const pendingOrders = orders.filter(
    (order) =>
      !["delivered", "cancelled"].includes(order.status)
  ).length;

  const stats = [
    {
      label: "Total Orders",
      value: orders.length,
      icon: Package,
    },
    {
      label: "Active Orders",
      value: pendingOrders,
      icon: ArrowRight,
    },
    {
      label: "Saved Addresses",
      value: addressCount,
      icon: MapPin,
    },
  ];

  return (
    <div className="space-y-7">
      <div className="rounded-2xl bg-gray-950 p-7 text-white md:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-gray-400">
          Welcome back
        </p>

        <h2 className="mt-3 text-2xl font-bold md:text-3xl">
          Your shopping dashboard
        </h2>

        <p className="mt-3 max-w-xl text-sm leading-6 text-gray-300">
          Track your orders, manage your delivery information and
          enjoy a smoother shopping experience.
        </p>

        <Link
          to="/account/orders"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-gray-950 hover:bg-gray-200"
        >
          View Orders <ArrowRight size={16} />
        </Link>
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-2xl border border-gray-200 bg-white p-5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100">
              <Icon size={20} />
            </div>

            <p className="mt-4 text-2xl font-bold text-gray-950">
              {loading ? "—" : value}
            </p>

            <p className="mt-1 text-sm text-gray-500">{label}</p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-gray-950">
            Recent Orders
          </h2>

          <Link
            to="/account/orders"
            className="text-sm font-semibold text-gray-700 hover:text-black"
          >
            View all
          </Link>
        </div>

        {loading ? (
          <p className="py-8 text-sm text-gray-500">
            Loading orders...
          </p>
        ) : orders.length === 0 ? (
          <div className="py-8 text-center">
            <Package className="mx-auto text-gray-400" size={32} />
            <p className="mt-3 text-sm text-gray-500">
              You haven't placed any orders yet.
            </p>

            <Link
              to="/shop"
              className="mt-4 inline-block text-sm font-bold text-gray-950 underline"
            >
              Start shopping
            </Link>
          </div>
        ) : (
          <div className="mt-5 divide-y divide-gray-100">
            {orders.slice(0, 5).map((order) => (
              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4"
              >
                <div>
                  <p className="text-sm font-bold text-gray-950">
                    {order.order_number}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {new Date(order.created_at).toLocaleDateString("en-IN")}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-bold text-gray-950">
                    {formatPrice(order.total)}
                  </p>

                  <p className="mt-1 text-xs capitalize text-gray-500">
                    {order.status}
                  </p>
                </div>

                <Link
                  to={`/account/orders/${order.order_number}`}
                  className="text-sm font-semibold underline"
                >
                  Details
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      <Link
        to="/wishlist"
        className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-6 hover:border-gray-400"
      >
        <div className="flex items-center gap-4">
          <Heart size={23} />
          <div>
            <h3 className="font-bold text-gray-950">My Wishlist</h3>
            <p className="mt-1 text-xs text-gray-500">
              View your saved products.
            </p>
          </div>
        </div>

        <ArrowRight size={18} />
      </Link>
    </div>
  );
}