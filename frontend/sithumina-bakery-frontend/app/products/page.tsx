
"use client";

import { useState } from "react";
import type { CSSProperties, FormEvent } from "react";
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
      { id: 1, name: "Chocolate Cake", price: 1500, image: "/products/download (7).png" },
      { id: 2, name: "Vanilla Cake", price: 1200, image: "/products/download (10).png" },
      { id: 3, name: "Blue Berry Cheese Cake", price: 1500, image: "/products/download (17).png" },
      { id: 4, name: "Butter Cake", price: 1500, image: "/products/download (18).png" },
    ],
  },
  {
    name: "Pastry",
    products: [
      { id: 5, name: "Croissant", price: 500, image: "/products/download (12).png" },
      { id: 6, name: "Danish pastry", price: 800, image: "/products/download (13).png" },
      { id: 7, name: "Shortcrust Pastry", price: 1500, image: "/products/download (19).png" },
      { id: 8, name: "Puff Pastry", price: 500, image: "/products/download (20).png" },
    ],
  },
  {
    name: "Sweets",
    products: [
      { id: 9, name: "CupCake", price: 450, image: "/products/download (14).png" },
      { id: 10, name: "Chocolate Sweets", price: 650, image: "/products/download (15).png" },
      { id: 11, name: "Donuts", price: 400, image: "/products/download (21).png" },
      { id: 12, name: "Chocolate Pancake", price: 1100, image: "/products/download (22).png" },
    ],
  },
];

export default function ProductsPage() {
  const { addToCart, cartCount } = (useCart() || {}) as CartContextValue;

  const [search, setSearch] = useState("");
  const [added, setAdded] = useState<number[]>([]);
  const [expanded, setExpanded] = useState<string[]>([]);

  // Customize Cake States
  const [showCustomize, setShowCustomize] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [cakeType, setCakeType] = useState("");
  const [cakeSize, setCakeSize] = useState("");
  const [flavour, setFlavour] = useState("");
  const [requiredDate, setRequiredDate] = useState("");
  const [description, setDescription] = useState("");
  const [designImage, setDesignImage] = useState<File | null>(null);
  const [submitted, setSubmitted] = useState(false);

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

    setAdded((old) =>
      old.includes(product.id) ? old : [...old, product.id]
    );
  };

  // Customize Cake Form Submit
  const handleCustomizeSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    console.log("Customize Cake Request:", {
      customerName,
      phone,
      cakeType,
      cakeSize,
      flavour,
      requiredDate,
      description,
      designImage,
    });

    setSubmitted(true);
  };

  return (
    <main
      className="products-page"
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
        className="products-heading"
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
        className="products-search"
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
      <div
        className="products-categories"
        style={{
          maxWidth: "1250px",
          margin: "0 auto",
        }}
      >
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
                className="product-list-row"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <button
                  aria-label="Previous products"
                  className="product-arrow"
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
                  className="product-grid"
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
                      className="product-card"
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
                          className="product-image"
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
                  className="product-arrow"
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

      {/* CUSTOMIZE CAKE BANNER */}
      <section
        className="customize-banner"
        style={{
          maxWidth: "1250px",
          margin: "65px auto 30px",
          padding: "30px 5%",
          backgroundColor: "#fbf4ef",
          borderRadius: "20px",
          boxSizing: "border-box",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          alignItems: "center",
          gap: "25px",
        }}
      >
        {/* LEFT SIDE - TEXT AND BUTTON */}
        <div style={{ textAlign: "left", padding: "10px" }}>
          <p
            style={{
              color: "#96704f",
              fontSize: "13px",
              fontWeight: 700,
              letterSpacing: "2px",
              marginBottom: "12px",
            }}
          >
            MADE JUST FOR YOU
          </p>

          <h2
            style={{
              color: "#30231c",
              fontSize: "28px",
              margin: "0 0 14px",
              lineHeight: 1.3,
            }}
          >
            Want a Special Cake?
          </h2>

          <p
            style={{
              color: "#78675d",
              fontSize: "14px",
              lineHeight: 1.8,
              marginBottom: "22px",
              maxWidth: "480px",
            }}
          >
            Create your own cake design for your special
            occasion. Choose your favourite flavour, size
            and decorations. Let us make your dream cake!
          </p>

          <button
            type="button"
            onClick={() => {
              setShowCustomize(!showCustomize);
              setSubmitted(false);
            }}
            style={{
              backgroundColor: "#96704f",
              color: "#ffffff",
              border: "none",
              borderRadius: "25px",
              padding: "14px 32px",
              fontSize: "15px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {showCustomize
              ? "Close Customize Form ✕"
              : "Customize Cake"}
          </button>
        </div>

        {/* RIGHT SIDE - CAKE IMAGE */}
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <img
            src="/products/download (7).png"
            alt="Special customized cake"
            style={{
              width: "100%",
              maxWidth: "420px",
              height: "270px",
              objectFit: "contain",
              display: "block",
              borderRadius: "15px",
            }}
          />
        </div>
      </section>

      {/* CUSTOMIZE CAKE FORM */}
      {showCustomize && (
        <section
          id="customize-cake"
          className="customize-form"
          style={{
            maxWidth: "1250px",
            margin: "30px auto 20px",
            padding: "45px 5%",
            backgroundColor: "#fbf4ef",
            borderRadius: "20px",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              textAlign: "center",
              marginBottom: "35px",
            }}
          >
            <p
              style={{
                color: "#96704f",
                fontSize: "14px",
                fontWeight: 600,
                letterSpacing: "2px",
                marginBottom: "10px",
              }}
            >
              MADE JUST FOR YOU
            </p>

            <h2
              style={{
                fontSize: "30px",
                color: "#30231c",
                margin: "0 0 12px",
                fontWeight: 700,
              }}
            >
              Customize Your Cake
            </h2>

            <p
              style={{
                color: "#78675d",
                fontSize: "15px",
                lineHeight: 1.7,
                maxWidth: "650px",
                margin: "0 auto",
              }}
            >
              Create a special cake for your special occasion.
              Tell us your ideas and let us make your dream cake!
            </p>
          </div>

          <div
            className="customize-form-grid"
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "35px",
              alignItems: "start",
            }}
          >
            {/* LEFT SIDE - IMAGE */}
            <div>
              <div
                style={{
                  width: "100%",
                  minHeight: "300px",
                  borderRadius: "15px",
                  overflow: "hidden",
                  backgroundColor: "#f2e4d9",
                }}
              >
                <img
                  src="/products/download (23).png"
                  alt="Customized cake example"
                  style={{
                    width: "100%",
                    height: "320px",
                    objectFit: "contain",
                    display: "block",
                    padding: "15px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <h3
                style={{
                  color: "#49372d",
                  fontSize: "20px",
                  margin: "20px 0 10px",
                }}
              >
                Your Idea, Our Creation!
              </h3>

              <p
                style={{
                  color: "#78675d",
                  fontSize: "14px",
                  lineHeight: 1.8,
                  margin: 0,
                }}
              >
                Birthdays, weddings, anniversaries or any
                special occasion. You can request your own
                cake design, flavour and size.
              </p>
            </div>

            {/* RIGHT SIDE - FORM */}
            <div
              style={{
                backgroundColor: "#ffffff",
                padding: "25px",
                borderRadius: "15px",
                boxShadow: "0 3px 15px rgba(0,0,0,0.06)",
                boxSizing: "border-box",
              }}
            >
              <h3
                style={{
                  color: "#30231c",
                  fontSize: "21px",
                  margin: "0 0 22px",
                }}
              >
                Cake Request Form
              </h3>

              <form onSubmit={handleCustomizeSubmit}>
                <div style={{ marginBottom: "17px" }}>
                  <label style={labelStyle}>
                    Customer Name *
                  </label>

                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                    style={inputStyle}
                  />
                </div>

                <div style={{ marginBottom: "17px" }}>
                  <label style={labelStyle}>
                    Phone Number *
                  </label>

                  <input
                    type="tel"
                    placeholder="Enter your phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    style={inputStyle}
                  />
                </div>

                <div style={{ marginBottom: "17px" }}>
                  <label style={labelStyle}>
                    Cake Type *
                  </label>

                  <select
                    value={cakeType}
                    onChange={(e) => setCakeType(e.target.value)}
                    required
                    style={inputStyle}
                  >
                    <option value="">Select Cake Type</option>
                    <option value="Birthday Cake">Birthday Cake</option>
                    <option value="Wedding Cake">Wedding Cake</option>
                    <option value="Anniversary Cake">Anniversary Cake</option>
                    <option value="Chocolate Cake">Chocolate Cake</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div style={{ marginBottom: "17px" }}>
                  <label style={labelStyle}>
                    Cake Size *
                  </label>

                  <select
                    value={cakeSize}
                    onChange={(e) => setCakeSize(e.target.value)}
                    required
                    style={inputStyle}
                  >
                    <option value="">Select Cake Size</option>
                    <option value="1 kg">1 kg</option>
                    <option value="1.5 kg">1.5 kg</option>
                    <option value="2 kg">2 kg</option>
                    <option value="2.5 kg">2.5 kg</option>
                    <option value="3 kg">3 kg</option>
                    <option value="Custom Size">Custom Size</option>
                  </select>
                </div>

                <div style={{ marginBottom: "17px" }}>
                  <label style={labelStyle}>
                    Cake Flavour *
                  </label>

                  <select
                    value={flavour}
                    onChange={(e) => setFlavour(e.target.value)}
                    required
                    style={inputStyle}
                  >
                    <option value="">Select Flavour</option>
                    <option value="Chocolate">Chocolate</option>
                    <option value="Vanilla">Vanilla</option>
                    <option value="Ribbon">Ribbon</option>
                    <option value="Butter">Butter</option>
                    <option value="Red Velvet">Red Velvet</option>
                    <option value="Strawberry">Strawberry</option>
                  </select>
                </div>

                <div style={{ marginBottom: "17px" }}>
                  <label style={labelStyle}>
                    Required Date *
                  </label>

                  <input
                    type="date"
                    value={requiredDate}
                    onChange={(e) => setRequiredDate(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                    required
                    style={inputStyle}
                  />
                </div>

                <div style={{ marginBottom: "17px" }}>
                  <label style={labelStyle}>
                    Describe Your Cake Design *
                  </label>

                  <textarea
                    placeholder="Describe your cake design, colours, decorations and any special requirements..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    rows={4}
                    style={{
                      ...inputStyle,
                      resize: "vertical",
                      fontFamily: "Arial, sans-serif",
                    }}
                  />
                </div>

                <div style={{ marginBottom: "22px" }}>
                  <label style={labelStyle}>
                    Upload Design Image (Optional)
                  </label>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setDesignImage(e.target.files?.[0] || null)
                    }
                    style={{
                      ...inputStyle,
                      padding: "10px",
                    }}
                  />

                  {designImage && (
                    <p
                      style={{
                        color: "#96704f",
                        fontSize: "12px",
                        marginTop: "7px",
                      }}
                    >
                      Selected file: {designImage.name}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  style={{
                    width: "100%",
                    padding: "14px",
                    border: "none",
                    borderRadius: "25px",
                    backgroundColor: "#96704f",
                    color: "#ffffff",
                    fontSize: "15px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Submit Cake Request
                </button>

                {submitted && (
                  <div
                    style={{
                      marginTop: "18px",
                      padding: "13px",
                      backgroundColor: "#edf7ed",
                      color: "#27632a",
                      borderRadius: "8px",
                      fontSize: "14px",
                      textAlign: "center",
                      lineHeight: 1.6,
                    }}
                  >
                    Your cake request has been submitted in
                    this prototype! Our team will contact you
                    to confirm the design and price.
                  </div>
                )}
              </form>

              <p
                style={{
                  fontSize: "12px",
                  color: "#8b7b70",
                  textAlign: "center",
                  lineHeight: 1.6,
                  marginTop: "17px",
                }}
              >
                Our bakery team will contact you to confirm
                your cake design, availability and final price.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* RESPONSIVE CSS - SAME FILE */}
      <style jsx global>{`
        .products-page {
          overflow-x: hidden;
        }

        .product-grid {
          min-width: 0;
        }

        .product-card {
          min-width: 0;
        }

        .customize-banner,
        .customize-form {
          width: 100%;
        }

        .customize-form-grid {
          width: 100%;
        }

        @media (max-width: 768px) {
          .products-page {
            padding: 25px 4% 40px !important;
          }

          .products-heading {
            justify-content: space-between !important;
            gap: 12px;
          }

          .products-heading h1 {
            font-size: 25px !important;
          }

          .products-heading a {
            position: static !important;
            padding: 9px 15px !important;
          }

          .product-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 15px !important;
          }

          .product-card {
            max-width: none !important;
          }

          .customize-banner {
            padding: 25px 4% !important;
            gap: 15px !important;
          }

          .customize-banner h2 {
            font-size: 24px !important;
          }

          .customize-form {
            padding: 30px 4% !important;
          }
        }

        @media (max-width: 480px) {
          .products-page {
            padding: 20px 12px 35px !important;
          }

          .products-heading {
            gap: 10px !important;
            margin-bottom: 22px !important;
          }

          .products-heading h1 {
            font-size: 22px !important;
          }

          .products-heading a {
            font-size: 12px !important;
            padding: 8px 12px !important;
          }

          .products-search {
            width: 100%;
            margin-bottom: 25px !important;
          }

          .products-search input {
            width: 100% !important;
          }

          .products-categories h2 {
            font-size: 19px !important;
          }

          .product-list-row {
            gap: 5px !important;
          }

          .product-arrow {
            display: none !important;
          }

          .product-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
            gap: 10px !important;
          }

          .product-card {
            min-height: 245px !important;
            padding: 8px !important;
            border-radius: 12px !important;
          }

          .product-image {
            height: 120px !important;
          }

          .product-card button {
            width: 100% !important;
            font-size: 11px !important;
            padding: 8px 5px !important;
          }

          .customize-banner {
            grid-template-columns: 1fr !important;
            padding: 22px 16px !important;
            margin-top: 40px !important;
          }

          .customize-banner h2 {
            font-size: 23px !important;
          }

          .customize-banner img {
            max-width: 100% !important;
            height: 220px !important;
          }

          .customize-form {
            padding: 25px 14px !important;
          }

          .customize-form h2 {
            font-size: 24px !important;
          }

          .customize-form-grid {
            grid-template-columns: minmax(0, 1fr) !important;
            gap: 22px !important;
          }

          .customize-form-grid > div {
            min-width: 0;
            width: 100%;
          }

          .customize-form input,
          .customize-form select,
          .customize-form textarea {
            width: 100% !important;
            max-width: 100% !important;
            font-size: 14px !important;
          }

          .customize-form button[type="submit"] {
            font-size: 14px !important;
          }
        }
      `}</style>
    </main>
  );
}

// Shared form styles
const inputStyle: CSSProperties = {
  width: "100%",
  padding: "12px 14px",
  border: "1px solid #e5d5c9",
  borderRadius: "8px",
  backgroundColor: "#ffffff",
  color: "#30231c",
  fontSize: "14px",
  outline: "none",
  boxSizing: "border-box",
};

const labelStyle: CSSProperties = {
  display: "block",
  marginBottom: "7px",
  color: "#49372d",
  fontSize: "14px",
  fontWeight: 600,
};
