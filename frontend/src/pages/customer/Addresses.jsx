import { useEffect, useState } from "react";
import { MapPin, Plus, Pencil, Trash2, Star } from "lucide-react";

import {
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "../../services/customer";

const emptyForm = {
  label: "Home",
  full_name: "",
  phone: "",
  email: "",
  address_line1: "",
  address_line2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "India",
  is_default: false,
};

function formatAddress(address) {
  return [
    address.address_line1,
    address.address_line2,
    address.city,
    address.state,
    address.postal_code,
    address.country,
  ].filter(Boolean).join(", ");
}

export default function Addresses() {
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadAddresses() {
    setLoading(true);

    try {
      const data = await getAddresses();
      setAddresses(Array.isArray(data) ? data : data.results || []);
    } catch {
      setError("Unable to load saved addresses.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
  let cancelled = false;

  const timer = setTimeout(() => {
    if (!cancelled) {
      loadAddresses();
    }
  }, 0);

  return () => {
    cancelled = true;
    clearTimeout(timer);
  };
}, []);

  function startAdd() {
    setEditingId(null);
    setForm({
      ...emptyForm,
      is_default: addresses.length === 0,
    });
    setError("");
    setMessage("");
    setShowForm(true);
  }

  function startEdit(address) {
    setEditingId(address.id);
    setForm({
      ...emptyForm,
      ...address,
    });
    setError("");
    setMessage("");
    setShowForm(true);
  }

  function handleChange(event) {
    const { name, value, checked, type } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      if (editingId) {
        await updateAddress(editingId, form);
        setMessage("Address updated successfully.");
      } else {
        await createAddress(form);
        setMessage("Address saved successfully.");
      }

      setShowForm(false);
      setEditingId(null);
      await loadAddresses();
    } catch (err) {
      const data = err.response?.data;
      const firstError = data && Object.values(data).flat()[0];

      setError(
        typeof firstError === "string"
          ? firstError
          : "Unable to save the address. Please check your details."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this address?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      await deleteAddress(id);
      setMessage("Address deleted.");
      await loadAddresses();
    } catch {
      setError("Unable to delete this address.");
    }
  }

  async function handleDefault(id) {
    setError("");
    setMessage("");

    try {
      await setDefaultAddress(id);
      setMessage("Default address updated.");
      await loadAddresses();
    } catch {
      setError("Unable to update the default address.");
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-900";

  const fields = [
    ["label", "Address label"],
    ["full_name", "Full name"],
    ["phone", "Mobile number"],
    ["email", "Email address"],
    ["address_line1", "Address line 1"],
    ["address_line2", "Address line 2 (optional)"],
    ["city", "City"],
    ["state", "State"],
    ["postal_code", "PIN code"],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-950">
            Saved Addresses
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage your delivery addresses.
          </p>
        </div>

        <button
          onClick={startAdd}
          className="flex items-center gap-2 rounded-xl bg-gray-950 px-4 py-3 text-sm font-bold text-white"
        >
          <Plus size={17} /> Add Address
        </button>
      </div>

      {message && (
        <p className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
          {message}
        </p>
      )}

      {error && (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-gray-200 bg-white p-6"
        >
          <h3 className="mb-5 text-lg font-bold text-gray-950">
            {editingId ? "Edit Address" : "Add New Address"}
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map(([name, label]) => (
              <label
                key={name}
                className={`text-sm font-semibold text-gray-700 ${
                  ["address_line1", "address_line2"].includes(name)
                    ? "sm:col-span-2"
                    : ""
                }`}
              >
                {label}
                <input
                  className={inputClass}
                  name={name}
                  value={form[name] || ""}
                  onChange={handleChange}
                  required={
                    !["address_line2"].includes(name)
                  }
                  maxLength={name === "postal_code" ? 6 : undefined}
                />
              </label>
            ))}

            <label className="text-sm font-semibold text-gray-700">
              Country
              <input
                className={`${inputClass} bg-gray-50`}
                value="India"
                readOnly
              />
            </label>
          </div>

          <label className="mt-5 flex items-center gap-3 text-sm font-semibold text-gray-700">
            <input
              type="checkbox"
              name="is_default"
              checked={form.is_default}
              onChange={handleChange}
              className="h-4 w-4 accent-black"
            />
            Make this my default address
          </label>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gray-950 px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Address"}
            </button>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="py-8 text-sm text-gray-500">
          Loading addresses...
        </p>
      ) : addresses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <MapPin className="mx-auto text-gray-400" size={34} />
          <h3 className="mt-4 font-bold text-gray-950">
            No saved addresses
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Add your first delivery address.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <article
              key={address.id}
              className="rounded-2xl border border-gray-200 bg-white p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <MapPin size={18} />
                  <h3 className="font-bold text-gray-950">
                    {address.label}
                  </h3>
                </div>

                {address.is_default && (
                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                    Default
                  </span>
                )}
              </div>

              <p className="mt-4 font-semibold text-gray-900">
                {address.full_name}
              </p>

              <p className="mt-1 text-sm text-gray-500">
                {address.phone}
              </p>

              <p className="mt-1 break-all text-sm text-gray-500">
                {address.email}
              </p>

              <p className="mt-3 text-sm leading-6 text-gray-600">
                {formatAddress(address)}
              </p>

              <div className="mt-5 flex flex-wrap gap-3 border-t border-gray-100 pt-4">
                <button
                  onClick={() => startEdit(address)}
                  className="flex items-center gap-1 text-xs font-bold text-gray-700"
                >
                  <Pencil size={14} /> Edit
                </button>

                <button
                  onClick={() => handleDelete(address.id)}
                  className="flex items-center gap-1 text-xs font-bold text-red-600"
                >
                  <Trash2 size={14} /> Delete
                </button>

                {!address.is_default && (
                  <button
                    onClick={() => handleDefault(address.id)}
                    className="flex items-center gap-1 text-xs font-bold text-gray-700"
                  >
                    <Star size={14} /> Set default
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}