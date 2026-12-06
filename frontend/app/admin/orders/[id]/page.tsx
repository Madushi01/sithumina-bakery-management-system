
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface OrderItem {
  id?: number;
  product_name?: string;
  name?: string;
  quantity: number;
  unit_price?: number | string;
  subtotal?: number | string;
  special_instructions?: string;
  product?: {
    name?: string;
  };
}

interface CakeCustomization {
  id: number;
  customer_name: string;
  phone_number: string;
  cake_type: string;
  cake_size: string;
  cake_flavour: string;
  required_date: string;
  design_description: string;
  design_image?: string | null;
  review_status?: string;
  admin_notes?: string | null;
}

interface Order {
  id: number;
  order_number?: string;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  delivery_address?: string;

  order_type?: string;
  pickup_date?: string;
  notes?: string;

  delivery_method?: string;
  delivery_date?: string;
  payment_method?: string;
  delivery_fee?: number | string;
  subtotal?: number | string;
  total_amount?: number | string;
  special_requirements?: string;

  delivery_person_name?: string;
  delivery_person_phone?: string;
  delivery_status?: string;

  status: string;
  created_at?: string;

  items?: OrderItem[];
  order_items?: OrderItem[];

  // Laravel relationship names
  cakeCustomizations?: CakeCustomization[];
  cake_customizations?: CakeCustomization[];
}

const API_URL = "http://127.0.0.1:8000/api";
const BACKEND_URL = "http://127.0.0.1:8000";

const deliveryStatuses = [
  "Assigned",
  "Picked Up",
  "On the Way",
  "Delivered",
];

function formatDate(value?: string) {
  if (!value) return "Not provided";
  return value.replace("T", " ").slice(0, 19);
}

function money(value: number | string | undefined) {
  return `Rs. ${Number(value || 0).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function OrderDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [saving, setSaving] = useState(false);

  // Delivery assignment states
  const [deliveryPersonName, setDeliveryPersonName] = useState("");
  const [deliveryPersonPhone, setDeliveryPersonPhone] = useState("");
  const [deliveryStatus, setDeliveryStatus] = useState("Assigned");
  const [savingDelivery, setSavingDelivery] = useState(false);

  useEffect(() => {
    async function loadOrder() {
      const token = localStorage.getItem("admin_token");

      if (!token) {
        router.push("/admin/login");
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/admin/orders/${orderId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
            },
          }
        );

        if (response.status === 401) {
          localStorage.removeItem("admin_token");
          router.push("/admin/login");
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load order.");
        }

        const result = data.data ?? data.order ?? data;

        setOrder(result);
        setSelectedStatus(result.status || "Pending");

        setDeliveryPersonName(result.delivery_person_name || "");
        setDeliveryPersonPhone(result.delivery_person_phone || "");
        setDeliveryStatus(result.delivery_status || "Assigned");

      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load order."
        );
      } finally {
        setLoading(false);
      }
    }

    if (orderId) loadOrder();
  }, [orderId, router]);

  // Update order status
  async function updateStatus() {
    if (!order) return;

    const token = localStorage.getItem("admin_token");

    if (!token) {
      router.push("/admin/login");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/admin/orders/${orderId}/status`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status: selectedStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update status.");
      }

      setOrder({ ...order, status: selectedStatus });
      alert("Order status updated successfully.");

    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update status."
      );
    } finally {
      setSaving(false);
    }
  }

  // Assign delivery person
  async function assignDeliveryPerson() {
    if (!order) return;

    if (!deliveryPersonName.trim() || !deliveryPersonPhone.trim()) {
      setError("Please enter the delivery person's name and contact number.");
      return;
    }

    if (!/^[0-9]{10}$/.test(deliveryPersonPhone)) {
      setError("Please enter a valid 10-digit delivery person contact number.");
      return;
    }

    const token = localStorage.getItem("admin_token");

    if (!token) {
      router.push("/admin/login");
      return;
    }

    setSavingDelivery(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/admin/orders/${orderId}/delivery-assignment`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            delivery_person_name: deliveryPersonName,
            delivery_person_phone: deliveryPersonPhone,
            delivery_status: deliveryStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (data.errors) {
          const validationMessages = Object.values(data.errors)
            .flat()
            .join(" ");
          throw new Error(validationMessages);
        }

        throw new Error(
          data.message || "Unable to assign delivery person."
        );
      }

      setOrder({
        ...order,
        delivery_person_name: deliveryPersonName,
        delivery_person_phone: deliveryPersonPhone,
        delivery_status: deliveryStatus,
      });

      alert("Delivery person assigned successfully.");

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to assign delivery person."
      );
    } finally {
      setSavingDelivery(false);
    }
  }

  if (loading) {
    return (
      <div className="p-10 text-center text-gray-600">
        Loading order details...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-8">
        <p className="text-red-600">
          {error || "Order not found."}
        </p>

        <button
          onClick={() => router.push("/admin/orders")}
          className="mt-5 font-semibold text-[#8B5E3C]"
        >
          Back to Manage Orders
        </button>
      </div>
    );
  }

  const items = order.items || order.order_items || [];

  // Support both Laravel snake_case and camelCase JSON keys
  const cakeCustomizations =
    order.cakeCustomizations ||
    order.cake_customizations ||
    [];

  const isCustomCakeOrder = order.order_type === "custom_cake";

  const calculatedSubtotal = items.reduce((sum, item) => {
    const itemTotal =
      item.subtotal !== undefined
        ? Number(item.subtotal)
        : Number(item.quantity || 0) * Number(item.unit_price || 0);

    return sum + itemTotal;
  }, 0);

  const subtotal =
    order.subtotal !== undefined
      ? Number(order.subtotal)
      : calculatedSubtotal;

  const deliveryFee =
    order.delivery_fee !== undefined
      ? Number(order.delivery_fee)
      : null;

  const specialRequirements = [
    order.special_requirements || order.notes,
    ...items.map((item) => item.special_instructions),
  ]
    .filter(Boolean)
    .join("\n");

  const isDeliveryOrder =
    order.order_type === "delivery" ||
    order.delivery_method?.toLowerCase().includes("delivery");

  const deliveryMethod =
    order.delivery_method ||
    (order.order_type === "delivery"
      ? "Home Delivery"
      : order.order_type === "pickup"
        ? "Store Pickup"
        : order.order_type === "custom_cake"
          ? "Custom Cake Request"
          : "Not provided");

  const deliveryDate = order.delivery_date || order.pickup_date;

  return (
    <div className="w-full bg-white text-black opacity-100 [filter:none]">

      {/* Page Heading */}
      <div className="mb-8">
        <button
          onClick={() => router.push("/admin/orders")}
          className="mb-5 text-sm font-semibold text-[#8B5E3C] hover:underline"
        >
          ← Back to Manage Orders
        </button>

        <h1 className="text-[32px] font-bold">
          Order Details
        </h1>
      </div>

      {error && (
        <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Customer Information / Order Information */}
      <div className="mb-7 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">

        {/* Customer Information */}
        <section className="min-w-0 rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="mb-6 text-xl font-bold">
            Customer Information
          </h2>

          <div className="space-y-5">
            <div>
              <p className="mb-2 text-sm text-gray-500">Customer Name</p>
              <p className="font-semibold">
                {order.customer_name || "Not provided"}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-gray-500">Phone</p>
              <p className="font-semibold">
                {order.customer_phone || "Not provided"}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-gray-500">Email</p>
              <p className="font-semibold">
                {order.customer_email || "Not provided"}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-gray-500">Address</p>
              <p className="font-semibold">
                {order.delivery_address || "Not provided"}
              </p>
            </div>
          </div>
        </section>

        {/* Order Information */}
        <section className="min-w-0 rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="mb-6 text-xl font-bold">
            Order Information
          </h2>

          <div className="space-y-5">
            <div>
              <p className="mb-2 text-sm text-gray-500">Order Number</p>
              <p className="font-semibold">
                {order.order_number || `#${order.id}`}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-gray-500">Order Date</p>
              <p className="font-semibold">
                {formatDate(order.created_at)}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-gray-500">Delivery Method</p>
              <p className="font-semibold">
                {deliveryMethod}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-gray-500">
                {order.order_type === "pickup"
                  ? "Pickup Date"
                  : order.order_type === "custom_cake"
                    ? "Requested Date"
                    : "Delivery Date"}
              </p>
              <p className="font-semibold">
                {isCustomCakeOrder && cakeCustomizations.length > 0
                  ? formatDate(cakeCustomizations[0].required_date)
                  : formatDate(deliveryDate)}
              </p>
            </div>

            <div>
              <p className="mb-2 text-sm text-gray-500">Payment</p>
              <p className="font-semibold">
                {order.payment_method || "Not provided"}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Delivery Assignment */}
      {isDeliveryOrder && (
        <section className="mb-7 rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="mb-6 text-xl font-bold">
            Delivery Assignment
          </h2>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Delivery Person Name
              </label>

              <input
                type="text"
                value={deliveryPersonName}
                onChange={(e) => setDeliveryPersonName(e.target.value)}
                placeholder="Enter delivery person's name"
                className="w-full rounded-md border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#8B5E3C]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Contact Number
              </label>

              <input
                type="tel"
                value={deliveryPersonPhone}
                onChange={(e) => {
                  const numbersOnly = e.target.value
                    .replace(/[^0-9]/g, "")
                    .slice(0, 10);

                  setDeliveryPersonPhone(numbersOnly);
                }}
                placeholder="Enter 10-digit contact number"
                inputMode="numeric"
                pattern="[0-9]{10}"
                maxLength={10}
                required
                className="w-full rounded-md border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#8B5E3C]"
              />

              <p className="mt-2 text-xs text-gray-500">
                Enter 10 digits only. Letters and symbols are not allowed.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Delivery Status
              </label>

              <select
                value={deliveryStatus}
                onChange={(e) => setDeliveryStatus(e.target.value)}
                className="w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#8B5E3C]"
              >
                {deliveryStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={assignDeliveryPerson}
                disabled={savingDelivery}
                className="w-full rounded-md bg-[#8B5E3C] px-7 py-3 text-sm font-semibold text-white hover:bg-[#734D30] disabled:opacity-50 md:w-auto"
              >
                {savingDelivery ? "Saving..." : "Assign Delivery Person"}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Ordered Products */}
      <section className="mb-7 rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-6 text-xl font-bold">
          Ordered Products
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-[#D9D9D9] text-black">
                <th className="px-5 py-4 font-bold">Product</th>
                <th className="px-5 py-4 font-bold">Qty</th>
                <th className="px-5 py-4 font-bold">Unit Price</th>
                <th className="px-5 py-4 text-right font-bold">Total</th>
              </tr>
            </thead>

            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-gray-500">
                    No ordered products found.
                  </td>
                </tr>
              ) : (
                items.map((item, index) => {
                  const unitPrice = Number(item.unit_price || 0);

                  const itemTotal =
                    item.subtotal !== undefined
                      ? Number(item.subtotal)
                      : unitPrice * Number(item.quantity || 0);

                  return (
                    <tr
                      key={item.id ?? index}
                      className="border-b border-gray-200"
                    >
                      <td className="px-5 py-5 font-semibold">
                        {item.product_name ||
                          item.product?.name ||
                          item.name ||
                          "Product"}
                      </td>

                      <td className="px-5 py-5">
                        {item.quantity}
                      </td>

                      <td className="px-5 py-5">
                        {money(unitPrice)}
                      </td>

                      <td className="px-5 py-5 text-right font-semibold">
                        {money(itemTotal)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Order Summary */}
        <div className="ml-auto mt-7 w-full max-w-sm space-y-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-semibold">{money(subtotal)}</span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Delivery</span>
            <span className="font-semibold">
              {deliveryFee === null
                ? "Not provided"
                : money(deliveryFee)}
            </span>
          </div>

          <div className="border-t border-gray-300 pt-4">
            <div className="flex justify-between text-lg font-bold">
              <span>TOTAL</span>
              <span>{money(order.total_amount)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Order Status */}
      <section className="mb-7 rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-5 text-xl font-bold">
          Order Status
        </h2>

        <div className="flex flex-wrap items-center gap-4">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full max-w-xs rounded-md border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#8B5E3C]"
          >
            <option value="Pending">Pending</option>
            <option value="In Kitchen">In Kitchen</option>
            <option value="Ready">Ready</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <button
            onClick={updateStatus}
            disabled={saving}
            className="rounded-md bg-[#8B5E3C] px-7 py-3 text-sm font-semibold text-white hover:bg-[#734D30] disabled:opacity-50"
          >
            {saving ? "Updating..." : "Update Status"}
          </button>
        </div>
      </section>

      {/* Existing Special Requirements section */}
      <section className="mb-7 rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-5 text-xl font-bold">
          Special Requirements
        </h2>

        {/* Custom Cake Details */}
        {cakeCustomizations.length > 0 && (
          <div className="mb-6 space-y-5">
            {cakeCustomizations.map((cake) => (
              <div
                key={cake.id}
                className="rounded-md bg-[#FFF8F0] p-5"
              >
                <h3 className="mb-5 text-lg font-bold text-[#8B5E3C]">
                  Custom Cake Request
                </h3>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  <div>
                    <p className="mb-1 text-sm text-gray-500">
                      Customer Name
                    </p>
                    <p className="font-semibold">
                      {cake.customer_name}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-sm text-gray-500">
                      Phone Number
                    </p>
                    <p className="font-semibold">
                      {cake.phone_number}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-sm text-gray-500">
                      Cake Type
                    </p>
                    <p className="font-semibold">
                      {cake.cake_type}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-sm text-gray-500">
                      Cake Size
                    </p>
                    <p className="font-semibold">
                      {cake.cake_size}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-sm text-gray-500">
                      Cake Flavour
                    </p>
                    <p className="font-semibold">
                      {cake.cake_flavour}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-sm text-gray-500">
                      Required Date
                    </p>
                    <p className="font-semibold">
                      {formatDate(cake.required_date)}
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <p className="mb-2 text-sm text-gray-500">
                    Cake Design Description
                  </p>

                  <p className="whitespace-pre-line rounded-md bg-white p-4 text-sm leading-7 text-gray-700">
                    {cake.design_description}
                  </p>
                </div>

                {cake.design_image && (
                  <div className="mt-5">
                    <p className="mb-3 text-sm font-semibold text-gray-600">
                      Uploaded Design Image
                    </p>

                    <a
                      href={`${BACKEND_URL}/storage/${cake.design_image}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src={`${BACKEND_URL}/storage/${cake.design_image}`}
                        alt="Customer cake design"
                        className="max-h-80 w-auto rounded-lg border border-gray-200 object-contain"
                      />
                    </a>

                    <p className="mt-2 text-xs text-gray-500">
                      Click the image to view it in full size.
                    </p>
                  </div>
                )}

                {cake.review_status && (
                  <div className="mt-5">
                    <p className="mb-1 text-sm text-gray-500">
                      Request Status
                    </p>
                    <p className="font-semibold">
                      {cake.review_status}
                    </p>
                  </div>
                )}

                {cake.admin_notes && (
                  <div className="mt-5">
                    <p className="mb-1 text-sm text-gray-500">
                      Admin Notes
                    </p>
                    <p className="whitespace-pre-line text-sm">
                      {cake.admin_notes}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Existing normal order requirements */}
        {specialRequirements && (
          <div className="min-h-[90px] whitespace-pre-line rounded-md bg-[#FFF8F0] p-5 text-sm leading-7 text-gray-700">
            {specialRequirements}
          </div>
        )}

        {!specialRequirements && cakeCustomizations.length === 0 && (
          <div className="min-h-[90px] whitespace-pre-line rounded-md bg-[#FFF8F0] p-5 text-sm leading-7 text-gray-700">
            No special requirements provided.
          </div>
        )}
      </section>
    </div>
  );
}

export default function OrderDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-gray-600">
          Loading order details...
        </div>
      }
    >
      <OrderDetailsContent />
    </Suspense>
  );
}
