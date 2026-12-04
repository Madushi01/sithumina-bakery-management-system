
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "../../context/CartContext";

type Product = {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
};

type ApiProduct = {
  id: number;
  name: string;
  price: string | number;
  category: string;
  image: string | null;
  is_available: boolean;
};

const API_URL = "http://127.0.0.1:8000/api";

// Fallback images for products without uploaded images.
const fallbackImages: Record<string, string> = {
  cake: "/products/download (7).png",
  pastry: "/products/download (12).png",
  sweets: "/products/download (14).png",
};

function getProductImage(image: string | null, category: string) {
  if (image) {
    if (
      image.startsWith("http://") ||
      image.startsWith("https://")
    ) {
      return image;
    }

    if (image.startsWith("/")) {
      return `http://127.0.0.1:8000${image}`;
    }

    return `http://127.0.0.1:8000/storage/${image}`;
  }

  return (
    fallbackImages[category.toLowerCase()] ||
    "/products/download (7).png"
  );
}

export default function ProductsPage() {
  const [search, setSearch] = useState("");
  const [added, setAdded] = useState<number[]>([]);
  const [expanded, setExpanded] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { addToCart } = useCart();

  // Read search text sent from the Home page.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const searchFromHome = params.get("search");

    if (searchFromHome) {
      setSearch(searchFromHome);
    }
  }, []);

  // Load available products from Laravel.
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
          throw new Error("Unable to load products.");
        }

        const data: ApiProduct[] = await response.json();

        const formattedProducts: Product[] = data
          .filter((product) => product.is_available)
          .map((product) => ({
            id: product.id,
            name: product.name,
            price: Number(product.price),
            category: product.category,
            image: getProductImage(
              product.image,
              product.category
            ),
          }));

        setProducts(formattedProducts);
      } catch (err) {
        console.error("Product loading error:", err);

        setError(
          "Unable to load products. Please check that the backend server is running."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Group products by category.
  const categories = Array.from(
    new Set(products.map((product) => product.category))
  ).map((categoryName) => ({
    name: categoryName,
    products: products.filter(
      (product) => product.category === categoryName
    ),
  }));

  // Search products using multiple words and spaces.
  const searchWords = search
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  const filteredCategories = categories
    .map((category) => ({
      ...category,
      products: category.products.filter((product) => {
        const searchableText =
          `${product.name} ${product.category}`.toLowerCase();

        return searchWords.every((word) =>
          searchableText.includes(word)
        );
      }),
    }))
    .filter((category) => category.products.length > 0);

  // Add product to cart.
  const handleAddToCart = (product: Product) => {
    (addToCart as (item: Product) => void)({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
    });

    setAdded((old) =>
      old.includes(product.id)
        ? old
        : [...old, product.id]
    );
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
      <h1
        style={{
          textAlign: "center",
          fontSize: "30px",
          fontWeight: 700,
          margin: "0 0 25px",
          color: "#30231c",
        }}
      >
        Our Products
      </h1>

      {/* Product Search */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          marginBottom: "35px",
        }}
      >
        <input
          type="search"
          placeholder="⌕  Search Products"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search products"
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

      <div style={{ maxWidth: "1250px", margin: "0 auto" }}>
        {loading && (
          <p style={{ textAlign: "center", padding: "30px" }}>
            Loading products...
          </p>
        )}

        {!loading && error && (
          <p
            style={{
              textAlign: "center",
              color: "#b00020",
              padding: "30px",
            }}
          >
            {error}
          </p>
        )}

        {!loading &&
          !error &&
          filteredCategories.map((category) => {
            const isExpanded = expanded.includes(category.name);

            const visibleProducts = isExpanded
              ? category.products
              : category.products.slice(0, 4);

            return (
              <section
                key={category.name}
                style={{ marginBottom: "35px" }}
              >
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

                  {category.products.length > 4 && (
                    <button
                      onClick={() =>
                        setExpanded((old) =>
                          old.includes(category.name)
                            ? old.filter(
                                (x) => x !== category.name
                              )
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
                  )}
                </div>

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
                    {visibleProducts.map((product) => (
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
                          boxShadow:
                            "0 3px 12px rgba(0,0,0,0.08)",
                          padding: "12px",
                          boxSizing: "border-box",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                        }}
                      >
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

        {!loading &&
          !error &&
          filteredCategories.length === 0 && (
            <p
              style={{
                textAlign: "center",
                color: "#777777",
                fontSize: "16px",
                padding: "30px 0",
              }}
            >
              {products.length === 0
                ? "No products are available yet."
                : "No products found."}
            </p>
          )}

        {/* Cake Customization Banner */}
        <section
          style={{
            width: "100%",
            minHeight: "207px",
            marginTop: "45px",
            marginBottom: "10px",
            padding: "20px 35px",
            boxSizing: "border-box",
            backgroundColor: "#eedcc6",
            borderRadius: "8px",
            boxShadow: "0 4px 4px rgba(0,0,0,0.25)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "25px",
            overflow: "hidden",
          }}
        >
          <div style={{ flex: 1 }}>
            <p
              style={{
                margin: "0 0 5px",
                fontSize: "18px",
                fontWeight: 600,
                color: "#82593B",
              }}
            >
              Made just for you
            </p>

            <h2
              style={{
                margin: "0 0 12px",
                fontSize: "28px",
                lineHeight: 1.3,
                fontWeight: 700,
                color: "#30231c",
              }}
            >
              Want a Special cake?
            </h2>

            <p
              style={{
                maxWidth: "500px",
                margin: "0 0 16px",
                fontSize: "14px",
                lineHeight: 1.6,
                color: "#514238",
              }}
            >
              Birthdays, weddings, anniversaries or any special occasion.
              You can request your own cake design, flavour and size.
            </p>

            <Link
              href="/customize"
              style={{
                display: "inline-flex",
                minWidth: "211px",
                minHeight: "48px",
                alignItems: "center",
                justifyContent: "center",
                padding: "0 22px",
                boxSizing: "border-box",
                borderRadius: "7px",
                backgroundColor: "#82593B",
                color: "#ffffff",
                fontSize: "15px",
                fontWeight: 600,
                textDecoration: "none",
                transition: "background-color 0.2s",
              }}
            >
              Customize Cake
            </Link>
          </div>

          <div
            style={{
              width: "172px",
              height: "172px",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <img
              src="/products/download (7).png"
              alt="Custom celebration cake"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                display: "block",
              }}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
