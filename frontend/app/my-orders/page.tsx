
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL = "http://127.0.0.1:8000/api";

type OrderItem = {
  product_name?: string;
  name?: string;
  quantity: number;
  product?: {
    name?: string;
  };
};

type BackendOrder = {
  id: number;
  order_number: string;
  created_at?: string;
  pickup_date?: string;
  total_amount?: number | string;
  status: string;
  order_type?: string;
  items?: OrderItem[];
  cake_customizations?: unknown[];
};

type Order = {
  orderNumber: string;
  date: string;
  total: string;
  status: string;
  description: string;
};

export default function MyOrdersPage() {
  const [activeTab, setActiveTab] = useState("All Orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loginRequired, setLoginRequired] = useState(false);

  useEffect(() => {
    const fetchMyOrders = async () => {
      const token = localStorage.getItem("customer_token");

      if (!token) {
        setLoginRequired(true);
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/customer/my-orders`, {
          method: "GET",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        if (response.status === 401) {
          setLoginRequired(true);
          setLoading(false);
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load your orders. Please try again.");
        }

        const data = await response.json();

        const formattedOrders: Order[] = (
          data.orders as BackendOrder[]
        ).map((order) => {
          const amount = Number(order.total_amount ?? 0);

          const description =
            order.items && order.items.length > 0
              ? order.items
                  .map((item) => {
                    const name =
                      item.product_name ||
                      item.name ||
                      item.product?.name ||
                      "Bakery Product";

                    return `${name} × ${item.quantity}`;
                  })
                  .join(", ")
              : order.cake_customizations &&
                  order.cake_customizations.length > 0
                ? "Custom Cake Request"
                : order.order_type === "custom_cake"
                  ? "Custom Cake Request"
                  : "Order Details";

          const dateValue = order.created_at || order.pickup_date;

          return {
            orderNumber: order.order_number,
            date: dateValue
              ? new Date(dateValue).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
              : "Date unavailable",
            total:
              amount === 0
                ? "Price to be confirmed"
                : `Rs. ${amount.toLocaleString("en-LK", {
                    maximumFractionDigits: 2,
                  })}`,
            status: order.status || "Pending",
            description,
          };
        });

        setOrders(formattedOrders);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading orders."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMyOrders();
  }, []);

  const isCompleted = (status: string) => {
    return ["completed", "delivered", "cancelled"].includes(
      status.toLowerCase()
    );
  };

  const filteredOrders = orders.filter((order) => {
    if (activeTab === "Active") {
      return !isCompleted(order.status);
    }

    if (activeTab === "Completed") {
      return isCompleted(order.status);
    }

    return true;
  });

  return (
    <main className="min-h-screen bg-white px-5 py-10 sm:px-10 lg:px-[100px]">
      <h1 className="text-[30px] font-bold text-[#82593B] sm:text-[34px]">
        My Orders
      </h1>

      <p className="mt-2 text-[14px] text-[#6E6E6E] sm:text-[16px]">
        View your current and previous orders from Sithumina Bakery.
      </p>

      {/* Order Tabs */}
      <div className="mt-8 flex flex-wrap items-center gap-2 rounded-[10px] bg-[#FBF1E6] p-2">
        {["All Orders", "Active", "Completed"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`min-w-[120px] rounded-lg px-5 py-3 text-[14px] font-semibold transition ${
              activeTab === tab
                ? "bg-[#82593B] text-white"
                : "text-[#82593B] hover:bg-[#F9EFE4]"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Order History */}
      <h2 className="mb-5 mt-9 text-[21px] font-bold text-[#222222]">
        Order History
      </h2>

      {loading ? (
        <div className="rounded-xl border border-[#EAEAEA] px-5 py-12 text-center">
          <p className="text-[16px] text-[#6E6E6E]">
            Loading your orders...
          </p>
        </div>
      ) : loginRequired ? (
        <div className="rounded-xl border border-[#EAEAEA] px-5 py-12 text-center">
          <p className="text-[17px] font-semibold text-[#222222]">
            Please log in to view your orders.
          </p>
          <Link
            href="/login"
            className="mt-5 inline-flex h-[42px] items-center justify-center rounded-lg bg-[#82593B] px-8 text-[14px] font-semibold text-white transition hover:bg-[#734D30]"
          >
            Login to My Account
          </Link>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-[#EAEAEA] px-5 py-12 text-center">
          <p className="text-[16px] text-red-600">{error}</p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.length > 0 ? (
            filteredOrders.map((order) => (
              <article
                key={order.orderNumber}
                className="rounded-xl border border-[#EAEAEA] bg-white p-6 sm:p-7"
              >
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-[1.15fr_1fr_1.15fr_1fr] lg:items-center">
                  <div>
                    <p className="text-[13px] text-[#6E6E6E]">
                      Order Number
                    </p>
                    <p className="mt-2 break-all text-[16px] font-semibold text-[#82593B]">
                      {order.orderNumber}
                    </p>
                  </div>

                  <div>
                    <p className="text-[13px] text-[#6E6E6E]">
                      Order Date
                    </p>
                    <p className="mt-2 text-[15px] font-medium text-[#222222]">
                      {order.date}
                    </p>
                  </div>

                  <div>
                    <p className="text-[13px] text-[#6E6E6E]">
                      Total Amount
                    </p>
                    <p className="mt-2 text-[16px] font-semibold text-[#222222]">
                      {order.total}
                    </p>
                  </div>

                  <div className="lg:justify-self-start">
                    <span
                      className={`inline-flex rounded-full px-5 py-2 text-[13px] font-semibold ${
                        isCompleted(order.status)
                          ? "bg-[#E8F5E9] text-[#2E7D32]"
                          : "bg-[#F9EFE4] text-[#82593B]"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>

                <div className="mt-7 flex flex-col gap-4 border-t border-[#EAEAEA] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[15px] font-medium text-[#222222]">
                    {order.description}
                  </p>

                  <Link
                    href={`/order-success?order=${encodeURIComponent(
                      order.orderNumber
                    )}`}
                    className="inline-flex h-[42px] items-center justify-center rounded-lg bg-[#82593B] px-8 text-[14px] font-semibold text-white transition hover:bg-[#734D30]"
                  >
                    View Details
                  </Link>
                </div>
              </article>
            ))
          ) : (
            <div className="rounded-xl border border-[#EAEAEA] px-5 py-12 text-center">
              <p className="text-[16px] text-[#6E6E6E]">
                {orders.length === 0
                  ? "You have not placed any orders yet."
                  : "No orders found in this category."}
              </p>

              {orders.length === 0 && (
                <Link
                  href="/products"
                  className="mt-5 inline-flex h-[42px] items-center justify-center rounded-lg bg-[#82593B] px-8 text-[14px] font-semibold text-white transition hover:bg-[#734D30]"
                >
                  Browse Products
                </Link>
              )}
            </div>
          )}
        </div>
      )}

      <div className="mt-8">
        <Link
          href="/products"
          className="font-medium text-[#82593B] hover:underline"
        >
          ← Continue Shopping
        </Link>
      </div>
    </main>
  );
}
