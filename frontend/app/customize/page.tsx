
"use client";

import { FormEvent, useEffect, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function CustomizeCakePage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [today, setToday] = useState("");

  useEffect(() => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    setToday(`${year}-${month}-${day}`);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    // Validate phone number before submitting
    const phoneNumber = String(
      formData.get("phone_number") || ""
    );

    if (!/^[0-9]{10}$/.test(phoneNumber)) {
      setMessage("Please enter a valid 10-digit phone number.");
      setMessageType("error");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/cake-customizations`,
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to submit your cake request."
        );
      }

      setMessage("Your cake request has been submitted successfully!");
      setMessageType("success");
      form.reset();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  const inputStyle =
    "w-full rounded-md border border-[#E5D8CE] bg-white px-4 py-3 text-sm text-[#333333] outline-none transition focus:border-[#82593B] focus:ring-1 focus:ring-[#82593B]";

  const labelStyle = "mb-2 block text-sm font-semibold text-[#333333]";

  return (
    <div className="min-h-screen bg-white text-[#222222]">

      {/* Hero Section */}
      <section className="bg-[#FBF1E6] px-5 py-14 text-center md:py-16">
        <p className="mb-3 text-sm font-semibold tracking-widest text-[#82593B]">
          MADE JUST FOR YOU
        </p>

        <h1 className="mb-4 text-3xl font-bold text-[#82593B] md:text-4xl">
          Customize Your Cake
        </h1>

        <p className="mx-auto max-w-2xl text-sm leading-7 text-[#6E6E6E] md:text-base">
          Make your special moments sweeter with a cake designed
          especially for you. Share your ideas with us and let our
          bakery create something wonderful.
        </p>
      </section>

      {/* Main Content */}
      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 py-12 md:grid-cols-2 md:gap-14 md:py-16">

        {/* Left Column */}
        <div>
          <div className="rounded-xl bg-[#F2E3D5] p-6">
            <img
              src="/customize-cake-1.png"
              alt="Customized Sithumina Bakery Cake"
              className="h-[320px] w-full rounded-lg object-contain md:h-[390px]"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          </div>

          <div className="mt-8">
            <h2 className="mb-3 text-2xl font-bold text-[#82593B]">
              Your Idea, Our Creation!
            </h2>

            <p className="max-w-lg text-sm leading-7 text-[#6E6E6E]">
              Whether it is a birthday, wedding, anniversary or any
              special celebration, we are here to bring your cake
              ideas to life.
            </p>
          </div>
        </div>

        {/* Right Column */}
        <div>
          <div className="rounded-xl border border-[#EAEAEA] bg-white p-6 shadow-sm md:p-8">
            <h2 className="mb-7 text-2xl font-bold text-[#82593B]">
              Cake Request Form
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Customer Name */}
              <div>
                <label className={labelStyle}>
                  Customer Name *
                </label>

                <input
                  type="text"
                  name="customer_name"
                  placeholder="Enter your full name"
                  className={inputStyle}
                  required
                />
              </div>

              {/* Phone Number - Numbers Only */}
              <div>
                <label className={labelStyle}>
                  Phone Number *
                </label>

                <input
                  type="tel"
                  name="phone_number"
                  placeholder="Enter your 10-digit phone number"
                  className={inputStyle}
                  inputMode="numeric"
                  pattern="[0-9]{10}"
                  maxLength={10}
                  required
                  onChange={(event) => {
                    const numbersOnly = event.currentTarget.value
                      .replace(/[^0-9]/g, "")
                      .slice(0, 10);

                    event.currentTarget.value = numbersOnly;
                  }}
                />

                <p className="mt-2 text-xs text-[#6E6E6E]">
                  Enter 10 digits only. Letters and symbols are not allowed.
                </p>
              </div>

              {/* Cake Type */}
              <div>
                <label className={labelStyle}>Cake Type *</label>

                <select
                  name="cake_type"
                  className={inputStyle}
                  required
                  defaultValue=""
                >
                  <option value="" disabled>
                    Select cake type
                  </option>

                  <option value="Birthday Cake">Birthday Cake</option>
                  <option value="Wedding Cake">Wedding Cake</option>
                  <option value="Anniversary Cake">Anniversary Cake</option>
                  <option value="Chocolate Cake">Chocolate Cake</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Cake Size */}
              <div>
                <label className={labelStyle}>Cake Size *</label>

                <select
                  name="cake_size"
                  className={inputStyle}
                  required
                  defaultValue=""
                >
                  <option value="" disabled>
                    Select cake size
                  </option>

                  <option value="1 lb">1 lb</option>
                  <option value="2 lb">2 lb</option>
                  <option value="3 lb">3 lb</option>
                  <option value="4 lb">4 lb</option>
                  <option value="5 lb">5 lb</option>
                  <option value="Custom Size">Custom Size</option>
                </select>
              </div>

              {/* Cake Flavour */}
              <div>
                <label className={labelStyle}>Cake Flavour *</label>

                <select
                  name="cake_flavour"
                  className={inputStyle}
                  required
                  defaultValue=""
                >
                  <option value="" disabled>
                    Select cake flavour
                  </option>

                  <option value="Chocolate">Chocolate</option>
                  <option value="Vanilla">Vanilla</option>
                  <option value="Ribbon">Ribbon</option>
                  <option value="Butter">Butter</option>
                  <option value="Red Velvet">Red Velvet</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Required Date */}
              <div>
                <label className={labelStyle}>Required Date *</label>

                <input
                  type="date"
                  name="required_date"
                  min={today || undefined}
                  className={inputStyle}
                  required
                />
              </div>

              {/* Cake Design Description */}
              <div>
                <label className={labelStyle}>
                  Describe your Cake Design *
                </label>

                <textarea
                  name="design_description"
                  rows={4}
                  placeholder="Describe your preferred cake design, colours, decorations and any special requirements..."
                  className={inputStyle}
                  required
                />
              </div>

              {/* Design Image Upload */}
              <div>
                <label className={labelStyle}>
                  Upload Design Image (optional)
                </label>

                <input
                  type="file"
                  name="design_image"
                  accept="image/jpeg,image/png,image/webp"
                  className={`${inputStyle} file:mr-4 file:rounded-md file:border-0 file:bg-[#F2E3D5] file:px-3 file:py-2 file:text-sm file:font-semibold file:text-[#82593B]`}
                />

                <p className="mt-2 text-xs text-[#6E6E6E]">
                  Upload a reference image of your preferred cake design.
                </p>
              </div>

              {/* Success or Error Message */}
              {message && (
                <p
                  role="status"
                  aria-live="polite"
                  className={`rounded-md p-3 text-sm ${
                    messageType === "success"
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {message}
                </p>
              )}

              {/* Submit Button */}
              <div className="flex justify-center pt-3 md:justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-md bg-[#82593B] px-8 py-3 text-sm font-semibold text-white transition hover:bg-[#68452F] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Submitting..." : "Submit Cake Request"}
                </button>
              </div>

              <p className="text-center text-xs leading-6 text-[#6E6E6E]">
                Our bakery team will contact you to confirm your cake
                design, availability and final price.
              </p>

            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
