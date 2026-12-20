
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Truck,
  ExternalLink,
  PackageCheck,
  MapPin,
} from "lucide-react";

import { getMyOrder } from "../../services/orders";

const STATUS_LABELS = {
  pending: "Order placed",
  packed: "Order packed",
  shipped: "Order dispatched",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  exception: "Delivery exception",
  returned: "Returned",
};

function formatPrice(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(Number(value || 0));
}

function formatDate(value) {
  if (!value) return "Not available";

  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function OrderDetails() {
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
    return (
      <p className="text-sm text-gray-500">
        Loading order...
      </p>
    );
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

  const shipment = order.shipment;
  const events = shipment?.events || [];
  const address = order.shipping_address || {};

  const isCancelled = order.status === "cancelled";

  return (
    <div className="space-y-6">
      <Link
        to="/account/orders"
        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-black"
      >
        <ArrowLeft size={16} />
        Back to orders
      </Link>

      {/* Order header */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <p className="text-xs text-gray-500">
          Order number
        </p>

        <h2 className="mt-2 text-xl font-bold text-gray-950">
          {order.order_number}
        </h2>

        <div className="mt-4 flex flex-wrap gap-3">
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold capitalize">
            Order: {order.status.replaceAll("_", " ")}
          </span>

          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold capitalize">
            Payment: {order.payment_status}
          </span>
        </div>

        <p className="mt-3 text-xs text-gray-400">
          Placed: {formatDate(order.created_at)}
        </p>
      </section>

      {/* Tracking details */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <Truck size={22} />
          </div>

          <div>
            <h3 className="font-bold text-gray-950">
              Shipment tracking
            </h3>

            <p className="text-xs text-gray-500">
              Latest delivery information
            </p>
          </div>
        </div>

        {isCancelled ? (
          <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700">
            This order has been cancelled.
          </div>
        ) : !shipment ? (
          <p className="mt-5 rounded-xl bg-gray-50 p-4 text-sm text-gray-500">
            Shipment information is not available yet.
          </p>
        ) : (
          <>
            {/* Carrier information */}
            <div className="mt-5 grid gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-gray-500">
                  Shipping carrier
                </p>

                <p className="mt-1 text-sm font-semibold text-gray-900">
                  {shipment.carrier || "Not assigned yet"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Tracking number
                </p>

                <p className="mt-1 break-all text-sm font-semibold text-gray-900">
                  {shipment.tracking_number || "Not assigned yet"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Estimated delivery
                </p>

                <p className="mt-1 text-sm font-semibold text-gray-900">
                  {shipment.estimated_delivery
                    ? new Date(
                        `${shipment.estimated_delivery}T00:00:00`
                      ).toLocaleDateString("en-IN", {
                        dateStyle: "long",
                      })
                    : "Not available"}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-500">
                  Current shipment status
                </p>

                <p className="mt-1 text-sm font-semibold capitalize text-gray-900">
                  {(STATUS_LABELS[shipment.status] ||
                    shipment.status).replaceAll("_", " ")}
                </p>
              </div>
            </div>

            {shipment.tracking_url && (
              <a
                href={shipment.tracking_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-3 text-sm font-semibold text-white hover:bg-gray-700"
              >
                Track with courier
                <ExternalLink size={16} />
              </a>
            )}

            {/* Tracking timeline */}
            <div className="mt-7">
              <h4 className="mb-5 font-bold text-gray-950">
                Tracking history
              </h4>

              {events.length > 0 ? (
                <div className="space-y-6">
                  {[...events].reverse().map((event, index) => {
                    const isLatest = index === 0;

                    return (
                      <div
                        key={event.id}
                        className="relative flex gap-4"
                      >
                        <div className="relative flex flex-col items-center">
                          {isLatest ? (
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

                          {index !== events.length - 1 && (
                            <div className="absolute top-7 h-10 w-px bg-gray-200" />
                          )}
                        </div>

                        <div className="pb-2">
                          <p className="text-sm font-semibold text-gray-900">
                            {event.status_label ||
                              STATUS_LABELS[event.status] ||
                              event.status}
                          </p>

                          <p className="mt-1 text-sm leading-6 text-gray-600">
                            {event.description}
                          </p>

                          {event.location && (
                            <p className="mt-2 flex items-center gap-1 text-xs text-gray-500">
                              <MapPin size={13} />
                              {event.location}
                            </p>
                          )}

                          <p className="mt-2 text-xs text-gray-400">
                            {formatDate(event.created_at)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  No tracking events have been recorded yet.
                </p>
              )}
            </div>
          </>
        )}

        {shipment?.shipped_at && (
          <p className="mt-5 text-xs text-gray-500">
            Dispatched: {formatDate(shipment.shipped_at)}
          </p>
        )}

        {shipment?.delivered_at && (
          <p className="mt-2 text-xs text-green-700">
            Delivered: {formatDate(shipment.delivered_at)}
          </p>
        )}
      </section>

      {/* Products */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex items-center gap-2">
          <PackageCheck size={20} />
          <h3 className="font-bold text-gray-950">
            Ordered products
          </h3>
        </div>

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
                  SKU: {item.product_sku || "—"} · Quantity:{" "}
                  {item.quantity}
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

      {/* Delivery address */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <h3 className="font-bold text-gray-950">
          Delivery address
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
          ]
            .filter(Boolean)
            .join(", ")}
        </p>

        <p className="mt-2 text-sm text-gray-500">
          {address.phone}
        </p>
      </section>
    </div>
  );
}

export default OrderDetails;
