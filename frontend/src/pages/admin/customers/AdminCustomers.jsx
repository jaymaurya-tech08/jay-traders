import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Users,
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  ShieldCheck,
  ShieldX,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import {
  getAdminCustomers,
  updateAdminCustomerStatus,
} from "../../../services/adminCustomers";

const PAGE_SIZE = 10;

function getErrorMessage(error) {
  const data = error.response?.data;

  if (!data) {
    return "Something went wrong. Please try again.";
  }

  if (typeof data.detail === "string") {
    return data.detail;
  }

  return JSON.stringify(data);
}

function formatDate(value) {
  if (!value) return "Never";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function CustomerStatus({ active }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
        active
          ? "bg-emerald-50 text-emerald-700"
          : "bg-red-50 text-red-700"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active ? "bg-emerald-500" : "bg-red-500"
        }`}
      />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const totalPages = Math.max(
    1,
    Math.ceil(totalCount / PAGE_SIZE)
  );

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getAdminCustomers({
        page,
        page_size: PAGE_SIZE,
        search: search.trim(),
      });

      setCustomers(
        Array.isArray(data) ? data : data.results || []
      );

      setTotalCount(
        Array.isArray(data) ? data.length : data.count || 0
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    let cancelled = false;

    Promise.resolve().then(() => {
      if (!cancelled) {
        loadCustomers();
      }
    });

    return () => {
      cancelled = true;
    };
  }, [loadCustomers]);

  const handleSearch = (event) => {
    setSearch(event.target.value);
    setPage(1);
  };

  const handleStatusChange = async (customer) => {
    const nextStatus = !customer.is_active;

    const confirmed = window.confirm(
      nextStatus
        ? `Activate the account of ${customer.full_name}?`
        : `Deactivate the account of ${customer.full_name}?`
    );

    if (!confirmed) return;

    setUpdatingId(customer.id);
    setError("");

    try {
      const updated = await updateAdminCustomerStatus(
        customer.id,
        nextStatus
      );

      setCustomers((current) =>
        current.map((item) =>
          item.id === customer.id
            ? { ...item, ...updated }
            : item
        )
      );

      if (selectedCustomer?.id === customer.id) {
        setSelectedCustomer((current) => ({
          ...current,
          ...updated,
        }));
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-[1600px] space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-gray-500">
            Store management
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
            Customers
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage registered customers and their accounts.
          </p>
        </div>

        <button
          type="button"
          onClick={loadCustomers}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Registered customers
              </p>

              <h2 className="mt-2 text-3xl font-bold text-[#111827]">
                {totalCount.toLocaleString("en-IN")}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#c49a50]/10 text-[#a47b35]">
              <Users size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Customers on this page
              </p>

              <h2 className="mt-2 text-3xl font-bold text-[#111827]">
                {customers.length}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <UserRound size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* Customer table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-[#111827]">
              Customer directory
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Search and manage customer accounts.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="search"
              value={search}
              onChange={handleSearch}
              placeholder="Search customers..."
              className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#c49a50] focus:ring-2 focus:ring-[#c49a50]/10"
            />
          </div>
        </div>

        {error && (
          <div className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-gray-500">
            <LoaderCircle className="animate-spin" size={20} />
            Loading customers...
          </div>
        ) : customers.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <Users size={35} className="text-gray-300" />

            <h3 className="mt-4 font-semibold text-gray-800">
              No customers found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Try another search or check back later.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">
                      Customer
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Contact
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Joined
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Status
                    </th>

                    <th className="px-5 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {customers.map((customer) => (
                    <tr
                      key={customer.id}
                      className="transition hover:bg-gray-50/70"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#111827] text-sm font-bold text-white">
                            {(customer.full_name || "C")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-gray-800">
                              {customer.full_name}
                            </p>

                            <p className="mt-0.5 text-xs text-gray-500">
                              @{customer.username}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm text-gray-700">
                          {customer.email}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {customer.phone_number || "No phone added"}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {formatDate(customer.date_joined)}
                      </td>

                      <td className="px-5 py-4">
                        <CustomerStatus active={customer.is_active} />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedCustomer(customer)}
                            title="View customer"
                            className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100"
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            type="button"
                            disabled={updatingId === customer.id}
                            onClick={() => handleStatusChange(customer)}
                            title={
                              customer.is_active
                                ? "Deactivate customer"
                                : "Activate customer"
                            }
                            className={`rounded-lg border p-2 transition disabled:opacity-50 ${
                              customer.is_active
                                ? "border-red-100 text-red-600 hover:bg-red-50"
                                : "border-emerald-100 text-emerald-600 hover:bg-emerald-50"
                            }`}
                          >
                            {updatingId === customer.id ? (
                              <LoaderCircle
                                size={16}
                                className="animate-spin"
                              />
                            ) : customer.is_active ? (
                              <ShieldX size={16} />
                            ) : (
                              <ShieldCheck size={16} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-gray-500">
                Page {page} of {totalPages} · {totalCount} customers
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={17} />
                </button>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Customer details modal */}
      {selectedCustomer && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedCustomer(null);
            }
          }}
        >
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="font-bold text-[#111827]">
                  Customer details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Account information
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#111827] text-xl font-bold text-white">
                  {(selectedCustomer.full_name || "C")
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-gray-900">
                    {selectedCustomer.full_name}
                  </h3>

                  <p className="text-sm text-gray-500">
                    @{selectedCustomer.username}
                  </p>

                  <div className="mt-2">
                    <CustomerStatus active={selectedCustomer.is_active} />
                  </div>
                </div>
              </div>

              <div className="space-y-4 rounded-xl bg-gray-50 p-4">
                <div className="flex items-start gap-3">
                  <Mail size={17} className="mt-0.5 text-gray-400" />

                  <div>
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="mt-1 break-all text-sm font-medium text-gray-800">
                      {selectedCustomer.email}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {selectedCustomer.email_verified
                        ? "Verified"
                        : "Not verified"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone size={17} className="mt-0.5 text-gray-400" />

                  <div>
                    <p className="text-xs text-gray-500">Phone</p>
                    <p className="mt-1 text-sm font-medium text-gray-800">
                      {selectedCustomer.phone_number || "Not provided"}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {selectedCustomer.phone_verified
                        ? "Verified"
                        : "Not verified"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CalendarDays size={17} className="mt-0.5 text-gray-400" />

                  <div>
                    <p className="text-xs text-gray-500">Registration date</p>
                    <p className="mt-1 text-sm font-medium text-gray-800">
                      {formatDate(selectedCustomer.date_joined)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <UserRound size={17} className="mt-0.5 text-gray-400" />

                  <div>
                    <p className="text-xs text-gray-500">Last login</p>
                    <p className="mt-1 text-sm font-medium text-gray-800">
                      {formatDate(selectedCustomer.last_login)}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={updatingId === selectedCustomer.id}
                onClick={() => handleStatusChange(selectedCustomer)}
                className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition disabled:opacity-50 ${
                  selectedCustomer.is_active
                    ? "bg-red-50 text-red-700 hover:bg-red-100"
                    : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                }`}
              >
                {selectedCustomer.is_active ? (
                  <ShieldX size={17} />
                ) : (
                  <ShieldCheck size={17} />
                )}

                {selectedCustomer.is_active
                  ? "Deactivate customer account"
                  : "Activate customer account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}