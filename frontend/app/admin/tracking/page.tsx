"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface TrackedOrder {
  id: number;
  customer_name?: string;
  customer_email?: string;
  status: string;
  updated_at?: string;
}

export default function AdminTrackingPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<TrackedOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      router.push("/admin/login");
      return;
    }

    async function loadTracking() {
      try {
        const res = await fetch("http://127.0.0.1:8000/api/admin/orders", {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        if (res.status === 401) {
          localStorage.removeItem("admin_token");
          router.push("/admin/login");
          return;
        }

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || "Failed to load orders for tracking.");
        }

        setOrders(Array.isArray(data) ? data : data.data ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Error loading tracking data.");
      } finally {
        setLoading(false);
      }
    }

    loadTracking();
  }, [router]);

  async function handleTrackingUpdate(orderId: number, newStatus: string) {
    const token = localStorage.getItem("admin_token");
    if (!token) return;

    setUpdatingId(orderId);
    setError("");
    setMessage("");

    try {
      const res = await fetch(`http://127.0.0.1:8000/api/admin/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to update tracking status.");
      }

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
      setMessage(`Order #${orderId} updated to "${newStatus}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update tracking.");
    } finally {
      setUpdatingId(null);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-orange-50 p-6">
        <p className="text-gray-600">Loading order tracking...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-orange-50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between bg-white rounded-2xl shadow p-6">
          <div>
            <h1 className="text-2xl font-bold text-orange-700">Order Tracking</h1>
            <p className="text-sm text-gray-500 mt-1">
              Track and update live order stages
            </p>
          </div>
          <Link
            href="/admin"
            className="px-4 py-2 rounded-lg border border-orange-600 text-orange-700 hover:bg-orange-50 text-sm font-medium"
          >
            Back to Dashboard
          </Link>
        </div>

        {error && (
          <div className="rounded-xl bg-red-100 text-red-700 p-4 text-sm">{error}</div>
        )}
        {message && (
          <div className="rounded-xl bg-green-100 text-green-700 p-4 text-sm">
            {message}
          </div>
        )}

        <div className="bg-white rounded-2xl shadow p-6">
          {orders.length === 0 ? (
            <p className="text-sm text-gray-500">No orders available to track.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b text-gray-500">
                    <th className="py-3 px-4">Order</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Tracking Stage</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="border-b last:border-none">
                      <td className="py-3 px-4 font-medium">#{order.id}</td>
                      <td className="py-3 px-4">
                        {order.customer_name || order.customer_email || "Guest"}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={order.status}
                          disabled={updatingId === order.id}
                          onChange={(e) =>
                            handleTrackingUpdate(order.id, e.target.value)
                          }
                          className="border rounded-lg px-3 py-1.5 bg-white"
                        >
                          <option value="Pending">Order Received</option>
                          <option value="In Kitchen">Baking / Preparing</option>
                          <option value="Ready">Ready for Pickup / Dispatch</option>
                          <option value="Completed">Delivered / Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}