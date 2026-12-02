"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "../../context/CartContext";
import "./order-success.css";

const ORDER_STEPS = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Ready",
  "Delivered",
];

function formatDisplayDate(dateStr) {
  if (!dateStr) return "-";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function getStatusMessage(status) {
  switch (status) {
    case "Pending":
      return "Your order has been received and is awaiting confirmation.";
    case "Confirmed":
      return "Your order has been confirmed by Sithumina Bakery.";
    case "Preparing":
      return "Your order is currently being prepared. We will notify you when it is ready.";
    case "Ready":
      return "Your order is freshly prepared and ready for delivery or pickup.";
    case "Delivered":
      return "Your order has been completed. Thank you for choosing Sithumina Bakery!";
    default:
      return "Your order has been received and is awaiting confirmation.";
  }
}

export default function OrderSuccessPage() {
  const { cartItems } = useCart();
  const [orderData, setOrderData] = useState(null);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("sithumina_latest_order");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.orderNumber) {
          setOrderData({
            ...parsed,
            status: parsed?.status || "Pending",
            customer: parsed.customer || {},
            items: Array.isArray(parsed.items) ? parsed.items : [],
          });
        }
      }
    } catch {
      setOrderData(null);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  if (!isHydrated) {
    return (
      <main className="order-success-page">
        <section className="order-success-container">
          <div className="confirmation-hero">
            <div className="success-checkmark" aria-hidden="true">
              ✓
            </div>
            <h1>Loading Order Details...</h1>
          </div>
        </section>
      </main>
    );
  }

  // Cart eka empty nam (product page nathi nisa / items nathi nam) order success ekath empty pennanawa
  if (!orderData || cartItems.length === 0) {
    return (
      <main className="order-success-page">
        <section className="order-success-container">
          <div className="empty-order-card">
            <h1>No Recent Order Found</h1>
            <p>
              You haven't placed an order yet. Explore our bakery items and
              place an order to track it here.
            </p>
            <Link href="/products" className="continue-shopping-btn">
              Explore Products
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const currentStepIndex = Math.max(
    0,
    ORDER_STEPS.findIndex(
      (step) => step.toLowerCase() === String(orderData.status || "").toLowerCase()
    )
  );

  const subtotal =
    Number(orderData.subtotal) ||
    orderData.items.reduce(
      (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
      0
    );
  const deliveryFee = Number(orderData.deliveryFee) || 0;
  const total = Number(orderData.total) || subtotal + deliveryFee;

  return (
    <main className="order-success-page">
      <section className="order-success-container">
        {/* TOP CONFIRMATION */}
        <div className="confirmation-hero">
          <div className="success-checkmark" aria-hidden="true">
            ✓
          </div>

          <h1>Order Confirmed!</h1>
          <p className="confirmation-subtitle">
            Thank you for your order. Your order has been successfully placed.
          </p>

          <div className="order-number-box">
            <span className="order-number-label">Order Number</span>
            <strong className="order-number-value">{orderData.orderNumber}</strong>
          </div>
        </div>

        {/* ORDERED ITEMS + DELIVERY INFORMATION */}
        <div className="order-details-grid">
          {/* ORDERED ITEMS */}
          <div className="order-column">
            <h2 className="detail-section-title">Ordered Items</h2>

            <div className="detail-card">
              <div className="ordered-items-list">
                {orderData.items.map((item, idx) => {
                  const qty = Number(item.quantity) || 1;
                  const price = Number(item.price) || 0;
                  const itemSubtotal = Number(item.subtotal) || price * qty;

                  return (
                    <div
                      className="ordered-item-entry"
                      key={item.id ?? `${item.name}-${idx}`}
                    >
                      <strong className="ordered-item-name">{item.name}</strong>
                      <span className="ordered-item-meta">Qty: {qty}</span>
                      <span className="ordered-item-price">
                        Rs. {itemSubtotal.toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="card-inner-divider" />

              <div className="order-cost-rows">
                <div className="cost-row">
                  <span>Subtotal:</span>
                  <strong>Rs. {subtotal.toLocaleString()}</strong>
                </div>

                <div className="cost-row">
                  <span>Delivery Fee:</span>
                  <strong>Rs. {deliveryFee.toLocaleString()}</strong>
                </div>

                <div className="cost-row total-row">
                  <span>Total:</span>
                  <strong>Rs. {total.toLocaleString()}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* DELIVERY INFORMATION */}
          <div className="order-column">
            <h2 className="detail-section-title">Delivery Information</h2>

            <div className="detail-card delivery-info-card">
              <div className="info-row">
                <span className="info-label">Delivery Method:</span>
                <strong className="info-value">
                  {orderData.deliveryLabel || "-"}
                </strong>
              </div>

              <div className="info-row">
                <span className="info-label">Customer:</span>
                <strong className="info-value">
                  {orderData.customer?.fullName || "-"}
                </strong>
              </div>

              <div className="info-row">
                <span className="info-label">Phone:</span>
                <strong className="info-value">
                  {orderData.customer?.phoneNumber || "-"}
                </strong>
              </div>

              <div className="info-row">
                <span className="info-label">Address:</span>
                <strong className="info-value">
                  {orderData.customer?.deliveryAddress || "-"}
                </strong>
              </div>

              <div className="info-row">
                <span className="info-label">Delivery Date:</span>
                <strong className="info-value">
                  {formatDisplayDate(orderData.customer?.preferredDate)}
                </strong>
              </div>
            </div>
          </div>
        </div>

        {/* TRACK YOUR ORDER */}
        <div className="tracking-section">
          <h2 className="detail-section-title">Track Your Order</h2>

          <div className="order-stepper" role="list" aria-label="Order progress">
            {ORDER_STEPS.map((step, index) => {
              const isCompletedOrCurrent = index <= currentStepIndex;
              const isCurrent = index === currentStepIndex;

              return (
                <div
                  key={step}
                  role="listitem"
                  className={`stepper-item ${
                    isCompletedOrCurrent ? "active" : ""
                  } ${isCurrent ? "current" : ""}`}
                >
                  <div className="stepper-top">
                    <span className="stepper-dot" />
                    {index < ORDER_STEPS.length - 1 && (
                      <span
                        className={`stepper-line ${
                          index < currentStepIndex ? "filled" : ""
                        }`}
                      />
                    )}
                  </div>
                  <span className="stepper-label">{step}</span>
                </div>
              );
            })}
          </div>

          <div className="current-status-card">
            <h3>Current Status</h3>
            <p>{getStatusMessage(orderData.status)}</p>
          </div>
        </div>

        {/* CONTINUE SHOPPING CTA */}
        <div className="continue-shopping-wrapper">
          <Link href="/products" className="continue-shopping-btn">
            Continue Shopping
          </Link>
        </div>
      </section>
    </main>
  );
}
