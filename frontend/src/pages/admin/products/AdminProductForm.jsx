
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Upload,
  X,
  Save,
} from "lucide-react";

import {
  getCategories,
  getBrands,
} from "../../../services/catalog";

import {
  createAdminProduct,
  getAdminProduct,
  updateAdminProduct,
  uploadProductImage,
} from "../../../services/adminCatalog";

const emptyForm = {
  name: "",
  slug: "",
  sku: "",
  category: "",
  brand: "",
  short_description: "",
  description: "",
  price: "",
  compare_at_price: "",
  stock_quantity: "0",
  is_featured: false,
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

export default function AdminProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const isEditing = Boolean(id);

  const [form, setForm] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [variants, setVariants] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadFormData() {
      setLoading(true);
      setError("");

      try {
        const [categoryData, brandData, productData] =
          await Promise.all([
            getCategories(),
            getBrands(),
            isEditing ? getAdminProduct(id) : Promise.resolve(null),
          ]);

        if (cancelled) return;

        setCategories(
          Array.isArray(categoryData)
            ? categoryData
            : categoryData.results || []
        );

        setBrands(
          Array.isArray(brandData)
            ? brandData
            : brandData.results || []
        );

        if (productData) {
          setForm({
            name: productData.name || "",
            slug: productData.slug || "",
            sku: productData.sku || "",
            category: String(productData.category || ""),
            brand: productData.brand
              ? String(productData.brand)
              : "",
            short_description: productData.short_description || "",
            description: productData.description || "",
            price: productData.price ?? "",
            compare_at_price: productData.compare_at_price ?? "",
            stock_quantity: String(productData.stock_quantity ?? 0),
            is_featured: Boolean(productData.is_featured),
            is_active: Boolean(productData.is_active),
          });

          setExistingImages(
            (productData.images || []).map((image) => ({
              image_url: image.image_url,
              alt_text: image.alt_text || "",
              sort_order: image.sort_order ?? 0,
            }))
          );

          setVariants(
            (productData.variants || []).map((variant) => ({
              name: variant.name || "",
              sku: variant.sku || "",
              attributes: variant.attributes || {},
              price: variant.price ?? "",
              is_active: Boolean(variant.is_active),
            }))
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadFormData();

    return () => {
      cancelled = true;
    };
  }, [id, isEditing]);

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
      slug: current.slug === "" || current.slug === makeSlug(current.name)
        ? makeSlug(value)
        : current.slug,
    }));
  };

  const handleImageSelection = (event) => {
    const selectedFiles = Array.from(event.target.files || []);

    const validFiles = selectedFiles.filter((file) => {
      if (!file.type.startsWith("image/")) return false;
      if (file.size > 5 * 1024 * 1024) return false;
      return true;
    });

    if (validFiles.length !== selectedFiles.length) {
      setError("Only image files up to 5 MB are accepted.");
    } else {
      setError("");
    }

    setNewImages((current) => [
      ...current,
      ...validFiles,
    ]);

    event.target.value = "";
  };

  const removeNewImage = (index) => {
    setNewImages((current) =>
      current.filter((_, imageIndex) => imageIndex !== index)
    );
  };

  const removeExistingImage = (index) => {
    setExistingImages((current) =>
      current.filter((_, imageIndex) => imageIndex !== index)
    );
  };

  const addVariant = () => {
    setVariants((current) => [
      ...current,
      {
        name: "",
        sku: "",
        attributes: {},
        price: "",
        is_active: true,
      },
    ]);
  };

  const updateVariant = (index, field, value) => {
    setVariants((current) =>
      current.map((variant, variantIndex) =>
        variantIndex === index
          ? { ...variant, [field]: value }
          : variant
      )
    );
  };

  const removeVariant = (index) => {
    setVariants((current) =>
      current.filter((_, variantIndex) => variantIndex !== index)
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim() || !form.sku.trim() || !form.category) {
      setError("Product name, SKU and category are required.");
      return;
    }

    if (Number(form.price) < 0 || form.price === "") {
      setError("Enter a valid product price.");
      return;
    }

    if (
      form.compare_at_price !== "" &&
      Number(form.compare_at_price) < 0
    ) {
      setError("Compare-at price cannot be negative.");
      return;
    }

    if (
      form.compare_at_price !== "" &&
      Number(form.compare_at_price) < Number(form.price)
    ) {
      setError("Compare-at price should be greater than or equal to the selling price.");
      return;
    }

    if (
      !Number.isInteger(Number(form.stock_quantity)) ||
      Number(form.stock_quantity) < 0
    ) {
      setError("Stock quantity must be a non-negative whole number.");
      return;
    }

    for (const variant of variants) {
      if (!variant.name.trim() || !variant.sku.trim()) {
        setError("Every variant must have a name and SKU.");
        return;
      }
    }

    setSaving(true);

    try {
      const uploadedImages = [];

      for (const file of newImages) {
        const result = await uploadProductImage(file);

        uploadedImages.push({
          image_url: result.image_url,
          alt_text: form.name,
          sort_order: existingImages.length + uploadedImages.length,
        });
      }

      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim() || makeSlug(form.name),
        sku: form.sku.trim(),
        category: Number(form.category),
        brand: form.brand ? Number(form.brand) : null,
        short_description: form.short_description,
        description: form.description,
        price: form.price,
        compare_at_price:
          form.compare_at_price === ""
            ? null
            : form.compare_at_price,
        stock_quantity: Number(form.stock_quantity),
        is_featured: form.is_featured,
        is_active: form.is_active,

        images: [
          ...existingImages.map((image, index) => ({
            ...image,
            sort_order: index,
          })),
          ...uploadedImages,
        ],

        variants: variants.map((variant) => ({
          name: variant.name.trim(),
          sku: variant.sku.trim(),
          attributes: variant.attributes || {},
          price: variant.price === "" ? null : variant.price,
          is_active: variant.is_active,
        })),
      };

      if (isEditing) {
        await updateAdminProduct(id, payload);
      } else {
        await createAdminProduct(payload);
      }

      navigate("/admin/products", {
        replace: true,
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
        Loading product form...
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/admin/products"
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-950"
          >
            <ArrowLeft size={16} />
            Back to products
          </Link>

          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gray-400">
            Product management
          </p>

          <h1 className="mt-2 text-2xl font-bold text-gray-950 sm:text-3xl">
            {isEditing ? "Edit product" : "Add new product"}
          </h1>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
          <h2 className="text-lg font-bold text-gray-950">
            Basic information
          </h2>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Product name *
              </label>
              <input
                required
                value={form.name}
                onChange={(event) => handleNameChange(event.target.value)}
                placeholder="Enter product name"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-900"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Product slug *
              </label>
              <input
                required
                value={form.slug}
                onChange={(event) => updateField("slug", makeSlug(event.target.value))}
                placeholder="product-slug"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-900"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                SKU *
              </label>
              <input
                required
                value={form.sku}
                onChange={(event) => updateField("sku", event.target.value)}
                placeholder="JT-PROD-001"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-900"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Category *
              </label>
              <select
                required
                value={form.category}
                onChange={(event) => updateField("category", event.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-gray-900"
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Brand
              </label>
              <select
                value={form.brand}
                onChange={(event) => updateField("brand", event.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-gray-900"
              >
                <option value="">No brand</option>
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Short description
              </label>
              <input
                maxLength={300}
                value={form.short_description}
                onChange={(event) => updateField("short_description", event.target.value)}
                placeholder="A short summary of this product"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-900"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Full description
              </label>
              <textarea
                rows={6}
                value={form.description}
                onChange={(event) => updateField("description", event.target.value)}
                placeholder="Describe your product..."
                className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-900"
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
          <h2 className="text-lg font-bold text-gray-950">
            Pricing and inventory
          </h2>

          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Selling price (₹) *
              </label>
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(event) => updateField("price", event.target.value)}
                placeholder="999.00"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-900"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Compare-at price (₹)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.compare_at_price}
                onChange={(event) => updateField("compare_at_price", event.target.value)}
                placeholder="1299.00"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-900"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Stock quantity *
              </label>
              <input
                required
                type="number"
                min="0"
                step="1"
                value={form.stock_quantity}
                onChange={(event) => updateField("stock_quantity", event.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-gray-900"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-6">
            <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-gray-700">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(event) => updateField("is_featured", event.target.checked)}
                className="h-4 w-4 accent-black"
              />
              Featured product
            </label>

            <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-gray-700">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(event) => updateField("is_active", event.target.checked)}
                className="h-4 w-4 accent-black"
              />
              Active and visible in store
            </label>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
          <h2 className="text-lg font-bold text-gray-950">
            Product images
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Upload image files up to 5 MB each. Images are stored in Cloudinary.
          </p>

          <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 px-5 py-10 text-center transition hover:border-gray-900">
            <Upload size={25} className="text-gray-400" />
            <span className="mt-3 text-sm font-semibold text-gray-800">
              Select product images
            </span>
            <span className="mt-1 text-xs text-gray-500">
              PNG, JPG, WEBP and other image formats
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageSelection}
              className="hidden"
            />
          </label>

          {(existingImages.length > 0 || newImages.length > 0) && (
            <div className="mt-5 space-y-3">
              {existingImages.map((image, index) => (
                <div
                  key={`${image.image_url}-${index}`}
                  className="flex items-center gap-3 rounded-xl border border-gray-200 p-3"
                >
                  <img
                    src={image.image_url}
                    alt={image.alt_text || "Product"}
                    className="h-14 w-14 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-800">
                      Existing product image
                    </p>
                    <p className="text-xs text-gray-500">
                      Already stored in Cloudinary
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeExistingImage(index)}
                    className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    aria-label="Remove existing image"
                  >
                    <X size={17} />
                  </button>
                </div>
              ))}

              {newImages.map((file, index) => (
                <div
                  key={`${file.name}-${index}`}
                  className="flex items-center gap-3 rounded-xl border border-gray-200 p-3"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
                    <Upload size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-800">
                      {file.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {(file.size / 1024 / 1024).toFixed(2)} MB · New upload
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeNewImage(index)}
                    className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    aria-label="Remove selected image"
                  >
                    <X size={17} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-950">
                Product variants
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Add different options such as size, colour or pack.
              </p>
            </div>

            <button
              type="button"
              onClick={addVariant}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold hover:border-gray-900"
            >
              <Plus size={16} />
              Add variant
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {variants.length === 0 && (
              <p className="rounded-xl bg-gray-50 p-5 text-center text-sm text-gray-500">
                No variants added. Variants are optional.
              </p>
            )}

            {variants.map((variant, index) => (
              <div
                key={index}
                className="rounded-xl border border-gray-200 p-4"
              >
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm font-bold text-gray-800">
                    Variant {index + 1}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeVariant(index)}
                    className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    aria-label={`Remove variant ${index + 1}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-gray-600">
                      Variant name *
                    </label>
                    <input
                      value={variant.name}
                      onChange={(event) => updateVariant(index, "name", event.target.value)}
                      placeholder="Large / Black / Pack of 2"
                      className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-gray-900"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-gray-600">
                      Variant SKU *
                    </label>
                    <input
                      value={variant.sku}
                      onChange={(event) => updateVariant(index, "sku", event.target.value)}
                      placeholder="JT-PROD-001-L"
                      className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-gray-900"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-gray-600">
                      Variant price (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={variant.price}
                      onChange={(event) => updateVariant(index, "price", event.target.value)}
                      placeholder="Leave blank to use product price"
                      className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-gray-900"
                    />
                  </div>

                  <label className="flex items-center gap-2 self-end pb-2 text-sm text-gray-700">
                    <input
                      type="checkbox"
                      checked={variant.is_active}
                      onChange={(event) => updateVariant(index, "is_active", event.target.checked)}
                      className="h-4 w-4 accent-black"
                    />
                    Variant active
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Link
            to="/admin/products"
            className="rounded-xl border border-gray-200 px-6 py-3 text-center text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-950 px-7 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={17} />
            {saving
              ? "Saving product..."
              : isEditing
                ? "Update product"
                : "Create product"}
          </button>
        </div>
      </form>
    </section>
  );
}
