"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";

type CartItemInput = {
  id: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  size: number;
  requirements?: string;
  deliveryDate?: string;
};

type CartContextValue = {
  addToCart?: (item: CartItemInput) => void;
};

const products = [
  {
    id: "1",
    name: "Chocolate Cake",
    price: 1500, // price per kg
    category: "Cakes",
    rating: 5,
    reviews: 24,
    description:
      "Delicious chocolate cake made with fresh ingredients and finished with creamy chocolate frosting.",
    image: "/products/download (7).png",
  },
  {
    id: "2",
    name: "Vanilla Cake",
    price: 1200,
    category: "Cakes",
    rating: 4,
    reviews: 18,
    description:
      "A soft and delicious vanilla cake with a smooth and creamy topping.",
    image: "/products/download (10).png",
  },
  {
    id: "3",
    name: "Blue Berry Cheese Cake",
    price: 1500,
    category: "Cakes",
    rating: 5,
    reviews: 12,
    description:
      "A delicious blueberry cheesecake with a creamy cheese filling and a sweet blueberry topping.",
    image: "/products/download (17).png",
  },
  {
    id: "4",
    name: "Butter Cake",
    price: 1500,
    category: "Cakes",
    rating: 5,
    reviews: 18,
    description:
      "A soft and moist butter cake made with fresh ingredients and rich buttery flavor.",
    image: "/products/download (18).png",
  },
  {
    id: "5",
    name: "Croissant",
    price: 500,
    category: "Pastry",
    rating: 5,
    reviews: 15,
    description:
      "A freshly baked, buttery and crispy croissant with a soft and flaky texture.",
    image: "/products/download (12).png",
  },
  {
    id: "6",
    name: "Danish Pastry",
    price: 800,
    category: "Pastry",
    rating: 5,
    reviews: 12,
    description:
      "A delicious Danish pastry with a soft, flaky texture and sweet filling.",
    image: "/products/download (13).png",
  },
  {
    id: "7",
    name: "Shortcrust Pastry",
    price: 1500,
    category: "Pastry",
    rating: 4,
    reviews: 10,
    description:
      "A tasty shortcrust pastry with a rich, buttery and crumbly texture.",
    image: "/products/download (19).png",
  },
  {
    id: "8",
    name: "Puff Pastry",
    price: 500,
    category: "Pastry",
    rating: 4,
    reviews: 14,
    description:
      "A crispy and light puff pastry made with delicious buttery layers.",
    image: "/products/download (20).png",
  },
  {
    id: "9",
    name: "CupCake",
    price: 450,
    category: "Sweets",
    rating: 5,
    reviews: 20,
    description:
      "A freshly baked cupcake with a sweet and creamy topping.",
    image: "/products/download (14).png",
  },
  {
    id: "10",
    name: "Chocolate Sweets",
    price: 650,
    category: "Sweets",
    rating: 5,
    reviews: 16,
    description:
      "Delicious chocolate sweets made with rich chocolate and fresh ingredients.",
    image: "/products/download (15).png",
  },
  {
    id: "11",
    name: "Donuts",
    price: 400,
    category: "Sweets",
    rating: 5,
    reviews: 22,
    description:
      "Soft and fluffy freshly baked donuts with a delicious sweet topping.",
    image: "/products/download (21).png",
  },
  {
    id: "12",
    name: "Chocolate Pancake",
    price: 1100,
    category: "Sweets",
    rating: 5,
    reviews: 11,
    description:
      "Soft and fluffy pancakes topped with delicious chocolate sauce.",
    image: "/products/download (22).png",
  },
];

const sizes = [1, 2, 3]; // kg options

export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart } = (useCart() || {}) as CartContextValue;
  const id = String(params.id);

  const product = products.find((item) => item.id === id);

  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState(1);
  const [requirements, setRequirements] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [message, setMessage] = useState("");

  if (!product) {
    return (
      <main style={styles.notFound}>
        <h2>Product Not Found</h2>
        <Link href="/products" style={styles.backLink}>
          Back to Products
        </Link>
      </main>
    );
  }

  const unitPriceBySize = product.price * size;
  const total = unitPriceBySize * quantity;

  const handleAddToCart = () => {
    addToCart?.({
      id: `${product.id}-${size}kg`,
      productId: product.id,
      name: `${product.name} (${size}kg)`,
      price: unitPriceBySize,
      image: product.image,
      quantity,
      size,
      requirements: requirements.trim() || undefined,
      deliveryDate: deliveryDate || undefined,
    });

    setMessage("Added to cart! Redirecting...");
    router.push("/cart");
  };

  const handleCustomRequest = () => {
    if (!deliveryDate) {
      setMessage("Please select a delivery date.");
      return;
    }
    setMessage("Custom request submitted successfully!");
  };

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <Link href="/products" style={styles.backLink}>
          ← Back to Products
        </Link>

        <div style={styles.details}>
          {/* Image */}
          <div style={styles.imageBox}>
            <img
              src={product.image}
              alt={product.name}
              style={styles.image}
            />
          </div>

          {/* Info */}
          <div style={styles.info}>
            <h1 style={styles.name}>{product.name}</h1>

            <div style={styles.ratingRow}>
              <span style={styles.stars}>
                {"★".repeat(product.rating)}
                {"☆".repeat(5 - product.rating)}
              </span>
              <span style={styles.reviews}>({product.reviews} Reviews)</span>
            </div>

            <h2 style={styles.price}>
              Rs. {unitPriceBySize.toLocaleString("en-LK")}
            </h2>

            <p style={styles.description}>{product.description}</p>

            {/* Quantity */}
            <p style={styles.label}>Quantity</p>
            <div style={styles.quantityBox}>
              <button
                type="button"
                style={styles.quantityButton}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                -
              </button>

              <span style={styles.quantityNumber}>{quantity}</span>

              <button
                type="button"
                style={styles.quantityButton}
                onClick={() => setQuantity((q) => q + 1)}
              >
                +
              </button>
            </div>

            {/* Size options */}
            <div style={styles.sizeList}>
              {sizes.map((s) => (
                <label key={s} style={styles.sizeOption}>
                  <input
                    type="radio"
                    name="size"
                    checked={size === s}
                    onChange={() => setSize(s)}
                    style={styles.radio}
                  />
                  {s}kg
                </label>
              ))}
            </div>

            {/* Special requirements */}
            <textarea
              placeholder="Enter any special requirements..."
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              style={styles.textarea}
            />

            {/* Delivery date */}
            <p style={styles.label}>Delivery Date</p>
            <input
              type="date"
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
              style={styles.dateInput}
            />

            <p style={styles.total}>
              Total: Rs. {total.toLocaleString("en-LK")}
            </p>

            {/* Buttons */}
            <div style={styles.buttonRow}>
              <button
                type="button"
                style={styles.cartButton}
                onClick={handleAddToCart}
              >
                Add to Cart
              </button>

              <button
                type="button"
                style={styles.customButton}
                onClick={handleCustomRequest}
              >
                Submit Custom Request
              </button>
            </div>

            {message && <p style={styles.message}>{message}</p>}
          </div>
        </div>
      </div>
    </main>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  page: {
    backgroundColor: "#ffffff",
    minHeight: "100vh",
    padding: "35px 20px",
    color: "#3d2920",
  },
  container: {
    maxWidth: "1100px",
    margin: "0 auto",
  },
  backLink: {
    display: "inline-block",
    color: "#79513b",
    textDecoration: "none",
    fontSize: "13px",
    marginBottom: "25px",
  },
  details: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "55px",
    alignItems: "start",
  },
  imageBox: {
    backgroundColor: "#f3f3f3",
    borderRadius: "6px",
    padding: "15px",
    height: "285px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 3px 6px rgba(0,0,0,0.25)",
  },
  image: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
  },
  info: {
    padding: "10px 0",
    maxWidth: "520px",
  },
  name: {
    fontSize: "24px",
    margin: "0 0 12px",
    color: "#3d2920",
  },
  ratingRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "18px",
  },
  stars: {
    color: "#79513b",
    fontSize: "13px",
    letterSpacing: "1px",
  },
  reviews: {
    fontSize: "13px",
    fontWeight: "700",
  },
  price: {
    fontSize: "19px",
    color: "#8b5e43",
    margin: "0 0 15px",
  },
  description: {
    fontSize: "14px",
    lineHeight: "1.6",
    color: "#222222",
    marginBottom: "22px",
  },
  label: {
    fontSize: "14px",
    margin: "0 0 10px",
  },
  quantityBox: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginBottom: "12px",
  },
  quantityButton: {
    width: "30px",
    height: "28px",
    border: "none",
    backgroundColor: "#f1f1f1",
    color: "#333333",
    fontSize: "14px",
    cursor: "pointer",
    borderRadius: "2px",
  },
  quantityNumber: {
    width: "30px",
    height: "28px",
    lineHeight: "28px",
    textAlign: "center",
    fontSize: "13px",
    backgroundColor: "#f1f1f1",
    borderRadius: "2px",
  },
  sizeList: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    marginBottom: "18px",
  },
  sizeOption: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    fontSize: "13px",
    cursor: "pointer",
  },
  radio: {
    accentColor: "#79513b",
    cursor: "pointer",
  },
  textarea: {
    width: "100%",
    height: "62px",
    border: "1px solid #e3e3e3",
    borderRadius: "5px",
    padding: "10px",
    fontSize: "13px",
    fontFamily: "inherit",
    resize: "none",
    boxSizing: "border-box",
    marginBottom: "18px",
  },
  dateInput: {
    border: "1px solid #e3e3e3",
    borderRadius: "3px",
    padding: "8px 10px",
    fontSize: "13px",
    fontFamily: "inherit",
    marginBottom: "20px",
    cursor: "pointer",
  },
  total: {
    fontSize: "16px",
    fontWeight: "600",
    marginBottom: "20px",
  },
  buttonRow: {
    display: "flex",
    gap: "15px",
    flexWrap: "wrap",
  },
  cartButton: {
    backgroundColor: "#8b5e43",
    color: "#ffffff",
    border: "none",
    padding: "11px 30px",
    borderRadius: "5px",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
  },
  customButton: {
    backgroundColor: "#2b1d18",
    color: "#ffffff",
    border: "none",
    padding: "11px 20px",
    borderRadius: "5px",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
  },
  message: {
    color: "green",
    fontSize: "14px",
    marginTop: "14px",
  },
  notFound: {
    padding: "60px",
    textAlign: "center",
  },
};
