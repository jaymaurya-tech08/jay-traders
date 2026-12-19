
import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Upload,
  Tags,
  Building2,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
} from "lucide-react";

import {
  getAdminCategories,
  createAdminCategory,
  updateAdminCategory,
  deleteAdminCategory,
  uploadCategoryImage,
  getAdminBrands,
  createAdminBrand,
  updateAdminBrand,
  deleteAdminBrand,
  uploadBrandLogo,
} from "../../../services/adminCatalog";

const PAGE_SIZE = 10;

const emptyForm = {
  name: "",
  slug: "",
  description: "",
  image_url: "",
  logo_url: "",
  parent: "",
  sort_order: "0",
  is_active: true,
};

function makeSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getErrorMessage(error) {
  const data = error.response?.data;

  if (!data) {
    return "Something went wrong. Please try again.";
  }

  if (typeof data.detail === "string") {
    return data.detail;
  }

  if (typeof data === "string") {
    return data;
  }

  return Object.entries(data)
    .map(([field, messages]) => {
      const message = Array.isArray(messages)
        ? messages.join(", ")
        : typeof messages === "string"
          ? messages
          : JSON.stringify(messages);

      return `${field}: ${message}`;
    })
    .join(" | ");
}

function getResults(data) {
  return Array.isArray(data) ? data : data.results || [];
}

export default function CatalogManagement() {
  const [activeTab, setActiveTab] = useState("categories");

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [selectedFile, setSelectedFile] = useState(null);

  const isCategory = activeTab === "categories";
  const items = isCategory ? categories : brands;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = {
        page,
        page_size: PAGE_SIZE,
        search,
      };

      const data = isCategory
        ? await getAdminCategories(params)
        : await getAdminBrands(params);

      const results = getResults(data);

      if (isCategory) {
        setCategories(results);
      } else {
        setBrands(results);
      }

      setTotalCount(
        Array.isArray(data) ? data.length : data.count || 0
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [isCategory, page, search]);

 useEffect(() => {
  let cancelled = false;

  Promise.resolve().then(() => {
    if (!cancelled) {
      loadItems();
    }
  });

  return () => {
    cancelled = true;
  };
}, [loadItems]);

  const changeTab = (tab) => {
    setActiveTab(tab);
    setPage(1);
    setSearch("");
    setError("");
  };

  const openCreateModal = () => {
    setEditingItem(null);
    setForm(emptyForm);
    setSelectedFile(null);
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);

    setForm({
      name: item.name || "",
      slug: item.slug || "",
      description: item.description || "",
      image_url: item.image_url || "",
      logo_url: item.logo_url || "",
      parent: item.parent ? String(item.parent) : "",
      sort_order: String(item.sort_order ?? 0),
      is_active: Boolean(item.is_active),
    });

    setSelectedFile(null);
    setError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingItem(null);
    setSelectedFile(null);
    setForm(emptyForm);
  };

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleNameChange = (value) => {
    setForm((current) => ({
      ...current,
      name: value,
      slug:
        !current.slug ||
        current.slug === makeSlug(current.name)
          ? makeSlug(value)
          : current.slug,
    }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    setError("");
    setSelectedFile(file);
    event.target.value = "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Name is required.");
      return;
    }

    if (!form.slug.trim()) {
      setError("Slug is required.");
      return;
    }

    setSaving(true);

    try {
      let imageUrl = isCategory
        ? form.image_url
        : form.logo_url;

      if (selectedFile) {
        const result = isCategory
          ? await uploadCategoryImage(selectedFile)
          : await uploadBrandLogo(selectedFile);

        imageUrl = result.image_url;
      }

      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim(),
        description: form.description,
        is_active: form.is_active,
      };

      if (isCategory) {
        payload.image_url = imageUrl;
        payload.parent = form.parent
          ? Number(form.parent)
          : null;
        payload.sort_order = Number(form.sort_order);
      } else {
        payload.logo_url = imageUrl;
      }

      if (editingItem) {
        if (isCategory) {
          await updateAdminCategory(editingItem.id, payload);
        } else {
          await updateAdminBrand(editingItem.id, payload);
        }
      } else if (isCategory) {
        await createAdminCategory(payload);
      } else {
        await createAdminBrand(payload);
      }

      setModalOpen(false);
      setEditingItem(null);
      setSelectedFile(null);
      setForm(emptyForm);

      await loadItems();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.name}"?`
    );

    if (!confirmed) return;

    setError("");

    try {
      if (isCategory) {
        await deleteAdminCategory(item.id);
      } else {
        await deleteAdminBrand(item.id);
      }

      if (items.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await loadItems();
      }
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const toggleStatus = async (item) => {
    setError("");

    try {
      const payload = {
        is_active: !item.is_active,
      };

      if (isCategory) {
        await updateAdminCategory(item.id, payload);
      } else {
        await updateAdminBrand(item.id, payload);
      }

      await loadItems();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const parentName = (parentId) => {
    const parent = categories.find(
      (category) => category.id === parentId
    );

    return parent?.name || "—";
  };

  return (
    <section className="mx-auto max-w-7xl space-y-6">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gray-400">
            Store management
          </p>

          <h1 className="mt-2 text-2xl font-bold text-gray-950 sm:text-3xl">
            Categories & Brands
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Organise your product catalogue and manage your brands.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-gray-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
        >
          <Plus size={17} />
          Add {isCategory ? "category" : "brand"}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-gray-200 bg-white p-2">
        <button
          type="button"
          onClick={() => changeTab("categories")}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${
            isCategory
              ? "bg-gray-950 text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <Tags size={17} />
          Categories
        </button>

        <button
          type="button"
          onClick={() => changeTab("brands")}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${
            !isCategory
              ? "bg-gray-950 text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <Building2 size={17} />
          Brands
        </button>
      </div>

      {/* Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-4">
        <div className="relative w-full max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder={`Search ${activeTab}...`}
            className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-gray-900"
          />
        </div>

        <p className="text-sm text-gray-500">
          {totalCount} {activeTab} found
        </p>
      </div>

      {/* Error */}
      {error && !modalOpen && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
        {loading ? (
          <div className="flex items-center justify-center gap-3 p-12 text-sm text-gray-500">
            <LoaderCircle size={20} className="animate-spin" />
            Loading {activeTab}...
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-500">
              {isCategory ? <Tags size={25} /> : <Building2 size={25} />}
            </div>

            <h3 className="mt-4 font-bold text-gray-900">
              No {activeTab} found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Add your first {isCategory ? "category" : "brand"} to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="border-b border-gray-200 bg-gray-50">
                <tr>
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                    {isCategory ? "Category" : "Brand"}
                  </th>

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                    Slug
                  </th>

                  {isCategory && (
                    <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                      Parent category
                    </th>
                  )}

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                    Status
                  </th>

                  <th className="px-5 py-4 text-right text-xs font-bold uppercase tracking-wider text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {items.map((item) => {
                  const image = isCategory
                    ? item.image_url
                    : item.logo_url;

                  return (
                    <tr key={item.id} className="hover:bg-gray-50/70">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                            {image ? (
                              <img
                                src={image}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                            ) : isCategory ? (
                              <Tags size={19} className="text-gray-400" />
                            ) : (
                              <Building2 size={19} className="text-gray-400" />
                            )}
                          </div>

                          <div>
                            <p className="font-semibold text-gray-900">
                              {item.name}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              ID: {item.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {item.slug}
                      </td>

                      {isCategory && (
                        <td className="px-5 py-4 text-sm text-gray-600">
                          {item.parent
                            ? parentName(item.parent)
                            : "Main category"}
                        </td>
                      )}

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() => toggleStatus(item)}
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            item.is_active
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {item.is_active ? "Active" : "Inactive"}
                        </button>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            title="Edit"
                            className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            title="Delete"
                            className="rounded-lg border border-red-100 p-2 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500">
          Page {page} of {totalPages}
        </p>

        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage((current) => current - 1)}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 disabled:opacity-40"
          >
            <ChevronLeft size={16} />
            Previous
          </button>

          <button
            type="button"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((current) => current + 1)}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 disabled:opacity-40"
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Create / Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-6 w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-gray-950">
                  {editingItem ? "Edit" : "Create"}{" "}
                  {isCategory ? "category" : "brand"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Enter the details below.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Name *
                </label>

                <input
                  required
                  value={form.name}
                  onChange={(event) => handleNameChange(event.target.value)}
                  placeholder={isCategory ? "Electronics" : "Samsung"}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-900"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Slug *
                </label>

                <input
                  required
                  value={form.slug}
                  onChange={(event) =>
                    updateField("slug", makeSlug(event.target.value))
                  }
                  placeholder="electronics"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-900"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Description
                </label>

                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-900"
                  placeholder="Write a short description..."
                />
              </div>

              {isCategory && (
                <>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Parent category
                    </label>

                    <select
                      value={form.parent}
                      onChange={(event) =>
                        updateField("parent", event.target.value)
                      }
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-gray-900"
                    >
                      <option value="">No parent (main category)</option>

                      {categories
                        .filter(
                          (category) =>
                            category.id !== editingItem?.id
                        )
                        .map((category) => (
                          <option
                            key={category.id}
                            value={category.id}
                          >
                            {category.name}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Sort order
                    </label>

                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={form.sort_order}
                      onChange={(event) =>
                        updateField("sort_order", event.target.value)
                      }
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-900"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  {isCategory ? "Category image" : "Brand logo"}
                </label>

                {(selectedFile || (isCategory ? form.image_url : form.logo_url)) && (
                  <div className="mb-3 flex items-center gap-3">
                    <img
                      src={
                        selectedFile
                          ? URL.createObjectURL(selectedFile)
                          : isCategory
                            ? form.image_url
                            : form.logo_url
                      }
                      alt="Preview"
                      className="h-16 w-16 rounded-xl border border-gray-200 object-cover"
                    />

                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-800">
                        {selectedFile ? selectedFile.name : "Current image"}
                      </p>

                      <p className="text-xs text-gray-500">
                        Maximum file size: 5 MB
                      </p>
                    </div>
                  </div>
                )}

                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 px-4 py-4 text-sm font-semibold text-gray-600 hover:border-gray-900">
                  <Upload size={17} />
                  Choose image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              <label className="flex items-center gap-3 text-sm font-medium text-gray-700">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(event) =>
                    updateField("is_active", event.target.checked)
                  }
                  className="h-4 w-4 accent-black"
                />
                Active and visible in store
              </label>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-950 px-6 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
                >
                  {saving && (
                    <LoaderCircle size={16} className="animate-spin" />
                  )}

                  {saving
                    ? "Saving..."
                    : editingItem
                      ? "Save changes"
                      : `Create ${isCategory ? "category" : "brand"}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
