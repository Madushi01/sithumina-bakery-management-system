
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Product {
  id: number;
  name: string;
  description: string | null;
  price: string | number;
  category: string;
  image: string | null;
  is_available: boolean;
  is_featured: boolean;
}

const API_URL = "http://127.0.0.1:8000/api";

function getProductImage(product: Product) {
  if (product.image) {
    if (product.image.startsWith("http")) {
      return product.image;
    }

    return `http://127.0.0.1:8000/storage/${product.image}`;
  }

  const name = product.name.toLowerCase();
  const category = product.category.toLowerCase();

  if (name.includes("chocolate")) {
    return "/figma/admin/chocolate-cake.png";
  }

  if (name.includes("vanilla")) {
    return "/figma/admin/vanilla-cake.png";
  }

  if (name.includes("croissant") || category.includes("pastry")) {
    return "/figma/admin/croissant.png";
  }

  if (name.includes("cupcake") || category.includes("sweet")) {
    return "/figma/admin/cupcake.png";
  }

  if (category.includes("cake")) {
    return "/figma/admin/chocolate-cake.png";
  }

  return "";
}

export default function ManageProducts() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadProducts() {
    const token = localStorage.getItem("admin_token");

    if (!token) {
      router.push("/admin/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/admin/products`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      if (response.status === 401) {
        localStorage.removeItem("admin_token");
        router.push("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load products.");
      }

      const data = await response.json();

      const productList = Array.isArray(data)
        ? data
        : Array.isArray(data.data)
        ? data.data
        : Array.isArray(data.products)
        ? data.products
        : [];

      setProducts(productList);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  async function deleteProduct(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    const token = localStorage.getItem("admin_token");

    try {
      const response = await fetch(
        `${API_URL}/admin/products/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      if (response.status === 401) {
        localStorage.removeItem("admin_token");
        router.push("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to delete product.");
      }

      setProducts((current) =>
        current.filter((product) => product.id !== id)
      );
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Delete failed."
      );
    }
  }

  return (
    <div
      className="w-full text-[#111111]"
      style={{ fontFamily: "Poppins, Inter, Arial, sans-serif" }}
    >
      {/* PAGE TITLE AND ADD BUTTON */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="text-[32px] font-bold leading-tight">
          Manage Products
        </h1>

        <Link
          href="/admin/products/add"
          className="inline-flex items-center justify-center rounded-lg bg-[#8B5E3C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#734D30]"
        >
          + Add Products
        </Link>
      </div>

      {/* PRODUCTS TABLE */}
      <section className="w-full overflow-x-auto">
        <div className="min-w-[700px]">
          {/* TABLE HEADER */}
          <div className="grid grid-cols-[2.2fr_1fr_1fr_1.1fr_0.8fr] items-center rounded-t-lg bg-[#D9D9D9] px-4 py-4 text-center text-sm font-bold">
            <div className="text-left">Product</div>
            <div>Category</div>
            <div>Total</div>
            <div>Status</div>
            <div>Action</div>
          </div>

          {/* LOADING */}
          {loading && (
            <div className="rounded-b-lg border border-[#D1D5DB] px-5 py-12 text-center text-sm text-[#6B6B6B]">
              Loading products...
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="rounded-b-lg border border-[#D1D5DB] px-5 py-12 text-center">
              <p className="text-sm text-red-600">{error}</p>

              <button
                onClick={loadProducts}
                className="mt-4 text-sm font-semibold text-[#8B5E3C] underline"
              >
                Try Again
              </button>
            </div>
          )}

          {/* EMPTY STATE */}
          {!loading && !error && products.length === 0 && (
            <div className="rounded-b-lg border border-[#D1D5DB] px-5 py-12 text-center">
              <h2 className="text-xl font-bold text-[#111111]">
                No Products Yet
              </h2>

              <p className="mt-2 text-sm text-[#6B6B6B]">
                Add your first bakery product to display it here.
              </p>

              <Link
                href="/admin/products/add"
                className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#8B5E3C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#734D30]"
              >
                + Add Products
              </Link>
            </div>
          )}

          {/* PRODUCT ROWS */}
          {!loading &&
            !error &&
            products.map((product) => {
              const productImage = getProductImage(product);

              return (
                <div
                  key={product.id}
                  className="grid min-h-[82px] grid-cols-[2.2fr_1fr_1fr_1.1fr_0.8fr] items-center border-x border-b border-[#D1D5DB] bg-white px-4 py-3 text-center text-sm"
                >
                  {/* PRODUCT */}
                  <div className="flex items-center gap-3 text-left">
                    {productImage ? (
                      <img
                        src={productImage}
                        alt={product.name}
                        className="h-12 w-12 shrink-0 rounded-md object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-[#FFF8F0] text-[10px] text-[#6B6B6B]">
                        No image
                      </div>
                    )}

                    <span className="font-semibold text-[#111111]">
                      {product.name}
                    </span>
                  </div>

                  {/* CATEGORY */}
                  <div className="px-1 text-[#111111]">
                    {product.category}
                  </div>

                  {/* PRICE */}
                  <div className="px-1 font-semibold text-[#111111]">
                    Rs. {Number(product.price).toLocaleString("en-LK")}
                  </div>

                  {/* STATUS */}
                  <div className="px-1">
                    {product.is_available ? (
                      <span className="font-medium text-[#111111]">
                        Available
                      </span>
                    ) : (
                      <span className="font-medium text-red-600">
                        Out of Stock
                      </span>
                    )}
                  </div>

                  {/* ACTIONS */}
                  <div className="flex items-center justify-center gap-3">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      title="Edit product"
                      className="transition hover:opacity-60"
                    >
                      <img
                        src="/figma/admin/edit.svg"
                        alt="Edit"
                        className="h-6 w-6 object-contain"
                      />
                    </Link>

                    <button
                      type="button"
                      onClick={() => deleteProduct(product.id)}
                      title="Delete product"
                      className="transition hover:opacity-60"
                    >
                      <img
                        src="/figma/admin/delete.svg"
                        alt="Delete"
                        className="h-6 w-6 object-contain"
                      />
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      </section>
    </div>
  );
}
