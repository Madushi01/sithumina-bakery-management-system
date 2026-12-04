
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const API_URL = "http://127.0.0.1:8000/api";

export default function AddProduct() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [isAvailable, setIsAvailable] = useState("1");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleImageChange(file: File | null) {
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please select a JPG, PNG or WEBP image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Image size must not exceed 2 MB.");
      return;
    }

    setError("");
    setImage(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const token = localStorage.getItem("admin_token");

    if (!token) {
      router.push("/admin/login");
      return;
    }

    if (Number(price) < 0) {
      setError("Price cannot be negative.");
      return;
    }

    const formData = new FormData();
    formData.append("name", name);
    formData.append("description", description);
    formData.append("category", category);
    formData.append("price", price);
    formData.append("is_available", isAvailable);

    if (image) {
      formData.append("image", image);
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/admin/products`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("admin_token");
        router.push("/admin/login");
        return;
      }

      if (!response.ok) {
        if (response.status === 422 && data.errors) {
          throw new Error(
            Object.values(data.errors).flat().join(" ")
          );
        }

        throw new Error(data.message || "Failed to save product.");
      }

      alert("Product added successfully!");
      router.push("/admin/products");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="w-full text-[#111111]"
      style={{ fontFamily: "Poppins, Inter, Arial, sans-serif" }}
    >
      {/* PAGE TITLE */}
      <h1 className="mb-8 text-[32px] font-bold leading-tight">
        Add New Product
      </h1>

      <form onSubmit={handleSubmit}>
        <div className="grid max-w-3xl grid-cols-1 gap-8 md:grid-cols-[220px_minmax(0,1fr)] md:gap-10">

          {/* IMAGE UPLOAD */}
          <div className="w-full">
            <label
              htmlFor="product-image"
              className="flex h-[220px] w-full cursor-pointer flex-col items-center justify-center overflow-hidden border border-[#333333] bg-[#FFF8F0] transition hover:bg-[#F8EBDD]"
            >
              {preview ? (
                <img
                  src={preview}
                  alt="Product preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <>
                  <svg
                    viewBox="0 0 64 64"
                    className="h-14 w-14 text-[#8B5E3C]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  >
                    <rect x="5" y="5" width="54" height="54" rx="4" />
                    <circle cx="21" cy="22" r="4" />
                    <path d="M10 49 27 29 36 39 43 31 55 49Z" />
                  </svg>

                  <span className="mt-4 text-sm font-semibold text-[#8B5E3C]">
                    [JPG, PNG]
                  </span>
                </>
              )}
            </label>

            <input
              id="product-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) =>
                handleImageChange(e.target.files?.[0] || null)
              }
            />

            {image && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <span className="max-w-[150px] truncate text-xs text-[#6B6B6B]">
                  {image.name}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setImage(null);
                    setPreview("");
                  }}
                  className="text-xs font-semibold text-red-600 underline"
                >
                  Remove
                </button>
              </div>
            )}

            <p className="mt-2 text-xs text-[#6B6B6B]">
              JPG, PNG or WEBP. Maximum 2 MB.
            </p>
          </div>

          {/* PRODUCT DETAILS */}
          <div className="min-w-0 space-y-4">

            {/* PRODUCT NAME */}
            <div className="grid grid-cols-1 items-center gap-2 md:grid-cols-[150px_minmax(0,1fr)]">
              <label className="text-sm font-semibold">
                Product Name <span className="text-red-600">*</span>
              </label>

              <input
                type="text"
                required
                maxLength={255}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter product name"
                className="h-10 w-full rounded-md bg-[#EFEFEF] px-3 text-sm outline-none focus:ring-2 focus:ring-[#8B5E3C]"
              />
            </div>

            {/* CATEGORY */}
            <div className="grid grid-cols-1 items-center gap-2 md:grid-cols-[150px_minmax(0,1fr)]">
              <label className="text-sm font-semibold">
                Category <span className="text-red-600">*</span>
              </label>

              <select
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-10 w-full rounded-md bg-[#EFEFEF] px-3 text-sm outline-none focus:ring-2 focus:ring-[#8B5E3C]"
              >
                <option value="">Select category</option>
                <option value="Cake">Cake</option>
                <option value="Pastry">Pastry</option>
                <option value="Sweets">Sweets</option>
                <option value="Bread">Bread</option>
                <option value="Cookies">Cookies</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* PRICE */}
            <div className="grid grid-cols-1 items-center gap-2 md:grid-cols-[150px_minmax(0,1fr)]">
              <label className="text-sm font-semibold">
                Price (Rs.) <span className="text-red-600">*</span>
              </label>

              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Enter price"
                className="h-10 w-full rounded-md bg-[#EFEFEF] px-3 text-sm outline-none focus:ring-2 focus:ring-[#8B5E3C]"
              />
            </div>

            {/* DESCRIPTION */}
            <div className="grid grid-cols-1 items-start gap-2 md:grid-cols-[150px_minmax(0,1fr)]">
              <label className="pt-2 text-sm font-semibold">
                Description
              </label>

              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter product description"
                className="w-full resize-none rounded-md bg-[#EFEFEF] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#8B5E3C]"
              />
            </div>

            {/* AVAILABILITY */}
            <div className="grid grid-cols-1 items-center gap-2 md:grid-cols-[150px_minmax(0,1fr)]">
              <label className="text-sm font-semibold">
                Availability
              </label>

              <select
                value={isAvailable}
                onChange={(e) => setIsAvailable(e.target.value)}
                className="h-10 w-full rounded-md bg-[#EFEFEF] px-3 text-sm outline-none focus:ring-2 focus:ring-[#8B5E3C]"
              >
                <option value="1">Available</option>
                <option value="0">Out of Stock</option>
              </select>
            </div>
          </div>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mt-5 max-w-3xl rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* FORM BUTTONS */}
        <div className="mt-8 flex max-w-3xl flex-wrap justify-end gap-4">
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-[#8B5E3C] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#734D30] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save Product"}
          </button>

          <Link
            href="/admin/products"
            className="rounded-lg border border-[#D1D5DB] bg-white px-6 py-2.5 text-center text-sm font-semibold text-[#111111] transition hover:bg-[#FFF8F0]"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
