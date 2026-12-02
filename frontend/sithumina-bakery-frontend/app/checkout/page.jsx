"use client";

import { useState, useMemo } from "react";
import { useCart } from "../../context/CartContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import "./checkout.css";

const DELIVERY_FEE = 300;

export default function CheckoutPage() {
  const {
    cartItems,
    clearCart,
    cartTotal,
  } = useCart();

  const router = useRouter();

  const [deliveryMethod, setDeliveryMethod] = useState("home_delivery"); // "home_delivery" | "pickup"
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const deliveryFee = useMemo(() => {
    if (cartItems.length === 0) return 0;
    return deliveryMethod === "home_delivery" ? DELIVERY_FEE : 0;
  }, [cartItems.length, deliveryMethod]);

  const grandTotal = useMemo(() => {
    return cartTotal + deliveryFee;
  }, [cartTotal, deliveryFee]);

  const getItemId = (item) => item.id ?? item._id;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (cartItems.length === 0) {
      setErrorMessage("Your cart is empty. Please add items before placing an order.");
      return;
    }

    if (!fullName.trim()) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    if (!phoneNumber.trim()) {
      setErrorMessage("Please enter your phone number.");
      return;
    }

    if (deliveryMethod === "home_delivery" && !deliveryAddress.trim()) {
      setErrorMessage("Please enter a delivery address for home delivery.");
      return;
    }

    if (!preferredDate) {
      setErrorMessage("Please select a preferred delivery/pickup date.");
      return;
    }

    setIsSubmitting(true);

    const orderPayload = {
      orderNumber: `#SB${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      items: cartItems.map((item) => ({
        id: getItemId(item),
        name: item.name,
        price: Number(item.price),
        quantity: Number(item.quantity),
        subtotal: Number(item.price) * Number(item.quantity),
        image: item.image || "/chocolate-cake.png",
      })),
      deliveryMethod,
      deliveryLabel:
        deliveryMethod === "home_delivery" ? "Home Delivery" : "Bakery Pickup",
      customer: {
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim(),
        deliveryAddress:
          deliveryMethod === "home_delivery"
            ? deliveryAddress.trim()
            : "No. 566, Akuressa Road, Nugaduwa, Galle (Store Pickup)",
        preferredDate,
      },
      subtotal: cartTotal,
      deliveryFee,
      total: grandTotal,
      status: "Pending",
    };

    try {
      // TODO: Replace with Laravel API call when backend endpoint is ready:
      // const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders`, {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(orderPayload),
      // });

      if (typeof window !== "undefined") {
        localStorage.setItem("sithumina_latest_order", JSON.stringify(orderPayload));
      }

      if (typeof clearCart === "function") {
        clearCart();
      }

      router.push(
        `/order-success?order=${encodeURIComponent(orderPayload.orderNumber)}`
      );
    } catch {
      setErrorMessage("Something went wrong while placing your order. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <main className="checkout-page">
      {/* MAIN CONTENT */}
      <section className="checkout-container">
        <div className="checkout-top-bar">
          <Link href="/cart" className="back-to-cart">
            ← Back to Cart
          </Link>
          <h1>Checkout</h1>
        </div>

        {cartItems.length > 0 ? (
          <form className="checkout-layout" onSubmit={handlePlaceOrder}>
            {/* LEFT COLUMN: DELIVERY METHOD + CUSTOMER DETAILS */}
            <div className="checkout-left-column">
              {/* DELIVERY METHOD */}
              <div className="checkout-section-block">
                <h2 className="section-title">Delivery Method</h2>

                <div className="delivery-method-options">
                  <label
                    className={`delivery-option-card ${
                      deliveryMethod === "home_delivery" ? "active" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryMethod"
                      value="home_delivery"
                      checked={deliveryMethod === "home_delivery"}
                      onChange={() => setDeliveryMethod("home_delivery")}
                    />
                    <div>
                      <strong>Delivery</strong>
                      <span>Home delivery</span>
                    </div>
                  </label>

                  <label
                    className={`delivery-option-card ${
                      deliveryMethod === "pickup" ? "active" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryMethod"
                      value="pickup"
                      checked={deliveryMethod === "pickup"}
                      onChange={() => setDeliveryMethod("pickup")}
                    />
                    <div>
                      <strong>Pickup</strong>
                      <span>Bakery pickup</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* CUSTOMER DETAILS */}
              <div className="checkout-section-block">
                <h2 className="section-title">Customer Details</h2>

                <div className="customer-form-fields">
                  <div className="form-group">
                    <label htmlFor="fullName">Full Name</label>
                    <input
                      id="fullName"
                      type="text"
                      placeholder="Enter your name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="phoneNumber">Phone Number</label>
                    <input
                      id="phoneNumber"
                      type="tel"
                      placeholder="+94 XX XXX XXXX"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      required
                    />
                  </div>

                  {deliveryMethod === "home_delivery" && (
                    <div className="form-group">
                      <label htmlFor="deliveryAddress">Delivery Address</label>
                      <input
                        id="deliveryAddress"
                        type="text"
                        placeholder="Enter your delivery address"
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        required
                      />
                    </div>
                  )}

                  <div className="form-group">
                    <label htmlFor="preferredDate">Preferred Delivery Date</label>
                    <input
                      id="preferredDate"
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {errorMessage && (
                  <p className="form-error-message" role="alert">
                    {errorMessage}
                  </p>
                )}

                <div className="place-order-wrapper">
                  <button
                    type="submit"
                    className="place-order-button"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Placing Order..." : "Place Order"}
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: ORDER SUMMARY */}
            <aside className="checkout-summary-card">
              <h2>Order Summary</h2>

              <div className="summary-items-preview">
                {cartItems.map((item) => {
                  const itemId = getItemId(item);
                  const qty = Number(item.quantity) || 1;
                  const price = Number(item.price) || 0;

                  return (
                    <div className="summary-item-row" key={itemId}>
                      <span>
                        {item.name} × {qty}
                      </span>
                      <strong>Rs. {(price * qty).toLocaleString()}</strong>
                    </div>
                  );
                })}
              </div>

              <div className="summary-divider" />

              <div className="summary-row">
                <span>Subtotal</span>
                <strong>Rs. {cartTotal.toLocaleString()}</strong>
              </div>

              <div className="summary-row">
                <span>Delivery Fee</span>
                <strong>Rs. {deliveryFee.toLocaleString()}</strong>
              </div>

              <div className="summary-divider" />

              <div className="summary-total">
                <span>Total</span>
                <strong>Rs. {grandTotal.toLocaleString()}</strong>
              </div>
            </aside>
          </form>
        ) : (
          <div className="empty-checkout">
            <h2>No Items to Checkout</h2>
            <p>Your cart is currently empty. Add bakery items before proceeding to checkout.</p>
            <Link href="/products" className="shop-now-button">
              Explore Products
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
