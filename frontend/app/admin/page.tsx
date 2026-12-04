
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface DashboardStats {
  total_orders?: number;
  pending_orders?: number;
  total_products?: number;
  todays_orders?: number;
}

interface Order {
  id: number;
  order_number?: string;
  customer_name?: string;
  customer_email?: string;
  total_amount?: number | string;
  status?: string;
  created_at?: string;
}

function DashboardIcon({ type }: { type: string }) {
  const commonProps = {
    width: 30,
    height: 30,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "#8B5E3C",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  switch (type) {
    case "orders":
      return (
        <svg {...commonProps}>
          <path d="M6 8h12l1 12H5L6 8Z" />
          <path d="M9 9V6a3 3 0 0 1 6 0v3" />
          <path d="M9 13h6" />
        </svg>
      );

    case "pending":
  return (
    <svg {...commonProps}>
      <circle cx="9" cy="20" r="1" />
      <circle cx="18" cy="20" r="1" />
      <path d="M2 3h2l2.5 12h12l3-9H5" />
    </svg>
  );

    case "products":
      return (
        <svg {...commonProps}>
          <path d="M4 15a8 8 0 0 1 16 0" />
          <path d="M4 15h16v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3Z" />
          <path d="M8 11c-1-2 1-3 2-2" />
          <path d="M14 10c0-2 2-2 3-1" />
          <path d="M12 7V5" />
        </svg>
      );

    case "today":
      return (
        <svg {...commonProps}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
          <path d="m9 15 2 2 4-4" />
        </svg>
      );

    default:
      return null;
  }
}

export default function AdminDashboardPage() {
  const router = useRouter();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("admin_token");

    if (!token) {
      router.push("/admin/login");
      return;
    }

    async function loadDashboard() {
      try {
        const headers = {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        };

        const [dashboardResponse, ordersResponse, productsResponse] =
          await Promise.all([
            fetch("http://127.0.0.1:8000/api/admin/dashboard", { headers }),
            fetch("http://127.0.0.1:8000/api/admin/orders", { headers }),
            fetch("http://127.0.0.1:8000/api/admin/products", { headers }),
          ]);

        if (
          dashboardResponse.status === 401 ||
          ordersResponse.status === 401 ||
          productsResponse.status === 401
        ) {
          localStorage.removeItem("admin_token");
          router.push("/admin/login");
          return;
        }

        const dashboardData = await dashboardResponse.json();
        const ordersData = await ordersResponse.json();
        const productsData = await productsResponse.json();

        if (!dashboardResponse.ok) {
          throw new Error(
            dashboardData.message || "Failed to load dashboard."
          );
        }

        if (!ordersResponse.ok) {
          throw new Error(ordersData.message || "Failed to load orders.");
        }

        if (!productsResponse.ok) {
          throw new Error(productsData.message || "Failed to load products.");
        }

        const orderList: Order[] = Array.isArray(ordersData)
          ? ordersData
          : ordersData.data ?? [];

        const productList = Array.isArray(productsData)
          ? productsData
          : productsData.data ?? [];

        const apiStats = dashboardData.stats ?? dashboardData;

        const today = new Date().toDateString();

        const todayOrders = orderList.filter(
          (order) =>
            order.created_at &&
            new Date(order.created_at).toDateString() === today
        ).length;

        setStats({
          total_orders: apiStats.total_orders ?? orderList.length,
          pending_orders: apiStats.pending_orders ?? 0,
          total_products: apiStats.total_products ?? productList.length,
          todays_orders:
            apiStats.todays_orders ??
            apiStats.today_orders ??
            todayOrders,
        });

        const recentOrders = dashboardData.recent_orders;

        setOrders(
          Array.isArray(recentOrders) ? recentOrders : orderList
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Error loading dashboard."
        );
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [router]);

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="font-medium text-[#8B5E3C]">
          Loading bakery dashboard...
        </p>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Orders",
      value: stats?.total_orders ?? 0,
      icon: "orders",
    },
    {
      title: "Pending Orders",
      value: stats?.pending_orders ?? 0,
      icon: "pending",
    },
    {
      title: "Total Products",
      value: stats?.total_products ?? 0,
      icon: "products",
    },
    {
      title: "Today's Orders",
      value: stats?.todays_orders ?? 0,
      icon: "today",
    },
  ];

  return (
    <div className="w-full">
      {/* Dashboard Heading */}
      <div className="mb-6">
        <h1 className="text-[32px] font-bold text-[#111111]">
          Dashboard Overview
        </h1>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Statistics Cards */}
      <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <div
            key={card.title}
            className="flex min-h-[155px] flex-col items-center justify-center gap-2 rounded-xl bg-[#FFF8F0] px-4 py-6"
          >
            <span aria-hidden="true">
              <DashboardIcon type={card.icon} />
            </span>

            <p className="text-sm font-semibold text-[#111111]">
              {card.title}
            </p>

            <p className="text-[24px] font-bold text-[#111111]">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Recent Orders Heading */}
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 className="text-[20px] font-bold text-[#111111]">
          Recent Orders
        </h2>

        <Link
          href="/admin/orders"
          className="text-sm font-semibold text-[#8B5E3C] hover:text-[#734D30]"
        >
          View All →
        </Link>
      </div>

      {/* Recent Orders Table */}
      <div className="overflow-hidden rounded-xl border border-gray-400">
        {orders.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#6B6B6B]">
            No orders found yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#D9D9D9]">
                <tr>
                  <th className="px-5 py-4 font-bold text-[#111111]">
                    Order ID
                  </th>
                  <th className="px-5 py-4 font-bold text-[#111111]">
                    Customer
                  </th>
                  <th className="px-5 py-4 font-bold text-[#111111]">
                    Total
                  </th>
                  <th className="px-5 py-4 font-bold text-[#111111]">
                    Status
                  </th>
                  <th className="px-5 py-4 font-bold text-[#111111]">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {orders.slice(0, 5).map((order) => (
                  <tr
                    key={order.id}
                    className="border-t border-gray-300 bg-white"
                  >
                    <td className="px-5 py-4 font-semibold text-[#111111]">
                      {order.order_number || `#${order.id}`}
                    </td>

                    <td className="px-5 py-4 text-[#111111]">
                      {order.customer_name ||
                        order.customer_email ||
                        "Guest"}
                    </td>

                    <td className="px-5 py-4 text-[#111111]">
                      Rs.{" "}
                      {Number(order.total_amount ?? 0).toLocaleString(
                        "en-LK",
                        { minimumFractionDigits: 2 }
                      )}
                    </td>

                    <td className="px-5 py-4 text-[#111111]">
                      {order.status || "-"}
                    </td>

                    <td className="px-5 py-4">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="inline-block rounded-lg bg-[#8B5E3C] px-6 py-1.5 text-sm font-semibold text-white hover:bg-[#734D30]"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
