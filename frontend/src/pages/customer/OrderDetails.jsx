import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Circle } from "lucide-react";

import { getMyOrder } from "../../services/orders";

const steps = [
  ["pending", "Order Placed"],
  ["confirmed", "Order Confirmed"],
  ["processing", "Processing"],
  ["shipped", "Shipped"],
  ["delivered", "Delivered"],
];

function formatPrice(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(Number(value || 0));
}

export default function OrderDetails() {
  const { orderNumber } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getMyOrder(orderNumber)
      .then((data) => {
        if (active) setOrder(data);
      })
      .catch(() => {
        if (active) {
          setError(
            "Order not found or you do not have permission to view it."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderNumber]);

  if (loading) {
    return <p className="text-sm text-gray-500">Loading order...</p>;
  }

  if (error || !order) {
    return (
      <div className="rounded-2xl bg-white p-7">
        <p className="text-sm text-red-600">
          {error || "Unable to load order."}
        </p>
        <Link
          to="/account/orders"
          className="mt-4 inline-block text-sm font-bold underline"
        >
          Back to orders
        </Link>
      </div>
    );
  }

  const currentIndex = steps.findIndex(
    ([status]) => status === order.status
  );

  const isCancelled = order.status === "cancelled";

  const address = order.shipping_address || {};

  return (
    <div className="space-y-6">
      <Link
        to="/account/orders"
        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-black"
      >
        <ArrowLeft size={16} /> Back to orders
      </Link>

      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <p className="text-xs text-gray-500">Order number</p>

        <h2 className="mt-2 text-xl font-bold text-gray-950">
          {order.order_number}
        </h2>

        <div className="mt-4 flex flex-wrap gap-3">
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold capitalize">
            {order.status}
          </span>
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold capitalize">
            Payment: {order.payment_status}
          </span>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <h3 className="font-bold text-gray-950">
          Order Tracking
        </h3>

        {isCancelled ? (
          <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">
            This order has been cancelled.
          </p>
        ) : (
          <div className="mt-7 space-y-6">
            {steps.map(([status, label], index) => {
              const complete = currentIndex >= index;

              return (
                <div key={status} className="flex items-start gap-4">
                  {complete ? (
                    <CheckCircle2
                      size={22}
                      className="shrink-0 text-green-600"
                    />
                  ) : (
                    <Circle
                      size={22}
                      className="shrink-0 text-gray-300"
                    />
                  )}

                  <div>
                    <p
                      className={`text-sm font-semibold ${
                        complete ? "text-gray-950" : "text-gray-400"
                      }`}
                    >
                      {label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-5 text-xs text-gray-400">
          This timeline reflects the latest order status recorded by JAY TRADERS.
          Carrier tracking information is not currently available.
        </p>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <h3 className="font-bold text-gray-950">Products</h3>

        <div className="mt-4 divide-y divide-gray-100">
          {order.items?.map((item) => (
            <div
              key={item.id}
              className="flex justify-between gap-4 py-4"
            >
              <div>
                <p className="text-sm font-semibold text-gray-950">
                  {item.product_name}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Quantity: {item.quantity}
                </p>
              </div>

              <p className="text-sm font-bold text-gray-950">
                {formatPrice(item.line_total)}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-3 border-t border-gray-100 pt-5 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Shipping</span>
            <span>{formatPrice(order.shipping_fee)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Discount</span>
            <span>{formatPrice(order.discount)}</span>
          </div>
          <div className="flex justify-between border-t border-gray-100 pt-4 font-bold">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <h3 className="font-bold text-gray-950">
          Delivery Address
        </h3>

        <p className="mt-4 text-sm font-semibold">
          {address.full_name}
        </p>

        <p className="mt-2 text-sm leading-6 text-gray-500">
          {[
            address.address_line1,
            address.address_line2,
            address.city,
            address.state,
            address.postal_code,
            address.country,
          ].filter(Boolean).join(", ")}
        </p>

        <p className="mt-2 text-sm text-gray-500">
          {address.phone}
        </p>
      </section>
    </div>
  );
}