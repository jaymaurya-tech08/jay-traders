import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, ArrowRight } from "lucide-react";

import { getMyOrders } from "../../services/orders";

function formatPrice(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(Number(value || 0));
}

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getMyOrders()
      .then((data) => {
        if (active) {
          setOrders(
            Array.isArray(data) ? data : data.results || []
          );
        }
      })
      .catch(() => {
        if (active) {
          setError("Unable to load your orders.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="text-xl font-bold text-gray-950">
        My Orders
      </h2>

      <p className="mt-1 text-sm text-gray-500">
        Review your purchases and track their progress.
      </p>

      {error && (
        <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="py-10 text-sm text-gray-500">
          Loading orders...
        </p>
      ) : orders.length === 0 ? (
        <div className="py-12 text-center">
          <Package size={36} className="mx-auto text-gray-400" />
          <h3 className="mt-4 font-bold">No orders yet</h3>
          <p className="mt-2 text-sm text-gray-500">
            Your purchases will appear here.
          </p>
          <Link
            to="/shop"
            className="mt-5 inline-block rounded-xl bg-gray-950 px-5 py-3 text-sm font-bold text-white"
          >
            Explore products
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-xl border border-gray-200 p-5"
            >
              <div className="flex flex-wrap justify-between gap-4">
                <div>
                  <p className="text-xs text-gray-500">
                    Order number
                  </p>
                  <h3 className="mt-1 font-bold text-gray-950">
                    {order.order_number}
                  </h3>
                  <p className="mt-2 text-xs text-gray-500">
                    {new Date(order.created_at).toLocaleDateString("en-IN")}
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-bold text-gray-950">
                    {formatPrice(order.total)}
                  </p>
                  <span className="mt-2 inline-block rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold capitalize text-gray-700">
                    {order.status}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                <p className="text-xs text-gray-500">
                  {order.items?.length || 0} product line(s)
                </p>

                <Link
                  to={`/account/orders/${order.order_number}`}
                  className="flex items-center gap-2 text-sm font-bold text-gray-950"
                >
                  View Details <ArrowRight size={16} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}