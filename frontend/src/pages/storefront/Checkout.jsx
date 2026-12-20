
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Truck,
  MapPin,
} from "lucide-react";

import { useCart } from "../../context/CartContext";
import { placeOrder } from "../../services/orders";
import { getAddresses } from "../../services/customer";

function formatPrice(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

const initialForm = {
  full_name: "",
  phone: "",
  email: "",
  address_line1: "",
  address_line2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "India",
  customer_note: "",
  payment_method: "cod",
};

function getAddressList(data) {
  if (Array.isArray(data)) return data;
  return data?.results || [];
}

export default function Checkout() {
  const navigate = useNavigate();

  const {
    items,
    subtotal,
    totalItems,
    loading: cartLoading,
  } = useCart();

  const [form, setForm] = useState(initialForm);

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");

  const [addressesLoading, setAddressesLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const shippingFee = subtotal >= 999 ? 0 : 99;
  const total = subtotal + shippingFee;

  // Load saved customer addresses.
  useEffect(() => {
    let active = true;

    async function loadSavedAddresses() {
      try {
        const response = await getAddresses();

        if (!active) return;

        const addresses = getAddressList(response);

        setSavedAddresses(addresses);

        const defaultAddress =
          addresses.find((address) => address.is_default) ||
          addresses[0];

        if (defaultAddress) {
          setSelectedAddressId(String(defaultAddress.id));

          setForm((current) => ({
            ...current,
            full_name: defaultAddress.full_name || "",
            phone: defaultAddress.phone || "",
            email: defaultAddress.email || "",
            address_line1: defaultAddress.address_line1 || "",
            address_line2: defaultAddress.address_line2 || "",
            city: defaultAddress.city || "",
            state: defaultAddress.state || "",
            postal_code: defaultAddress.postal_code || "",
            country: defaultAddress.country || "India",
          }));
        }
      } catch {
        // Manual address entry remains available if the API fails.
        if (active) {
          setSavedAddresses([]);
        }
      } finally {
        if (active) {
          setAddressesLoading(false);
        }
      }
    }

    loadSavedAddresses();

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setFieldErrors((current) => ({
      ...current,
      [name]: undefined,
    }));

    setError("");
  };

  // Select an existing saved address or switch to manual entry.
  const handleSavedAddressChange = (event) => {
    const id = event.target.value;

    setSelectedAddressId(id);
    setFieldErrors({});
    setError("");

    if (!id) {
      setForm((current) => ({
        ...current,
        full_name: "",
        phone: "",
        email: "",
        address_line1: "",
        address_line2: "",
        city: "",
        state: "",
        postal_code: "",
        country: "India",
      }));

      return;
    }

    const address = savedAddresses.find(
      (item) => String(item.id) === id
    );

    if (!address) return;

    setForm((current) => ({
      ...current,
      full_name: address.full_name || "",
      phone: address.phone || "",
      email: address.email || "",
      address_line1: address.address_line1 || "",
      address_line2: address.address_line2 || "",
      city: address.city || "",
      state: address.state || "",
      postal_code: address.postal_code || "",
      country: address.country || "India",
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setFieldErrors({});
    setSubmitting(true);

    try {
      const response = await placeOrder({
        ...form,
        country: "India",
        payment_method: "cod",
      });

      navigate("/order-success", {
        replace: true,
        state: {
          order: response.order,
        },
      });
    } catch (err) {
      const data = err.response?.data;

      if (data && typeof data === "object" && !data.detail) {
        setFieldErrors(data);
      }

      setError(
        data?.detail ||
          data?.message ||
          "We could not place your order. Please check your details and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-gray-900";

  const renderFieldError = (name) => {
    const value = fieldErrors[name];

    if (!value) return null;

    return (
      <p className="mt-1 text-xs text-red-600">
        {Array.isArray(value) ? value[0] : value}
      </p>
    );
  };

  if (cartLoading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-gray-500">
          Loading checkout...
        </p>
      </main>
    );
  }

  if (!items.length) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center px-5 text-center">
        <h1 className="text-2xl font-bold text-gray-950">
          Your cart is empty
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Add products before proceeding to checkout.
        </p>

        <Link
          to="/shop"
          className="mt-6 rounded-xl bg-gray-950 px-6 py-3 text-sm font-bold text-white"
        >
          Explore products
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fafafa] px-5 py-12 md:py-16">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/cart"
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-black"
        >
          <ArrowLeft size={16} />
          Back to cart
        </Link>

        <div className="mt-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-gray-400">
            JAY TRADERS
          </p>

          <h1 className="mt-3 text-3xl font-bold text-gray-950 md:text-4xl">
            Checkout
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Enter your delivery details to complete your order.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-7 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="mt-9 grid items-start gap-8 lg:grid-cols-[1fr_380px]"
        >
          <div className="space-y-7">
            {/* Delivery information */}
            <section className="rounded-2xl border border-gray-200 bg-white p-6 md:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100">
                  <Truck size={20} />
                </div>

                <div>
                  <h2 className="font-bold text-gray-950">
                    Delivery information
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    Where should we deliver your order?
                  </p>
                </div>
              </div>

              {/* Saved address selection */}
              <div className="mt-7">
                <label className="block text-sm font-semibold text-gray-700">
                  <span className="flex items-center gap-2">
                    <MapPin size={16} />
                    Choose a saved delivery address
                  </span>

                  <select
                    value={selectedAddressId}
                    onChange={handleSavedAddressChange}
                    disabled={addressesLoading}
                    className={inputClass}
                  >
                    <option value="">
                      {addressesLoading
                        ? "Loading addresses..."
                        : "Enter a new address"}
                    </option>

                    {savedAddresses.map((address) => (
                      <option
                        key={address.id}
                        value={String(address.id)}
                      >
                        {address.label} — {address.full_name},{" "}
                        {address.city}
                        {address.is_default ? " (Default)" : ""}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-gray-500">
                    {savedAddresses.length > 0
                      ? "Select an address to automatically fill the delivery form."
                      : "You can enter your delivery address manually."}
                  </p>

                  <Link
                    to="/account/addresses"
                    className="text-xs font-semibold text-gray-700 underline hover:text-black"
                  >
                    Manage addresses
                  </Link>
                </div>
              </div>

              {/* Address form */}
              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                <label className="text-sm font-semibold text-gray-700 sm:col-span-2">
                  Full name *
                  <input
                    className={inputClass}
                    name="full_name"
                    value={form.full_name}
                    onChange={handleChange}
                    autoComplete="name"
                    required
                    maxLength={150}
                  />
                  {renderFieldError("full_name")}
                </label>

                <label className="text-sm font-semibold text-gray-700">
                  Mobile number *
                  <input
                    className={inputClass}
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    autoComplete="tel"
                    placeholder="10-digit mobile number"
                    required
                    maxLength={15}
                  />
                  {renderFieldError("phone")}
                </label>

                <label className="text-sm font-semibold text-gray-700">
                  Email address *
                  <input
                    className={inputClass}
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                  />
                  {renderFieldError("email")}
                </label>

                <label className="text-sm font-semibold text-gray-700 sm:col-span-2">
                  Address line 1 *
                  <input
                    className={inputClass}
                    name="address_line1"
                    value={form.address_line1}
                    onChange={handleChange}
                    autoComplete="address-line1"
                    placeholder="House number, street, area"
                    required
                    maxLength={255}
                  />
                  {renderFieldError("address_line1")}
                </label>

                <label className="text-sm font-semibold text-gray-700 sm:col-span-2">
                  Address line 2
                  <input
                    className={inputClass}
                    name="address_line2"
                    value={form.address_line2}
                    onChange={handleChange}
                    autoComplete="address-line2"
                    placeholder="Landmark (optional)"
                    maxLength={255}
                  />
                  {renderFieldError("address_line2")}
                </label>

                <label className="text-sm font-semibold text-gray-700">
                  City *
                  <input
                    className={inputClass}
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    autoComplete="address-level2"
                    required
                    maxLength={100}
                  />
                  {renderFieldError("city")}
                </label>

                <label className="text-sm font-semibold text-gray-700">
                  State *
                  <input
                    className={inputClass}
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                    autoComplete="address-level1"
                    required
                    maxLength={100}
                  />
                  {renderFieldError("state")}
                </label>

                <label className="text-sm font-semibold text-gray-700">
                  PIN code *
                  <input
                    className={inputClass}
                    name="postal_code"
                    value={form.postal_code}
                    onChange={handleChange}
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="postal-code"
                    required
                  />
                  {renderFieldError("postal_code")}
                </label>

                <label className="text-sm font-semibold text-gray-700">
                  Country
                  <input
                    className={`${inputClass} bg-gray-50`}
                    name="country"
                    value="India"
                    readOnly
                  />
                </label>
              </div>
            </section>

            {/* Payment method */}
            <section className="rounded-2xl border border-gray-200 bg-white p-6 md:p-8">
              <h2 className="font-bold text-gray-950">
                Payment method
              </h2>

              <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-4">
                <input
                  type="radio"
                  name="payment_method"
                  value="cod"
                  checked={form.payment_method === "cod"}
                  onChange={handleChange}
                  className="mt-1 accent-black"
                />

                <span>
                  <span className="block text-sm font-bold text-gray-900">
                    Cash on Delivery
                  </span>

                  <span className="mt-1 block text-xs text-gray-500">
                    Pay when your order is delivered.
                  </span>
                </span>
              </label>

              {renderFieldError("payment_method")}

              <label className="mt-5 block text-sm font-semibold text-gray-700">
                Order note (optional)

                <textarea
                  name="customer_note"
                  value={form.customer_note}
                  onChange={handleChange}
                  rows={3}
                  className={inputClass}
                  placeholder="Any special instructions for delivery?"
                />
                {renderFieldError("customer_note")}
              </label>
            </section>
          </div>

          {/* Order summary */}
          <aside className="rounded-2xl border border-gray-200 bg-white p-6 lg:sticky lg:top-28">
            <h2 className="text-lg font-bold text-gray-950">
              Order summary
            </h2>

            <div className="mt-5 divide-y divide-gray-100">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between gap-4 py-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900">
                      {item.product_name}
                    </p>

                    {item.variant_name && (
                      <p className="mt-1 text-xs text-gray-500">
                        {item.variant_name}
                      </p>
                    )}

                    <p className="mt-1 text-xs text-gray-500">
                      Qty: {item.quantity}
                    </p>
                  </div>

                  <p className="shrink-0 text-sm font-semibold text-gray-900">
                    {formatPrice(item.line_total)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-4 border-t border-gray-100 pt-5 text-sm">
              <div className="flex justify-between text-gray-500">
                <span>Items ({totalItems})</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              <div className="flex justify-between text-gray-500">
                <span>Shipping</span>
                <span>
                  {shippingFee === 0
                    ? "FREE"
                    : formatPrice(shippingFee)}
                </span>
              </div>
            </div>

            {subtotal < 999 && (
              <p className="mt-4 rounded-lg bg-gray-50 p-3 text-xs text-gray-600">
                Add {formatPrice(999 - subtotal)} more to qualify for free shipping.
              </p>
            )}

            <div className="mt-6 flex justify-between border-t border-gray-100 pt-5">
              <span className="font-bold text-gray-950">
                Total
              </span>

              <span className="text-xl font-bold text-gray-950">
                {formatPrice(total)}
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting || addressesLoading}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-gray-950 px-5 py-4 text-sm font-bold text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Placing order..." : "Place order"}

              {!submitting && <ArrowRight size={17} />}
            </button>

            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-400">
              <ShieldCheck size={15} />
              Secure checkout
            </div>

            <p className="mt-3 text-center text-xs text-gray-400">
              Shipping and final totals are verified by our server.
            </p>
          </aside>
        </form>
      </div>
    </main>
  );
}
