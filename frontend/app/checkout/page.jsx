
"use client";

import { useState, useMemo, useEffect } from "react";
import { useCart } from "../../context/CartContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import "./checkout.css";

const DELIVERY_FEE = 300;

// Normalize the API URL so it works whether .env.local
// contains http://127.0.0.1:8000 or http://127.0.0.1:8000/api.
const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
)
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

export default function CheckoutPage() {
  const { cartItems, clearCart, cartTotal } = useCart();

  const router = useRouter();

  const [deliveryMethod, setDeliveryMethod] = useState("home_delivery");
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load logged-in customer's saved details.
  useEffect(() => {
    try {
      const savedCustomer = localStorage.getItem("customer_user");

      if (savedCustomer) {
        const customer = JSON.parse(savedCustomer);

        setFullName(customer.name || "");
        setPhoneNumber(customer.phone || "");
      }
    } catch (error) {
      console.error("Unable to load customer details:", error);
    }
  }, []);

  const deliveryFee = useMemo(() => {
    if (cartItems.length === 0) return 0;

    return deliveryMethod === "home_delivery" ? DELIVERY_FEE : 0;
  }, [cartItems.length, deliveryMethod]);

  const grandTotal = useMemo(() => {
    return cartTotal + deliveryFee;
  }, [cartTotal, deliveryFee]);

  const getItemId = (item) => item.id ?? item._id;

  // Allow digits and an optional leading + only.
  const handlePhoneChange = (e) => {
    const value = e.target.value;

    let cleanedValue = value.replace(/[^\d+]/g, "");

    // Keep + only at the beginning.
    if (cleanedValue.includes("+")) {
      cleanedValue = "+" + cleanedValue.replace(/\+/g, "");
    }

    // Limit the phone number length.
    if (cleanedValue.startsWith("+")) {
      cleanedValue = cleanedValue.slice(0, 13);
    } else {
      cleanedValue = cleanedValue.slice(0, 12);
    }

    setPhoneNumber(cleanedValue);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (cartItems.length === 0) {
      setErrorMessage(
        "Your cart is empty. Please add items before placing an order."
      );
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

    // Validate Sri Lankan phone number.
    const phoneDigits = phoneNumber.replace(/\D/g, "");

    if (!/^(?:0\d{9}|94\d{9})$/.test(phoneDigits)) {
      setErrorMessage(
        "Please enter a valid Sri Lankan phone number (e.g. 0771234567 or +94771234567)."
      );
      return;
    }

    if (
      deliveryMethod === "home_delivery" &&
      !deliveryAddress.trim()
    ) {
      setErrorMessage(
        "Please enter a delivery address for home delivery."
      );
      return;
    }

    if (!preferredDate) {
      setErrorMessage(
        "Please select a preferred delivery/pickup date."
      );
      return;
    }

    setIsSubmitting(true);

    const orderPayload = {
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
        deliveryMethod === "home_delivery"
          ? "Home Delivery"
          : "Bakery Pickup",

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
      const customerToken = localStorage.getItem("customer_token");

      const headers = {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(customerToken
          ? { Authorization: `Bearer ${customerToken}` }
          : {}),
      };

      const response = await fetch(`${API_BASE_URL}/api/orders`, {
        method: "POST",
        headers,
        body: JSON.stringify(orderPayload),
      });

      const responseData = await response.json();

      if (!response.ok) {
        const validationErrors = responseData.errors
          ? Object.values(responseData.errors).flat().join(" ")
          : "";

        throw new Error(
          validationErrors ||
            responseData.message ||
            "Unable to place your order. Please try again."
        );
      }

      const savedOrder = responseData.order;

      if (!savedOrder || !savedOrder.order_number) {
        throw new Error(
          "The server did not return a valid order number."
        );
      }

      const savedOrderData = {
        ...orderPayload,

        orderNumber: savedOrder.order_number,
        orderId: savedOrder.id,
        createdAt: savedOrder.created_at,

        status: savedOrder.status || "Pending",

        deliveryPersonName:
          savedOrder.delivery_person_name || "",
        deliveryPersonPhone:
          savedOrder.delivery_person_phone || "",
        deliveryStatus:
          savedOrder.delivery_status || "",

        serverOrder: savedOrder,
      };

      localStorage.setItem(
        "sithumina_latest_order",
        JSON.stringify(savedOrderData)
      );

      if (typeof clearCart === "function") {
        clearCart();
      }

      router.push(
        `/order-success?order=${encodeURIComponent(
          savedOrder.order_number
        )}`
      );
    } catch (error) {
      console.error("Order submission error:", error);

      setErrorMessage(
        error.message ||
          "Something went wrong while placing your order. Please try again."
      );

      setIsSubmitting(false);
    }
  };

  return (
    <main className="checkout-page">
      <section className="checkout-container">
        <div className="checkout-top-bar">
          <Link href="/cart" className="back-to-cart">
            ← Back to Cart
          </Link>

          <h1>Checkout</h1>
        </div>

        {cartItems.length > 0 ? (
          <form
            className="checkout-layout"
            onSubmit={handlePlaceOrder}
          >
            {/* LEFT COLUMN */}
            <div className="checkout-left-column">
              <div className="checkout-section-block">
                <h2 className="section-title">
                  Delivery Method
                </h2>

                <div className="delivery-method-options">
                  <label
                    className={`delivery-option-card ${
                      deliveryMethod === "home_delivery"
                        ? "active"
                        : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryMethod"
                      value="home_delivery"
                      checked={deliveryMethod === "home_delivery"}
                      onChange={() =>
                        setDeliveryMethod("home_delivery")
                      }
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
                      onChange={() =>
                        setDeliveryMethod("pickup")
                      }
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
                <h2 className="section-title">
                  Customer Details
                </h2>

                <div className="customer-form-fields">
                  <div className="form-group">
                    <label htmlFor="fullName">
                      Full Name
                    </label>

                    <input
                      id="fullName"
                      type="text"
                      placeholder="Enter your name"
                      value={fullName}
                      onChange={(e) =>
                        setFullName(e.target.value)
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="phoneNumber">
                      Phone Number
                    </label>

                    <input
                      id="phoneNumber"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="+94 XX XXX XXXX"
                      value={phoneNumber}
                      onChange={handlePhoneChange}
                      maxLength={13}
                      required
                    />

                    <small style={{ color: "#777" }}>
                      Numbers only. Example: 0771234567 or
                      +94771234567
                    </small>
                  </div>

                  {deliveryMethod === "home_delivery" && (
                    <div className="form-group">
                      <label htmlFor="deliveryAddress">
                        Delivery Address
                      </label>

                      <input
                        id="deliveryAddress"
                        type="text"
                        placeholder="Enter your delivery address"
                        value={deliveryAddress}
                        onChange={(e) =>
                          setDeliveryAddress(e.target.value)
                        }
                        required
                      />
                    </div>
                  )}

                  <div className="form-group">
                    <label htmlFor="preferredDate">
                      Preferred Delivery Date
                    </label>

                    <input
                      id="preferredDate"
                      type="date"
                      value={preferredDate}
                      onChange={(e) =>
                        setPreferredDate(e.target.value)
                      }
                      min={new Date().toISOString().split("T")[0]}
                      required
                    />
                  </div>
                </div>

                {errorMessage && (
                  <p
                    className="form-error-message"
                    role="alert"
                  >
                    {errorMessage}
                  </p>
                )}

                <div className="place-order-wrapper">
                  <button
                    type="submit"
                    className="place-order-button"
                    disabled={isSubmitting}
                  >
                    {isSubmitting
                      ? "Placing Order..."
                      : "Place Order"}
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: ORDER SUMMARY */}
            <aside className="checkout-summary-card">
              <h2>Order Summary</h2>

              <div className="summary-items-preview">
                {cartItems.map((item, index) => {
                  const itemId = getItemId(item);
                  const qty = Number(item.quantity) || 1;
                  const price = Number(item.price) || 0;

                  // Unique key for every rendered cart row.
                  const uniqueKey = `${itemId ?? "item"}-${index}`;

                  return (
                    <div
                      className="summary-item-row"
                      key={uniqueKey}
                    >
                      <span>
                        {item.name} × {qty}
                      </span>

                      <strong>
                        Rs. {(price * qty).toLocaleString()}
                      </strong>
                    </div>
                  );
                })}
              </div>

              <div className="summary-divider" />

              <div className="summary-row">
                <span>Subtotal</span>
                <strong>
                  Rs. {cartTotal.toLocaleString()}
                </strong>
              </div>

              <div className="summary-row">
                <span>Delivery Fee</span>
                <strong>
                  Rs. {deliveryFee.toLocaleString()}
                </strong>
              </div>

              <div className="summary-divider" />

              <div className="summary-total">
                <span>Total</span>
                <strong>
                  Rs. {grandTotal.toLocaleString()}
                </strong>
              </div>
            </aside>
          </form>
        ) : (
          <div className="empty-checkout">
            <h2>No Items to Checkout</h2>

            <p>
              Your cart is currently empty. Add bakery items
              before proceeding to checkout.
            </p>

            <Link
              href="/products"
              className="shop-now-button"
            >
              Explore Products
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
