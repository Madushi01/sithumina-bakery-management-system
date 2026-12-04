
"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";

const API_URL = "http://127.0.0.1:8000/api";
const DEFAULT_IMAGE = "/figma/admin/chocolate-cake.png";

interface Product {
  id: number;
  name: string;
  category: string;
  price: string | number;
  description: string | null;
  image: string | null;
  is_available: boolean | number;
}

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("Cake");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [availability, setAvailability] = useState("Available");

  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState(DEFAULT_IMAGE);

  // Load existing product details
  useEffect(() => {
    async function loadProduct() {
      try {
        const token = localStorage.getItem("admin_token");

        if (!token) {
          alert("Please login as an admin.");
          router.push("/admin/login");
          return;
        }

        const response = await fetch(`${API_URL}/admin/products/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Unable to load product details.");
        }

        const result = await response.json();

        const product: Product =
          result.product ??
          result.data?.product ??
          result.data ??
          result;

        setName(product.name ?? "");
        setCategory(product.category ?? "Cake");
        setPrice(String(product.price ?? ""));
        setDescription(product.description ?? "");

        setAvailability(
          product.is_available ? "Available" : "Out of Stock"
        );

        if (product.image) {
          const imageUrl = product.image.startsWith("http")
            ? product.image
            : product.image.startsWith("/storage/")
              ? `http://127.0.0.1:8000${product.image}`
              : `http://127.0.0.1:8000/storage/${product.image}`;

          setPreview(imageUrl);
        } else {
          // Use the previous Chocolate Cake image
          setPreview(DEFAULT_IMAGE);
        }
      } catch (error) {
        console.error(error);
        alert("Could not load the product. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      loadProduct();
    }
  }, [id, router]);

  // Select a new product image
  function handleImageChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(selectedFile.type)) {
      alert("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 2 * 1024 * 1024) {
      alert("Image size must be less than 2MB.");
      event.target.value = "";
      return;
    }

    setImage(selectedFile);

    const imageUrl = URL.createObjectURL(selectedFile);
    setPreview(imageUrl);
  }

  // Update product
  async function handleUpdate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim() || !category || !price.trim()) {
      alert("Please complete all required fields.");
      return;
    }

    if (Number(price) <= 0 || !Number.isFinite(Number(price))) {
      alert("Please enter a valid price.");
      return;
    }

    try {
      setSaving(true);

      const token = localStorage.getItem("admin_token");

      if (!token) {
        alert("Please login as an admin.");
        router.push("/admin/login");
        return;
      }

      const formData = new FormData();

      formData.append("name", name);
      formData.append("category", category);
      formData.append("price", price);
      formData.append("description", description);
      formData.append(
        "is_available",
        availability === "Available" ? "1" : "0"
      );

      if (image) {
        formData.append("image", image);
      }

      const response = await fetch(`${API_URL}/admin/products/${id}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        console.error(result);
        alert(
          result.message || "Failed to update product. Please try again."
        );
        return;
      }

      alert("Product updated successfully!");
      router.push("/admin/products");
    } catch (error) {
      console.error(error);
      alert("Something went wrong while updating the product.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-gray-600">Loading product details...</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Page Title */}
      <h1 className="text-[32px] font-bold text-black">
        Edit Product
      </h1>

      <form onSubmit={handleUpdate}>
        {/* Form Layout */}
        <div className="mt-8 grid max-w-3xl grid-cols-1 gap-10 md:grid-cols-[220px_1fr]">

          {/* Image Section */}
          <div className="flex flex-col items-center">
            <div className="h-[220px] w-[220px] overflow-hidden border border-black bg-[#FFF8F0]">
              <img
                src={preview}
                alt="Product image"
                className="h-full w-full object-cover"
                onError={(event) => {
                  event.currentTarget.src = DEFAULT_IMAGE;
                }}
              />
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 rounded-md border border-gray-400 bg-white px-5 py-2 text-sm font-medium text-black hover:bg-gray-100"
            >
              Change Image
            </button>

            <p className="mt-2 text-xs text-gray-500">
              JPG, PNG or WEBP (Max 2MB)
            </p>
          </div>

          {/* Product Details */}
          <div className="grid grid-cols-[150px_1fr] items-center gap-x-4 gap-y-4">

            {/* Product Name */}
            <label className="text-sm font-semibold text-black">
              Product Name <span className="text-red-600">*</span>
            </label>

            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              className="w-full rounded-md bg-[#EFEFEF] px-4 py-2.5 text-sm text-black outline-none focus:ring-2 focus:ring-[#8B5E3C]"
            />

            {/* Category */}
            <label className="text-sm font-semibold text-black">
              Category <span className="text-red-600">*</span>
            </label>

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              required
              className="w-full rounded-md bg-[#EFEFEF] px-4 py-2.5 text-sm text-black outline-none focus:ring-2 focus:ring-[#8B5E3C]"
            >
              <option value="Cake">Cake</option>
              <option value="Pastry">Pastry</option>
              <option value="Sweets">Sweets</option>
              <option value="Bread">Bread</option>
            </select>

            {/* Price */}
            <label className="text-sm font-semibold text-black">
              Price (Rs.) <span className="text-red-600">*</span>
            </label>

            <input
              type="number"
              min="0.01"
              step="0.01"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              required
              className="w-full rounded-md bg-[#EFEFEF] px-4 py-2.5 text-sm text-black outline-none focus:ring-2 focus:ring-[#8B5E3C]"
            />

            {/* Description */}
            <label className="self-start pt-2 text-sm font-semibold text-black">
              Description
            </label>

            <textarea
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="w-full resize-none rounded-md bg-[#EFEFEF] px-4 py-2.5 text-sm text-black outline-none focus:ring-2 focus:ring-[#8B5E3C]"
            />

            {/* Availability */}
            <label className="text-sm font-semibold text-black">
              Availability
            </label>

            <select
              value={availability}
              onChange={(event) => setAvailability(event.target.value)}
              className="w-full rounded-md bg-[#EFEFEF] px-4 py-2.5 text-sm text-black outline-none focus:ring-2 focus:ring-[#8B5E3C]"
            >
              <option value="Available">Available</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex max-w-3xl justify-end gap-8">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[#8B5E3C] px-6 py-2 text-sm font-semibold text-white hover:bg-[#734D30] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Updating..." : "Update Product"}
          </button>

          <button
            type="button"
            onClick={() => router.push("/admin/products")}
            className="rounded-lg border border-gray-400 bg-white px-8 py-2 text-sm font-semibold text-black hover:bg-gray-100"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
