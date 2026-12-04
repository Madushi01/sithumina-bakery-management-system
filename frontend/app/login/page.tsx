
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const API_URL = "http://127.0.0.1:8000/api";

export default function CustomerLoginPage() {
  const router = useRouter();

  const [registerMode, setRegisterMode] = useState(false);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);

    const data: Record<string, string> = {
      email: String(formData.get("email") || "").trim(),
      password: String(formData.get("password") || ""),
    };

    if (registerMode) {
      data.name = String(formData.get("name") || "").trim();
      data.phone = String(formData.get("phone") || "").trim();
      data.password_confirmation = String(
        formData.get("password_confirmation") || ""
      );
    }

    try {
      const response = await fetch(
        `${API_URL}/customer/${registerMode ? "register" : "login"}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(data),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        const validationErrors = result.errors
          ? Object.values(result.errors).flat().join(" ")
          : "";

        throw new Error(
          validationErrors ||
            result.message ||
            "Something went wrong. Please try again."
        );
      }

      // Store customer authentication separately from admin authentication.
      localStorage.setItem("customer_token", result.token);
      localStorage.setItem(
        "customer_user",
        JSON.stringify(result.customer)
      );

      setIsError(false);
      setMessage(
        registerMode
          ? "Account created successfully!"
          : "Login successful!"
      );

      // Redirect customer to My Orders.
      setTimeout(() => {
        router.push("/my-orders");
        router.refresh();
      }, 700);
    } catch (error) {
      setIsError(true);
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to connect to the server."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="min-h-[958px] bg-[#FBF1E6] px-4 py-[72px]">
      <div className="mx-auto min-h-[790px] w-full max-w-[560px] rounded-[18px] bg-white px-6 py-10 shadow-sm sm:px-[65px] sm:py-[40px]">
        <h1 className="text-center text-[32px] font-bold text-[#82593B]">
          {registerMode ? "Create Account" : "Welcome Back!"}
        </h1>

        <p className="mt-2 text-center text-[16px] text-[#6E6E6E]">
          {registerMode
            ? "Create your account to manage your bakery orders"
            : "Log in to view and manage your bakery orders"}
        </p>

        <form onSubmit={handleSubmit} className="mt-[58px] space-y-0">
          {registerMode && (
            <>
              <label className="mb-2 block text-[15px] font-semibold text-[#222222]">
                Full Name
              </label>

              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                required
                autoComplete="name"
                className="mb-6 h-[54px] w-full rounded-lg bg-[#EFEFEF] px-5 text-sm outline-none focus:ring-2 focus:ring-[#82593B]"
              />

              <label className="mb-2 block text-[15px] font-semibold text-[#222222]">
                Phone Number
              </label>

              <input
                type="tel"
                name="phone"
                placeholder="Enter your phone number"
                required
                autoComplete="tel"
                className="mb-6 h-[54px] w-full rounded-lg bg-[#EFEFEF] px-5 text-sm outline-none focus:ring-2 focus:ring-[#82593B]"
              />
            </>
          )}

          <label className="mb-2 block text-[15px] font-semibold text-[#222222]">
            Email Address
          </label>

          <input
            type="email"
            name="email"
            placeholder="Enter your email address"
            required
            autoComplete="email"
            className="h-[54px] w-full rounded-lg bg-[#EFEFEF] px-5 text-sm text-[#222222] outline-none placeholder:text-[#6E6E6E] focus:ring-2 focus:ring-[#82593B]"
          />

          <label className="mb-2 mt-[25px] block text-[15px] font-semibold text-[#222222]">
            Password
          </label>

          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            required
            minLength={8}
            autoComplete={
              registerMode ? "new-password" : "current-password"
            }
            className="h-[54px] w-full rounded-lg bg-[#EFEFEF] px-5 text-sm text-[#222222] outline-none placeholder:text-[#6E6E6E] focus:ring-2 focus:ring-[#82593B]"
          />

          {registerMode && (
            <>
              <label className="mb-2 mt-6 block text-[15px] font-semibold text-[#222222]">
                Confirm Password
              </label>

              <input
                type="password"
                name="password_confirmation"
                placeholder="Confirm your password"
                required
                minLength={8}
                autoComplete="new-password"
                className="h-[54px] w-full rounded-lg bg-[#EFEFEF] px-5 text-sm outline-none focus:ring-2 focus:ring-[#82593B]"
              />
            </>
          )}

          {!registerMode && (
            <div className="mt-3 text-right">
              <button
                type="button"
                onClick={() => {
                  setIsError(false);
                  setMessage("Forgot password will be implemented later.");
                }}
                className="text-[13px] font-medium text-[#82593B] hover:underline"
              >
                Forgot Password?
              </button>
            </div>
          )}

          {message && (
            <p
              className={`mt-4 rounded-lg p-3 text-sm ${
                isError
                  ? "bg-red-50 text-red-700"
                  : "bg-[#F9EFE4] text-[#82593B]"
              }`}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="mt-[40px] h-[52px] w-full rounded-lg bg-[#82593B] text-[16px] font-semibold text-white transition hover:bg-[#734D30] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading
              ? "Please wait..."
              : registerMode
                ? "Create My Account"
                : "Login to My Account"}
          </button>
        </form>

        <div className="mt-[22px] text-center text-[13px] font-medium text-[#6E6E6E]">
          OR
        </div>

        <p className="mt-5 text-center text-[15px] text-[#222222]">
          {registerMode
            ? "Already have an account?"
            : "Don't have an account?"}{" "}
          <button
            type="button"
            onClick={() => {
              setRegisterMode(!registerMode);
              setMessage("");
              setIsError(false);
            }}
            className="font-semibold text-[#82593B] hover:underline"
          >
            {registerMode ? "Login here" : "Create an Account"}
          </button>
        </p>

        {!registerMode && (
          <div className="mt-[48px] rounded-[10px] bg-[#F9EFE4] px-6 py-5">
            <h2 className="text-[17px] font-semibold text-[#82593B]">
              New to Sithumina Bakery?
            </h2>

            <p className="mt-2 text-[14px] leading-6 text-[#6E6E6E]">
              Create an account to view your order history,
              track current orders and save your details.
            </p>
          </div>
        )}

        <div className="mt-8 text-center">
          <Link
            href="/products"
            className="text-sm font-medium text-[#82593B] hover:underline"
          >
            Continue as Guest
          </Link>
        </div>
      </div>
    </section>
  );
}
