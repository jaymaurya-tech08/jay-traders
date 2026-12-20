
import { useEffect, useState } from "react";
import {
  Truck,
  RefreshCw,
  ExternalLink,
  Save,
} from "lucide-react";

import {
  getAdminShipment,
  updateAdminShipment,
} from "../../../services/adminOrders";

const SHIPMENT_STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "packed", label: "Packed" },
  { value: "shipped", label: "Shipped" },
  { value: "out_for_delivery", label: "Out for delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "exception", label: "Delivery exception" },
  { value: "returned", label: "Returned" },
];

function ShipmentManager({ order, onUpdated }) {
  const [shipment, setShipment] = useState(null);

  const [form, setForm] = useState({
    carrier: "",
    tracking_number: "",
    tracking_url: "",
    status: "pending",
    estimated_delivery: "",
    event_note: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;

    Promise.resolve()
      .then(() => getAdminShipment(order.id))
      .then((data) => {
        if (!active) return;

        setShipment(data);

        setForm({
          carrier: data.carrier || "",
          tracking_number: data.tracking_number || "",
          tracking_url: data.tracking_url || "",
          status: data.status || "pending",
          estimated_delivery: data.estimated_delivery || "",
          event_note: "",
        });
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.detail ||
              "Unable to load shipment information."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [order.id]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        ...form,
        estimated_delivery:
          form.estimated_delivery || null,
      };

      const updated = await updateAdminShipment(
        order.id,
        payload
      );

      setShipment(updated);

      setForm((current) => ({
        ...current,
        carrier: updated.carrier || "",
        tracking_number: updated.tracking_number || "",
        tracking_url: updated.tracking_url || "",
        status: updated.status || "pending",
        estimated_delivery:
          updated.estimated_delivery || "",
        event_note: "",
      }));

      setSuccess("Shipment information updated successfully.");

      onUpdated?.(updated);
    } catch (err) {
      const responseData = err.response?.data;

      setError(
        responseData?.detail ||
          responseData?.tracking_number?.[0] ||
          responseData?.status?.[0] ||
          responseData?.tracking_url?.[0] ||
          "Unable to update shipment."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-gray-200 p-5 text-sm text-gray-500">
        Loading shipment information...
      </div>
    );
  }

  return (
    <section className="space-y-5 rounded-2xl border border-gray-200 p-5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
          <Truck size={22} />
        </div>

        <div>
          <h3 className="font-bold text-gray-900">
            Shipping management
          </h3>

          <p className="text-xs text-gray-500">
            Manage carrier and delivery tracking.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Shipping carrier
            </label>

            <input
              name="carrier"
              value={form.carrier}
              onChange={handleChange}
              placeholder="e.g. Delhivery, Blue Dart"
              className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Tracking number
            </label>

            <input
              name="tracking_number"
              value={form.tracking_number}
              onChange={handleChange}
              placeholder="Enter tracking number"
              className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Shipment status
            </label>

            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-amber-500"
            >
              {SHIPMENT_STATUSES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Estimated delivery
            </label>

            <input
              type="date"
              name="estimated_delivery"
              value={form.estimated_delivery}
              onChange={handleChange}
              className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Carrier tracking URL
          </label>

          <input
            type="url"
            name="tracking_url"
            value={form.tracking_url}
            onChange={handleChange}
            placeholder="https://..."
            className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Tracking event note
          </label>

          <textarea
            name="event_note"
            value={form.event_note}
            onChange={handleChange}
            rows={3}
            placeholder="e.g. Package reached Kanpur delivery hub."
            className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-amber-500"
          />
          <p className="mt-1 text-xs text-gray-400">
            A tracking event is recorded when the status changes or a note is supplied.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-700 disabled:opacity-50"
        >
          {saving ? (
            <RefreshCw size={16} className="animate-spin" />
          ) : (
            <Save size={16} />
          )}

          {saving ? "Saving..." : "Save shipment"}
        </button>
      </form>

      {shipment?.tracking_url && (
        <a
          href={shipment.tracking_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-semibold text-amber-700 hover:text-amber-900"
        >
          Open carrier tracking
          <ExternalLink size={15} />
        </a>
      )}

      <div className="border-t border-gray-100 pt-4">
        <h4 className="mb-3 text-sm font-bold text-gray-900">
          Shipment event history
        </h4>

        {shipment?.events?.length ? (
          <div className="space-y-4">
            {[...shipment.events].reverse().map((event) => (
              <div
                key={event.id}
                className="flex gap-3"
              >
                <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500" />

                <div>
                  <p className="text-sm font-semibold capitalize text-gray-800">
                    {event.status_label || event.status}
                  </p>

                  <p className="mt-1 text-sm text-gray-600">
                    {event.description}
                  </p>

                  {event.location && (
                    <p className="mt-1 text-xs text-gray-500">
                      Location: {event.location}
                    </p>
                  )}

                  <p className="mt-1 text-xs text-gray-400">
                    {new Date(event.created_at).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            No tracking events recorded yet.
          </p>
        )}
      </div>
    </section>
  );
}

export default ShipmentManager;
