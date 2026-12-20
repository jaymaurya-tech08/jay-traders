
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  X,
  Package,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
} from "lucide-react";

import {
  getAdminOrders,
  updateAdminOrder,
} from "../../../services/adminOrders";
import ShipmentManager from "./ShipmentManager";

const STATUS_OPTIONS = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-blue-100 text-blue-800",
  processing: "bg-violet-100 text-violet-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-800",
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        STATUS_STYLES[status] || "bg-gray-100 text-gray-700"
      }`}
    >
      {status || "Unknown"}
    </span>
  );
}

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [nextPage, setNextPage] = useState(null);
  const [previousPage, setPreviousPage] = useState(null);

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = { page };

      if (search.trim()) {
        params.search = search.trim();
      }

      if (statusFilter) {
        params.status = statusFilter;
      }

      const data = await getAdminOrders(params);

      setOrders(data.results || []);
      setTotalCount(data.count || 0);
      setNextPage(data.next);
      setPreviousPage(data.previous);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadOrders();
    }, 300);

    return () => clearTimeout(timer);
  }, [loadOrders]);

  const openOrder = (order) => {
    setSelectedOrder(order);
  };

  const changeStatus = async (order, newStatus) => {
    if (newStatus === order.status) return;

    const confirmed = window.confirm(
      `Change order ${order.order_number} to "${newStatus}"?`
    );

    if (!confirmed) return;

    setUpdating(true);
    setError("");

    try {
      const updated = await updateAdminOrder(order.id, {
        status: newStatus,
      });

      setOrders((current) =>
        current.map((item) =>
          item.id === updated.id ? updated : item
        )
      );

      if (selectedOrder?.id === updated.id) {
        setSelectedOrder(updated);
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          err.response?.data?.status?.[0] ||
          "Unable to update order status."
      );
    } finally {
      setUpdating(false);
    }
  };

  const changeAdminNote = async () => {
    if (!selectedOrder) return;

    const note = window.prompt(
      "Enter an admin note:",
      selectedOrder.admin_note || ""
    );

    if (note === null) return;

    setUpdating(true);
    setError("");

    try {
      const updated = await updateAdminOrder(selectedOrder.id, {
        admin_note: note,
      });

      setSelectedOrder(updated);

      setOrders((current) =>
        current.map((item) =>
          item.id === updated.id ? updated : item
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to save admin note."
      );
    } finally {
      setUpdating(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("");
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / 10));

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-gray-500">
            Store management
          </p>

          <h1 className="mt-1 text-2xl font-bold text-gray-900">
            Orders
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            View and manage customer orders.
          </p>
        </div>

        <button
          type="button"
          onClick={loadOrders}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <ShoppingBag size={23} />
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Total orders
            </p>
            <p className="text-2xl font-bold text-gray-900">
              {totalCount}
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm md:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search order number, customer or email..."
            className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-amber-500"
        >
          <option value="">All statuses</option>

          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={resetFilters}
          className="rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
        >
          Clear
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Orders table */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-5 py-4">Order</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Total</th>
                <th className="px-5 py-4">Payment</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-12 text-center text-gray-500"
                  >
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-12 text-center"
                  >
                    <Package
                      size={30}
                      className="mx-auto mb-2 text-gray-300"
                    />
                    <p className="font-semibold text-gray-700">
                      No orders found
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Orders will appear here when they are created.
                    </p>
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-5 py-4 font-semibold text-gray-900">
                      {order.order_number}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-800">
                        {order.customer_name}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {order.customer_email}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                      {formatDate(order.created_at)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-900">
                      {formatCurrency(order.total)}
                    </td>

                    <td className="px-5 py-4">
                      <p className="capitalize text-gray-700">
                        {order.payment_method}
                      </p>
                      <p className="mt-1 text-xs capitalize text-gray-500">
                        {order.payment_status}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={order.status} />
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openOrder(order)}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:border-amber-400 hover:text-amber-700"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-gray-500">
            Page {page} of {totalPages} · {totalCount} orders
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={!previousPage || loading}
              onClick={() => setPage((current) => current - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={15} />
              Previous
            </button>

            <button
              type="button"
              disabled={!nextPage || loading}
              onClick={() => setPage((current) => current + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Order details modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedOrder(null);
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Order details
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  {selectedOrder.order_number}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close order details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-5">
              {/* Customer */}
              <section>
                <h3 className="mb-3 font-semibold text-gray-900">
                  Customer information
                </h3>

                <p className="text-sm text-gray-700">
                  {selectedOrder.customer_name}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  {selectedOrder.customer_email}
                </p>
              </section>

              {/* Delivery */}
              <section>
                <h3 className="mb-3 font-semibold text-gray-900">
                  Delivery address
                </h3>

                <div className="rounded-xl bg-gray-50 p-4 text-sm leading-6 text-gray-600">
                  {Object.entries(
                    selectedOrder.shipping_address || {}
                  ).map(([key, value]) => (
                    <p key={key}>
                      <span className="font-medium capitalize text-gray-800">
                        {key.replaceAll("_", " ")}:
                      </span>{" "}
                      {String(value)}
                    </p>
                  ))}

                  {Object.keys(
                    selectedOrder.shipping_address || {}
                  ).length === 0 && "No delivery address saved."}
                </div>
              </section>

              {/* Products */}
              <section>
                <h3 className="mb-3 font-semibold text-gray-900">
                  Ordered products
                </h3>

                <div className="divide-y divide-gray-100 rounded-xl border border-gray-100">
                  {(selectedOrder.items || []).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-4 p-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-gray-800">
                          {item.product_name}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          SKU: {item.product_sku || "—"} · Qty:{" "}
                          {item.quantity}
                        </p>
                      </div>

                      <p className="whitespace-nowrap text-sm font-semibold text-gray-900">
                        {formatCurrency(item.line_total)}
                      </p>
                    </div>
                  ))}

                  {(!selectedOrder.items ||
                    selectedOrder.items.length === 0) && (
                    <p className="p-4 text-sm text-gray-500">
                      No products in this order.
                    </p>
                  )}
                </div>
              </section>

              {/* Payment and totals */}
              <section className="rounded-xl bg-gray-50 p-4">
                <h3 className="mb-3 font-semibold text-gray-900">
                  Payment summary
                </h3>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Subtotal</span>
                    <span>{formatCurrency(selectedOrder.subtotal)}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-500">Shipping</span>
                    <span>{formatCurrency(selectedOrder.shipping_fee)}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-gray-500">Discount</span>
                    <span>{formatCurrency(selectedOrder.discount)}</span>
                  </div>

                  <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-bold">
                    <span>Total</span>
                    <span>{formatCurrency(selectedOrder.total)}</span>
                  </div>

                  <p className="pt-2 text-xs capitalize text-gray-500">
                    Payment: {selectedOrder.payment_method} ·{" "}
                    {selectedOrder.payment_status}
                  </p>

                  {selectedOrder.payment_reference && (
                    <p className="break-all text-xs text-gray-500">
                      Reference: {selectedOrder.payment_reference}
                    </p>
                  )}
                </div>
              </section>

              {/* Notes */}
              {selectedOrder.customer_note && (
                <section>
                  <h3 className="mb-2 font-semibold text-gray-900">
                    Customer note
                  </h3>
                  <p className="rounded-xl bg-gray-50 p-3 text-sm text-gray-600">
                    {selectedOrder.customer_note}
                  </p>
                </section>
              )}

              <section>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900">
                    Admin note
                  </h3>

                  <button
                    type="button"
                    disabled={updating}
                    onClick={changeAdminNote}
                    className="text-xs font-semibold text-amber-700 hover:text-amber-900 disabled:opacity-50"
                  >
                    Edit note
                  </button>
                </div>

                <p className="rounded-xl bg-gray-50 p-3 text-sm text-gray-600">
                  {selectedOrder.admin_note || "No admin note."}
                </p>
              </section>

              {/* Status update */}
              <section className="border-t border-gray-100 pt-5">
                <label className="mb-2 block text-sm font-semibold text-gray-900">
                  Update order status
                </label>

                <select
                  value={selectedOrder.status}
                  disabled={
                    updating ||
                    ["delivered", "cancelled"].includes(
                      selectedOrder.status
                    )
                  }
                  onChange={(event) =>
                    changeStatus(selectedOrder, event.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-amber-500 disabled:bg-gray-100"
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() +
                        status.slice(1)}
                    </option>
                  ))}
                </select>

                {["delivered", "cancelled"].includes(
                  selectedOrder.status
                ) && (
                  <p className="mt-2 text-xs text-gray-500">
                    This order is in a final status and cannot be changed.
                  </p>
                )}

                <p className="mt-3 text-xs text-gray-400">
                  Created: {formatDate(selectedOrder.created_at)}
                </p>
              </section>
              {/* Shipment management */}
<ShipmentManager
  order={selectedOrder}
  onUpdated={(shipment) => {
    setSelectedOrder((current) => ({
      ...current,
      shipment,
      status:
        shipment.status === "delivered"
          ? "delivered"
          : ["shipped", "out_for_delivery"].includes(
              shipment.status
            )
            ? "shipped"
            : current.status,
    }));

    setOrders((current) =>
      current.map((item) =>
        item.id === selectedOrder.id
          ? {
              ...item,
              shipment,
              status:
                shipment.status === "delivered"
                  ? "delivered"
                  : ["shipped", "out_for_delivery"].includes(
                      shipment.status
                    )
                    ? "shipped"
                    : item.status,
            }
          : item
      )
    );
  }}
/>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;
