
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Order {
  id: number;
  customer_name?: string;
  customer_email?: string;
  total_amount?: number | string;
  status: string;
  created_at?: string;
}

const API_URL = "http://127.0.0.1:8000/api";

function getStatusStyle(status: string) {
  switch (status.toLowerCase()) {
    case "pending":
      return "bg-yellow-100 text-yellow-800";
    case "in kitchen":
      return "bg-blue-100 text-blue-800";
    case "ready":
      return "bg-purple-100 text-purple-800";
    case "completed":
      return "bg-green-100 text-green-800";
    case "cancelled":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

export default function ManageOrdersPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrders() {
      const token = localStorage.getItem("admin_token");

      if (!token) {
        router.push("/admin/login");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/admin/orders`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        if (response.status === 401) {
          localStorage.removeItem("admin_token");
          router.push("/admin/login");
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load orders.");
        }

        const orderList = Array.isArray(data)
          ? data
          : Array.isArray(data.data)
            ? data.data
            : Array.isArray(data.data?.data)
              ? data.data.data
              : Array.isArray(data.orders)
                ? data.orders
                : [];

        setOrders(orderList);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load orders."
        );
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, [router]);

  return (
    <div className="w-full">
      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-bold text-black">
            Manage Orders
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            View and manage customer orders
          </p>
        </div>
      </div>

      {/* Order count */}
      <div className="mt-7 rounded-xl border border-gray-200 bg-white p-5">
        <p className="text-sm text-gray-500">Total Orders</p>
        <p className="mt-2 text-3xl font-bold text-[#8B5E3C]">
          {loading ? "..." : orders.length}
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Orders Table */}
      <div className="mt-7 overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full min-w-[750px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-[#D9D9D9] text-black">
              <th className="px-5 py-4 font-bold">Order ID</th>
              <th className="px-5 py-4 font-bold">Customer</th>
              <th className="px-5 py-4 font-bold">Date</th>
              <th className="px-5 py-4 font-bold">Total</th>
              <th className="px-5 py-4 font-bold">Status</th>
              <th className="px-5 py-4 font-bold">Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-gray-500">
                  Loading orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-gray-500">
                  No orders found.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} className="border-b border-gray-200">
                  <td className="px-5 py-4 font-semibold text-black">
                    #{order.id}
                  </td>

                  <td className="px-5 py-4 text-gray-700">
                    {order.customer_name ||
                      order.customer_email ||
                      "Guest"}
                  </td>

                  <td className="px-5 py-4 text-gray-700">
                    {order.created_at
                      ? order.created_at.replace("T", " ").slice(0, 16)
                      : "—"}
                  </td>

                  <td className="px-5 py-4 font-semibold text-black">
                    Rs. {Number(order.total_amount || 0).toFixed(2)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(order.status || "")}`}
                    >
                      {order.status || "Pending"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-semibold text-[#8B5E3C] hover:underline"
                    >
                      View Details
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
