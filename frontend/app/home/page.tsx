
"use client";

import { useEffect, useState } from "react";
import HeroBanner from "@/components/HeroBanner";
import ProductRow, { type Item } from "@/components/ProductRow";

const API_URL = "http://127.0.0.1:8000/api";
const STORAGE_URL = "http://127.0.0.1:8000/storage/";

interface HomeProduct extends Item {
  category: string;
}

interface BackendProduct {
  id: number;
  name: string;
  price: string | number;
  category: string;
  image: string | null;
  is_available: boolean;
}

export default function HomePage() {
  const [products, setProducts] = useState<HomeProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
          throw new Error("Unable to load products.");
        }

        const data: BackendProduct[] = await response.json();

        const availableProducts: HomeProduct[] = data
          .filter((product) => product.is_available)
          .map((product) => {
            let image = "/product/Bakery Logo.jpeg";

            // Use the correct Chocolate Cake image from public folder
            if (product.name.toLowerCase() === "chocolate cake") {
              image = "/chocolate-cake.png";
            } else if (product.image) {
              if (product.image.startsWith("http")) {
                image = product.image;
              } else if (product.image.startsWith("/storage/")) {
                image = `http://127.0.0.1:8000${product.image}`;
              } else {
                image = `${STORAGE_URL}${product.image.replace(/^\/+/, "")}`;
              }
            }

            return {
              id: String(product.id),
              name: product.name,
              price: Number(product.price),
              image,
              category: product.category,
            };
          });

        setProducts(availableProducts);
      } catch (err) {
        console.error("Home page product error:", err);
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  const cakes = products.filter((product) =>
    product.category.toLowerCase().includes("cake")
  );

  const pastries = products.filter((product) =>
    product.category.toLowerCase().includes("pastry")
  );

  const sweets = products.filter((product) =>
    product.category.toLowerCase().includes("sweet")
  );

  return (
    <>
      <HeroBanner />

      <h2 className="my-3 text-center text-lg font-bold">
        Best Items
      </h2>

      {loading && (
        <p className="py-8 text-center text-[#82593B]">
          Loading products...
        </p>
      )}

      {error && (
        <p className="py-8 text-center text-red-600">
          {error}
        </p>
      )}

      {!loading && !error && (
        <>
          <ProductRow
            title="Cake"
            href="/products?category=cake"
            items={cakes}
          />

          <ProductRow
            title="Pastry"
            href="/products?category=pastry"
            items={pastries}
          />

          <ProductRow
            title="Sweets"
            href="/products?category=sweets"
            items={sweets}
          />

          {products.length === 0 && (
            <p className="py-8 text-center text-gray-500">
              No available products at the moment.
            </p>
          )}
        </>
      )}
    </>
  );
}
