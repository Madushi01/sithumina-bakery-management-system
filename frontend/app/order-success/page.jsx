
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import "./order-success.css";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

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
    case "In Kitchen":
      return "Your order is currently being prepared. We will notify you when it is ready.";

    case "Ready":
      return "Your order is freshly prepared and ready for delivery or pickup.";

    case "Delivered":
    case "Completed":
      return "Your order has been completed. Thank you for choosing Sithumina Bakery!";

    case "Cancelled":
      return "This order has been cancelled. Please contact Sithumina Bakery for assistance.";

    default:
      return "Your order has been received and is awaiting confirmation.";
  }
}

function mapServerOrder(order) {
  return {
    orderNumber: order.order_number,

    status: order.status || "Pending",

    items: Array.isArray(order.items)
      ? order.items.map((item) => ({
          id: item.id,
          name: item.product_name,
          price: Number(item.unit_price) || 0,
          quantity: Number(item.quantity) || 1,
          subtotal: Number(item.subtotal) || 0,
        }))
      : [],

    deliveryLabel:
      order.order_type === "delivery"
        ? "Home Delivery"
        : "Bakery Pickup",

    customer: {
      fullName: order.customer_name || "",
      phoneNumber: order.customer_phone || "",
      deliveryAddress: order.delivery_address || "",
      preferredDate: order.pickup_date || "",
    },

    subtotal: Number(order.subtotal) || 0,
    deliveryFee: Number(order.delivery_fee) || 0,
    total: Number(order.total_amount) || 0,

    deliveryPersonName: order.delivery_person_name || "",
    deliveryPersonPhone: order.delivery_person_phone || "",
    deliveryStatus: order.delivery_status || "",
  };
}

export default function OrderSuccessPage() {
  const [orderData, setOrderData] = useState(null);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let isActive = true;

    async function loadOrder() {
      let savedOrder = null;

      try {
        const saved = localStorage.getItem("sithumina_latest_order");

        if (saved) {
          const parsed = JSON.parse(saved);

          if (parsed && parsed.orderNumber) {
            savedOrder = parsed;

            if (isActive) {
              setOrderData(parsed);
            }
          }
        }
      } catch (error) {
        console.error("Could not read saved order:", error);
      }

      try {
        const params = new URLSearchParams(window.location.search);

        const orderNumber =
          params.get("order") || savedOrder?.orderNumber;

        if (orderNumber) {
          const response = await fetch(
            `${API_BASE_URL}/api/orders/${encodeURIComponent(orderNumber)}`,
            {
              method: "GET",
              headers: {
                Accept: "application/json",
              },
              cache: "no-store",
            }
          );

          if (!response.ok) {
            throw new Error("Could not retrieve order from the server.");
          }

          const responseData = await response.json();

          if (responseData.order) {
            const latestOrder = mapServerOrder(responseData.order);

            if (isActive) {
              setOrderData(latestOrder);
            }

            localStorage.setItem(
              "sithumina_latest_order",
              JSON.stringify(latestOrder)
            );
          }
        }
      } catch (error) {
        console.error("Order refresh failed:", error);

        // Keep the saved order visible if the server is unavailable.
      } finally {
        if (isActive) {
          setIsHydrated(true);
        }
      }
    }

    loadOrder();

    return () => {
      isActive = false;
    };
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

  if (!orderData) {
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

  // Convert backend Completed status into the final Delivered tracking step.
  const trackingStatus =
    String(orderData.status || "").toLowerCase() === "completed"
      ? "delivered"
      : String(orderData.status || "").toLowerCase() === "in kitchen"
        ? "preparing"
        : String(orderData.status || "").toLowerCase();

  const currentStepIndex = Math.max(
    0,
    ORDER_STEPS.findIndex(
      (step) => step.toLowerCase() === trackingStatus
    )
  );

  const subtotal =
    Number(orderData.subtotal) ||
    (orderData.items || []).reduce(
      (sum, item) =>
        sum +
        (Number(item.price) || 0) * (Number(item.quantity) || 1),
      0
    );

  const deliveryFee = Number(orderData.deliveryFee) || 0;

  const total =
    Number(orderData.total) || subtotal + deliveryFee;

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
            <strong className="order-number-value">
              {orderData.orderNumber}
            </strong>
          </div>
        </div>

        {/* ORDERED ITEMS + DELIVERY INFORMATION */}
        <div className="order-details-grid">

          {/* ORDERED ITEMS */}
          <div className="order-column">
            <h2 className="detail-section-title">Ordered Items</h2>

            <div className="detail-card">
              <div className="ordered-items-list">
                {(orderData.items || []).map((item, idx) => {
                  const qty = Number(item.quantity) || 1;
                  const price = Number(item.price) || 0;
                  const itemSubtotal =
                    Number(item.subtotal) || price * qty;

                  return (
                    <div
                      className="ordered-item-entry"
                      key={item.id ?? `${item.name}-${idx}`}
                    >
                      <strong className="ordered-item-name">
                        {item.name}
                      </strong>

                      <span className="ordered-item-meta">
                        Qty: {qty}
                      </span>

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
            <h2 className="detail-section-title">
              Delivery Information
            </h2>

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
                  {formatDisplayDate(
                    orderData.customer?.preferredDate
                  )}
                </strong>
              </div>

              {/* DELIVERY PERSON INFORMATION */}
              {orderData.deliveryLabel === "Home Delivery" && (
                <>
                  <div className="card-inner-divider" />

                  <h3 className="detail-section-title">
                    Delivery Person Information
                  </h3>

                  <div className="info-row">
                    <span className="info-label">Delivery Person:</span>
                    <strong className="info-value">
                      {orderData.deliveryPersonName ||
                        "Not assigned yet"}
                    </strong>
                  </div>

                  <div className="info-row">
                    <span className="info-label">
                      Delivery Person Phone:
                    </span>
                    <strong className="info-value">
                      {orderData.deliveryPersonPhone ||
                        "Not assigned yet"}
                    </strong>
                  </div>

                  <div className="info-row">
                    <span className="info-label">Delivery Status:</span>
                    <strong className="info-value">
                      {orderData.deliveryStatus ||
                        "Waiting for assignment"}
                    </strong>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* TRACK YOUR ORDER */}
        <div className="tracking-section">
          <h2 className="detail-section-title">
            Track Your Order
          </h2>

          <div
            className="order-stepper"
            role="list"
            aria-label="Order progress"
          >
            {ORDER_STEPS.map((step, index) => {
              const isCompletedOrCurrent =
                index <= currentStepIndex;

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

                  <span className="stepper-label">
                    {step}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="current-status-card">
            <h3>Current Status</h3>
            <p>{getStatusMessage(orderData.status)}</p>
          </div>
        </div>

        {/* CONTINUE SHOPPING */}
        <div className="continue-shopping-wrapper">
          <Link
            href="/products"
            className="continue-shopping-btn"
          >
            Continue Shopping
          </Link>
        </div>

      </section>
    </main>
  );
}
