
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/admin/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid username or password.");
      }

      if (!data.token) {
        throw new Error("Authentication token was not returned.");
      }

      localStorage.setItem("admin_token", data.token);
      router.push("/admin");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Login failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white p-8">

      {/* Main Split Container */}
      <div className="grid w-full max-w-5xl grid-cols-1 gap-6 md:grid-cols-2">

        {/* Left Column - Bread Image */}
        <div className="overflow-hidden rounded-xl">
          <img
            src="/figma/admin/mohamed-hassouna-N4gtuEZ5gWc-unsplash.jpg"
            alt="Freshly baked artisan bread"
            className="h-[540px] w-full rounded-xl object-cover"
          />
        </div>

        {/* Right Column - Login Form */}
        <div className="flex flex-col items-center justify-center rounded-xl bg-[#FFF8F0] px-8 py-14 text-center sm:px-12">

          {/* Bakery Logo */}
          <img
            src="/figma/admin/logo.png"
            alt="Sithumina Bakery Logo"
            className="mb-4 h-24 w-24 object-contain"
          />

          {/* Heading */}
          <h1 className="text-2xl font-bold text-[#111111]">
            Admin Login
          </h1>

          <p className="mb-8 mt-2 text-xs font-semibold text-[#6B6B6B]">
            Access the bakery management panel
          </p>

          {/* Login Form */}
          <form
            onSubmit={handleLogin}
            className="flex w-full flex-col items-center"
          >

            {/* Username */}
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter username"
              autoComplete="username"
              aria-label="Username"
              className="mb-4 h-[46px] w-full max-w-72 rounded-md bg-[#D9D9D9] px-4 py-2.5 text-center text-sm text-[#111111] outline-none placeholder:text-[#777777] focus:ring-2 focus:ring-[#8B5E3C]"
            />

            {/* Password */}
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
              aria-label="Password"
              className="mb-6 h-[46px] w-full max-w-72 rounded-md bg-[#D9D9D9] px-4 py-2.5 text-center text-sm text-[#111111] outline-none placeholder:text-[#777777] focus:ring-2 focus:ring-[#8B5E3C]"
            />

            {/* Error Message */}
            {error && (
              <p className="mb-4 w-full max-w-72 text-sm text-red-600">
                {error}
              </p>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-36 rounded-lg bg-[#8B5E3C] py-2.5 font-semibold text-white transition hover:bg-[#734D30] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Logging in..." : "Login"}
            </button>

          </form>
        </div>
      </div>
    </main>
  );
}
