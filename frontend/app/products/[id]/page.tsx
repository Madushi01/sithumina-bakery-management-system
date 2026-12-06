
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCart } from "../../../context/CartContext";

const API_URL = "http://127.0.0.1:8000/api";
const STORAGE_URL = "http://127.0.0.1:8000/storage/";

interface Product {
  id: number;
  name: string;
  description: string | null;
  price: string | number;
  category: string;
  image: string | null;
  is_available: boolean;
}

// Correctly handles Laravel product image paths
function getProductImage(image: string | null): string {
  if (!image) {
    return "/product/Bakery Logo.jpeg";
  }

  // If the image already has a complete URL
  if (
    image.startsWith("http://") ||
    image.startsWith("https://")
  ) {
    return image;
  }

  // If Laravel returns a path beginning with /storage/
  if (image.startsWith("/")) {
    return `http://127.0.0.1:8000${image}`;
  }

  // If Laravel returns a path such as products/cake.jpg
  return `${STORAGE_URL}${image.replace(/^\/+/, "")}`;
}

function ProductDetailsContent() {
  const params = useParams<{ id: string }>();
  const productId = params.id;

  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState(1);
  const [requirements, setRequirements] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function fetchProduct() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
          throw new Error("Unable to load products.");
        }

        const products: Product[] = await response.json();

        const selectedProduct = products.find(
          (item) => String(item.id) === String(productId)
        );

        if (!selectedProduct || !selectedProduct.is_available) {
          setProduct(null);
          setError("This product is not available.");
          return;
        }

        setProduct(selectedProduct);
      } catch (err) {
        console.error("Product loading error:", err);
        setError("Unable to load product details. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  const unitPrice = Number(product?.price ?? 0);
  const totalPrice = unitPrice * size * quantity;

  function handleAddToCart() {
    if (!product) return;

    const cartItem = {
      id: product.id,
      name: `${product.name} (${size}kg)`,
      price: unitPrice * size,
      image: getProductImage(product.image),
    };

    try {
      for (let i = 0; i < quantity; i++) {
        (addToCart as (item: typeof cartItem) => void)(cartItem);
      }

      setMessage("Product added to your cart successfully!");
    } catch (err) {
      console.error("Add to cart error:", err);
      setMessage("Unable to add this product to your cart.");
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#FBF1E6]">
        <p className="text-lg text-[#82593B]">
          Loading product details...
        </p>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-[#FBF1E6] px-5">
        <h2 className="text-2xl font-bold text-[#82593B] mb-3">
          Product Not Found
        </h2>

        <p className="text-gray-600 mb-6">
          {error || "The requested product could not be found."}
        </p>

        <Link
          href="/products"
          className="bg-[#82593B] text-white px-6 py-3 rounded-lg hover:bg-[#734D30]"
        >
          Back to Products
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FBF1E6] py-10 px-5">
      <div className="max-w-6xl mx-auto">

        <Link
          href="/products"
          className="inline-block text-[#82593B] mb-8 hover:underline"
        >
          ← Back to Products
        </Link>

        <div className="bg-white rounded-2xl shadow-md overflow-hidden grid grid-cols-1 md:grid-cols-2">

          {/* Product Image */}
          <div className="bg-[#F9EFE4] flex items-center justify-center p-8">
            <img
              src={getProductImage(product.image)}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "/product/Bakery Logo.jpeg";
              }}
              className="w-full max-h-[450px] object-contain rounded-xl"
            />
          </div>

          {/* Product Information */}
          <div className="p-6 md:p-10">

            <p className="text-sm text-[#82593B] font-semibold mb-2">
              {product.category}
            </p>

            <h1 className="text-3xl font-bold text-[#333333] mb-4">
              {product.name}
            </h1>

            <p className="text-gray-600 leading-7 mb-6">
              {product.description || "Freshly prepared by Sithumina Bakery."}
            </p>

            <p className="text-2xl font-bold text-[#82593B] mb-6">
              Rs. {unitPrice.toLocaleString("en-LK", {
                minimumFractionDigits: 2,
              })}
            </p>

            {/* Size */}
            <div className="mb-5">
              <label className="block font-semibold text-gray-700 mb-2">
                Select Size
              </label>

              <select
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="w-full border border-gray-300 rounded-lg p-3 bg-white"
              >
                <option value={1}>1 kg</option>
                <option value={2}>2 kg</option>
                <option value={3}>3 kg</option>
              </select>
            </div>

            {/* Quantity */}
            <div className="mb-5">
              <label className="block font-semibold text-gray-700 mb-2">
                Quantity
              </label>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((current) => Math.max(1, current - 1))
                  }
                  className="w-10 h-10 rounded-lg bg-[#F9EFE4] text-[#82593B] font-bold"
                >
                  -
                </button>

                <span className="font-semibold text-lg">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((current) => current + 1)
                  }
                  className="w-10 h-10 rounded-lg bg-[#F9EFE4] text-[#82593B] font-bold"
                >
                  +
                </button>
              </div>
            </div>

            {/* Special Requirements */}
            <div className="mb-5">
              <label className="block font-semibold text-gray-700 mb-2">
                Special Requirements
              </label>

              <textarea
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="Enter any special requirements..."
                rows={3}
                className="w-full border border-gray-300 rounded-lg p-3 resize-none"
              />
            </div>

            {/* Required Date */}
            <div className="mb-5">
              <label className="block font-semibold text-gray-700 mb-2">
                Required Date
              </label>

              <input
                type="date"
                value={deliveryDate}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg p-3"
              />
            </div>

            {/* Total */}
            <div className="border-t border-gray-200 pt-5 mb-6">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-700">
                  Total Price
                </span>

                <span className="text-2xl font-bold text-[#82593B]">
                  Rs. {totalPrice.toLocaleString("en-LK", {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </div>
            </div>

            {/* Add to Cart */}
            <button
              type="button"
              onClick={handleAddToCart}
              className="w-full bg-[#82593B] hover:bg-[#734D30] text-white font-semibold py-3 rounded-lg transition"
            >
              Add to Cart
            </button>

            {message && (
              <p className="mt-4 text-center text-green-700 font-medium">
                {message}
              </p>
            )}

            {/* Custom Cake Request */}
            <Link
              href="/customize"
              className="block text-center mt-4 border border-[#82593B] text-[#82593B] hover:bg-[#F9EFE4] font-semibold py-3 rounded-lg transition"
            >
              Submit Custom Cake Request
            </Link>

            <p className="text-xs text-gray-500 mt-4">
              For customized cake designs, please use our custom cake request
              form.
            </p>

          </div>
        </div>
      </div>
    </main>
  );
}

export default function ProductDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-[#FBF1E6]">
          <p className="text-lg text-[#82593B]">
            Loading product page...
          </p>
        </main>
      }
    >
      <ProductDetailsContent />
    </Suspense>
  );
}
