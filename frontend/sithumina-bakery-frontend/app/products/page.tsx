"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "../../context/CartContext";

type Product = {
  id: number;
  name: string;
  price: number;
  image: string;
};

type CartContextValue = {
  addToCart?: (item: {
    id: number;
    name: string;
    price: number;
    image: string;
  }) => void;
  cartCount?: number;
};

const categories: { name: string; products: Product[] }[] = [
  {
    name: "Cake",
    products: [
      {
        id: 1,
        name: "Chocolate Cake",
        price: 1500,
        image: "/products/download (7).png",
      },
      {
        id: 2,
        name: "Vanilla Cake",
        price: 1200,
        image: "/products/download (10).png",
      },
      {
        id: 3,
        name: "Blue Berry Cheese Cake",
        price: 1500,
        image: "/products/download (17).png",
      },
      {
        id: 4,
        name: "Butter Cake",
        price: 1500,
        image: "/products/download (18).png",
      },
    ],
  },
  {
    name: "Pastry",
    products: [
      {
        id: 5,
        name: "Croissant",
        price: 500,
        image: "/products/download (12).png",
      },
      {
        id: 6,
        name: "Danish pastry",
        price: 800,
        image: "/products/download (13).png",
      },
      {
        id: 7,
        name: "Shortcrust Pastry",
        price: 1500,
        image: "/products/download (19).png",
      },
      {
        id: 8,
        name: "Puff Pastry",
        price: 500,
        image: "/products/download (20).png",
      },
    ],
  },
  {
    name: "Sweets",
    products: [
      {
        id: 9,
        name: "CupCake",
        price: 450,
        image: "/products/download (14).png",
      },
      {
        id: 10,
        name: "Chocolate Sweets",
        price: 650,
        image: "/products/download (15).png",
      },
      {
        id: 11,
        name: "Donuts",
        price: 400,
        image: "/products/download (21).png",
      },
      {
        id: 12,
        name: "Chocolate Pancake",
        price: 1100,
        image: "/products/download (22).png",
      },
    ],
  },
];

export default function ProductsPage() {
  const { addToCart, cartCount } = (useCart() || {}) as CartContextValue;
  const [search, setSearch] = useState("");
  const [added, setAdded] = useState<number[]>([]);
  const [expanded, setExpanded] = useState<string[]>([]);

  const filteredCategories = categories
    .map((category) => ({
      ...category,
      products: category.products.filter((product) =>
        product.name.toLowerCase().includes(search.toLowerCase())
      ),
    }))
    .filter((category) => category.products.length > 0);

  const handleAddToCart = (product: Product) => {
    if (typeof addToCart === "function") {
      addToCart({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
      });
    }

    setAdded((old) => (old.includes(product.id) ? old : [...old, product.id]));
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        width: "100%",
        backgroundColor: "#ffffff",
        color: "#211b18",
        fontFamily: "Arial, sans-serif",
        padding: "35px 5% 55px",
        boxSizing: "border-box",
      }}
    >
      {/* Page Heading + Cart Link */}
      <div
        style={{
          position: "relative",
          maxWidth: "1250px",
          margin: "0 auto 25px",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <h1
          style={{
            textAlign: "center",
            fontSize: "30px",
            fontWeight: 700,
            margin: 0,
            color: "#30231c",
          }}
        >
          Our Products
        </h1>

        <Link
          href="/cart"
          style={{
            position: "absolute",
            right: 0,
            backgroundColor: "#30231c",
            color: "#ffffff",
            textDecoration: "none",
            padding: "10px 18px",
            borderRadius: "22px",
            fontSize: "14px",
            fontWeight: 600,
          }}
        >
          Cart ({cartCount || 0})
        </Link>
      </div>

      {/* Search Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          marginBottom: "35px",
        }}
      >
        <input
          type="text"
          placeholder="⌕  Search Products"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: "380px",
            maxWidth: "100%",
            height: "45px",
            border: "1px solid #e8ded5",
            outline: "none",
            borderRadius: "25px",
            backgroundColor: "#faf7f4",
            padding: "0 20px",
            fontSize: "14px",
            color: "#333333",
            boxSizing: "border-box",
          }}
        />
      </div>

      {/* Product Categories */}
      <div style={{ maxWidth: "1250px", margin: "0 auto" }}>
        {filteredCategories.map((category) => {
          const isExpanded = expanded.includes(category.name);

          const products = isExpanded
            ? category.products
            : category.products.slice(0, 4);

          return (
            <section
              key={category.name}
              style={{ marginBottom: "35px" }}
            >
              {/* Category Heading */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "18px",
                  padding: "0 3px",
                }}
              >
                <h2
                  style={{
                    fontSize: "21px",
                    fontWeight: 700,
                    margin: 0,
                    color: "#30231c",
                  }}
                >
                  {category.name}
                </h2>

                <button
                  onClick={() =>
                    setExpanded((old) =>
                      old.includes(category.name)
                        ? old.filter((x) => x !== category.name)
                        : [...old, category.name]
                    )
                  }
                  style={{
                    border: "none",
                    background: "transparent",
                    fontSize: "14px",
                    fontWeight: 600,
                    cursor: "pointer",
                    color: "#96704f",
                    padding: "6px 10px",
                  }}
                >
                  {isExpanded ? "Show less" : "View all"}
                </button>
              </div>

              {/* Product Cards and Arrows */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <button
                  aria-label="Previous products"
                  style={{
                    border: "none",
                    background: "transparent",
                    fontSize: "32px",
                    cursor: "pointer",
                    color: "#96704f",
                    padding: "0 5px",
                  }}
                >
                  ‹
                </button>

                <div
                  style={{
                    flex: 1,
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fit, minmax(170px, 1fr))",
                    justifyItems: "center",
                    gap: "22px",
                  }}
                >
                  {products.map((product) => (
                    <div
                      key={product.id}
                      style={{
                        width: "100%",
                        maxWidth: "230px",
                        minWidth: 0,
                        minHeight: "270px",
                        border: "1px solid #eee5de",
                        borderRadius: "15px",
                        backgroundColor: "#ffffff",
                        boxShadow: "0 3px 12px rgba(0,0,0,0.08)",
                        padding: "12px",
                        boxSizing: "border-box",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                      }}
                    >
                      {/* Clickable Product Details Link */}
                      <Link
                        href={`/products/${product.id}`}
                        style={{
                          width: "100%",
                          textDecoration: "none",
                          color: "inherit",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                        }}
                      >
                        {/* Product Image */}
                        <div
                          style={{
                            width: "100%",
                            height: "150px",
                            borderRadius: "10px",
                            overflow: "hidden",
                            backgroundColor: "#fffaf5",
                            marginBottom: "13px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            padding: "8px",
                            boxSizing: "border-box",
                          }}
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "contain",
                              display: "block",
                            }}
                          />
                        </div>

                        {/* Product Name */}
                        <div
                          style={{
                            fontSize: "15px",
                            fontWeight: 700,
                            textAlign: "center",
                            minHeight: "22px",
                            lineHeight: "21px",
                            width: "100%",
                            color: "#30231c",
                          }}
                        >
                          {product.name}
                        </div>

                        {/* Price */}
                        <p
                          style={{
                            fontSize: "15px",
                            margin: "9px 0 12px",
                            fontWeight: 600,
                            color: "#96704f",
                          }}
                        >
                          Rs. {product.price.toLocaleString("en-LK")}
                        </p>
                      </Link>

                      {/* Add to Cart */}
                      <button
                        onClick={() => handleAddToCart(product)}
                        style={{
                          width: "85%",
                          border: "none",
                          borderRadius: "22px",
                          padding: "9px 10px",
                          backgroundColor: "#96704f",
                          color: "#ffffff",
                          fontSize: "13px",
                          fontWeight: 600,
                          cursor: "pointer",
                          marginTop: "auto",
                        }}
                      >
                        {added.includes(product.id)
                          ? "Added ✓"
                          : "Add to Cart"}
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  aria-label="Next products"
                  style={{
                    border: "none",
                    background: "transparent",
                    fontSize: "32px",
                    cursor: "pointer",
                    color: "#96704f",
                    padding: "0 5px",
                  }}
                >
                  ›
                </button>
              </div>
            </section>
          );
        })}

        {/* No Products Found */}
        {filteredCategories.length === 0 && (
          <p
            style={{
              textAlign: "center",
              color: "#777777",
              fontSize: "16px",
              padding: "30px 0",
            }}
          >
            No products found.
          </p>
        )}
      </div>
    </main>
  );
}
