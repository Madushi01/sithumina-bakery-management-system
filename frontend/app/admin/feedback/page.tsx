
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

interface FeedbackItem {
  id: number;
  customer_name?: string;
  customer_email?: string;
  rating?: number;
  comment?: string;
  message?: string;
  created_at?: string;
}

const API_URL = "http://127.0.0.1:8000/api";

export default function AdminFeedbackPage() {
  const router = useRouter();

  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedFeedback, setSelectedFeedback] =
    useState<FeedbackItem | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");

    if (!token) {
      router.push("/admin/login");
      return;
    }

    async function loadFeedback() {
      try {
        const res = await fetch(`${API_URL}/admin/feedback`, {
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
          throw new Error(
            data.message || "Failed to load customer feedback."
          );
        }

        const feedbackData = Array.isArray(data)
          ? data
          : Array.isArray(data.data)
          ? data.data
          : Array.isArray(data.feedback)
          ? data.feedback
          : [];

        setFeedbackList(feedbackData);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Error loading feedback."
        );
      } finally {
        setLoading(false);
      }
    }

    loadFeedback();
  }, [router]);

  const filteredFeedback = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return feedbackList;

    return feedbackList.filter((item) => {
      const customer = item.customer_name || "";
      const email = item.customer_email || "";
      const comment = item.comment || item.message || "";

      return (
        customer.toLowerCase().includes(keyword) ||
        email.toLowerCase().includes(keyword) ||
        comment.toLowerCase().includes(keyword)
      );
    });
  }, [feedbackList, search]);

  function formatDate(date?: string) {
    if (!date) return "Not provided";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center bg-white">
        <p className="text-sm text-gray-600">
          Loading customer feedback...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Page Heading */}
      <div className="mb-8">
        <h1 className="text-[32px] font-bold text-[#111111]">
          Customer Feedback
        </h1>
      </div>

      {/* Search */}
      <div className="mb-8">
        <div className="flex h-[48px] w-full max-w-[520px] items-center gap-3 rounded-md bg-[#EFEFEF] px-4">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#6B6B6B"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Customer or keyword"
            className="w-full bg-transparent text-sm text-[#111111] outline-none placeholder:text-[#777777]"
          />
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-5 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Feedback Table */}
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[700px] border-collapse">
          <thead>
            <tr className="bg-[#D9D9D9] text-left">
              <th className="px-6 py-4 text-sm font-bold text-[#111111]">
                Customer
              </th>

              <th className="px-6 py-4 text-sm font-bold text-[#111111]">
                Feedback
              </th>

              <th className="px-6 py-4 text-sm font-bold text-[#111111]">
                Date
              </th>

              <th className="px-6 py-4 text-center text-sm font-bold text-[#111111]">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {filteredFeedback.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="border-b border-[#D1D5DB] px-6 py-10 text-center text-sm text-gray-500"
                >
                  {search
                    ? "No matching feedback found."
                    : "No feedback entries found yet."}
                </td>
              </tr>
            ) : (
              filteredFeedback.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-[#D1D5DB] hover:bg-[#FFF8F0]"
                >
                  <td className="px-6 py-5 text-sm font-semibold text-[#111111]">
                    {item.customer_name ||
                      item.customer_email ||
                      "Customer"}
                  </td>

                  <td className="max-w-[400px] px-6 py-5 text-sm text-[#333333]">
                    <p className="line-clamp-2">
                      {item.comment ||
                        item.message ||
                        "No comment provided."}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-6 py-5 text-sm text-[#333333]">
                    {formatDate(item.created_at)}
                  </td>

                  <td className="px-6 py-5 text-center">
                    <button
                      type="button"
                      onClick={() => setSelectedFeedback(item)}
                      className="rounded-md bg-[#8B5E3C] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#734D30]"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Feedback Details */}
      {selectedFeedback && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setSelectedFeedback(null)}
        >
          <div
            className="w-full max-w-[550px] rounded-lg bg-white p-7 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#111111]">
                Feedback Details
              </h2>

              <button
                type="button"
                onClick={() => setSelectedFeedback(null)}
                className="text-2xl leading-none text-gray-500 hover:text-black"
                aria-label="Close"
              >
                &times;
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <p className="mb-1 text-sm text-[#6B6B6B]">
                  Customer
                </p>
                <p className="text-sm font-semibold text-[#111111]">
                  {selectedFeedback.customer_name || "Not provided"}
                </p>
              </div>

              <div>
                <p className="mb-1 text-sm text-[#6B6B6B]">
                  Email
                </p>
                <p className="text-sm text-[#111111]">
                  {selectedFeedback.customer_email || "Not provided"}
                </p>
              </div>

              <div>
                <p className="mb-1 text-sm text-[#6B6B6B]">
                  Date
                </p>
                <p className="text-sm text-[#111111]">
                  {formatDate(selectedFeedback.created_at)}
                </p>
              </div>

              {selectedFeedback.rating !== undefined && (
                <div>
                  <p className="mb-1 text-sm text-[#6B6B6B]">
                    Rating
                  </p>
                  <p className="text-sm text-[#111111]">
                    {"⭐".repeat(
                      Math.max(
                        0,
                        Math.min(5, selectedFeedback.rating || 0)
                      )
                    )}{" "}
                    {selectedFeedback.rating}/5
                  </p>
                </div>
              )}

              <div>
                <p className="mb-2 text-sm text-[#6B6B6B]">
                  Feedback
                </p>
                <div className="rounded-md bg-[#FFF8F0] p-4 text-sm leading-6 text-[#333333]">
                  {selectedFeedback.comment ||
                    selectedFeedback.message ||
                    "No comment provided."}
                </div>
              </div>
            </div>

            <div className="mt-7 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedFeedback(null)}
                className="rounded-md bg-[#8B5E3C] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#734D30]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
