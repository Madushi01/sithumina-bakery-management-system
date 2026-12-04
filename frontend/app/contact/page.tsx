
'use client';

import { useState } from 'react';
import {
  FaClock,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaWhatsapp,
  FaStar,
} from 'react-icons/fa';

const infoCards = [
  {
    icon: FaMapMarkerAlt,
    title: 'Location',
    lines: ['No.566, Akuressa Road,', 'Nugaduwa, Galle,', 'Sri Lanka'],
    align: 'text-left',
  },
  {
    icon: FaPhoneAlt,
    title: 'Phone Number',
    lines: ['+94 7765538487'],
    align: 'text-center',
  },
  {
    icon: FaClock,
    title: 'Opening Hours',
    lines: ['7:00 AM - 9:00 PM'],
    align: 'text-center',
  },
];

export default function ContactPage() {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMessage('');
    setError('');

    if (rating < 1 || rating > 5) {
      setError('Please select a rating from 1 to 5 stars.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          customer_name: customerName,
          customer_email: customerEmail || null,
          rating,
          comment,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.errors) {
          throw new Error(
            Object.values(data.errors).flat().join(' ')
          );
        }

        throw new Error(data.message || 'Unable to submit feedback.');
      }

      setMessage('Thank you! Your feedback has been submitted successfully.');

      setCustomerName('');
      setCustomerEmail('');
      setRating(0);
      setComment('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <section className="bg-[#fff5ea] px-6 pb-8 pt-3 text-center">
        <h1 className="text-3xl font-bold text-[#8b5e3c]">
          Contact
        </h1>

        <p className="mt-2 text-xs font-bold">
          We would love to hear from you. Get in touch with Sithumina Bakery.
        </p>
      </section>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-2">

        {/* Bakery information */}
        <div>
          <h2 className="mb-4 text-center text-base font-bold text-[#8b5e3c]">
            Get in Touch
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            {infoCards.map(({ icon: Icon, title, lines, align }) => (
              <div
                key={title}
                className="rounded-lg border-2 border-black bg-[#fff5ea] p-3"
              >
                <h3 className="flex items-center gap-1.5 text-base font-bold">
                  <Icon className="text-[#8b5e3c]" />
                  {title}
                </h3>

                <div className={`mt-1 text-xs font-bold ${align}`}>
                  {lines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </div>
            ))}

            <a
              href="https://wa.me/94776538487"
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border-2 border-black bg-[#fff5ea] p-3 hover:bg-[#fbe9d6]"
            >
              <h3 className="flex items-center gap-1.5 text-base font-bold">
                <FaWhatsapp className="text-[#8b5e3c]" />
                WhatsApp
              </h3>

              <p className="mt-1 text-xs font-bold">
                Contact us through WhatsApp
              </p>
            </a>
          </div>

          <h3 className="mb-2 mt-6 text-sm font-bold text-[#8b5e3c]">
            Find Our Bakery
          </h3>

          <a
            href="https://www.google.com/maps/search/?api=1&query=Sithumina+Bakery+Nugaduwa+Galle"
            target="_blank"
            rel="noreferrer"
            className="block w-full max-w-xs rounded border border-gray-500 p-4 hover:bg-gray-50"
          >
            <FaMapMarkerAlt className="text-4xl text-red-600" />

            <p className="mt-2 text-sm font-bold">
              No.566, Akuressa Road, Nugaduwa, Galle, Sri Lanka
            </p>
          </a>
        </div>

        {/* Customer feedback form */}
        <div>
          <form
            onSubmit={handleSubmit}
            className="rounded-lg border border-gray-400 p-5"
          >
            <h2 className="mb-2 text-center text-lg font-bold text-[#8b5e3c]">
              Customer Feedback
            </h2>

            <p className="mb-5 text-center text-xs text-gray-600">
              Share your experience with Sithumina Bakery.
            </p>

            <div className="mx-auto max-w-sm space-y-4">

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Full Name
                </label>

                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your name"
                  required
                  maxLength={255}
                  className="w-full rounded bg-[#f3f3f3] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#8b5e3c]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Email Address (Optional)
                </label>

                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="Enter your email"
                  maxLength={255}
                  className="w-full rounded bg-[#f3f3f3] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#8b5e3c]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Your Rating
                </label>

                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} out of 5 stars`}
                      aria-pressed={rating === star}
                      className="text-2xl transition hover:scale-110"
                    >
                      <FaStar
                        className={
                          star <= rating
                            ? 'text-yellow-400'
                            : 'text-gray-300'
                        }
                      />
                    </button>
                  ))}

                  <span className="ml-2 text-sm text-gray-600">
                    {rating > 0 ? `${rating}/5` : 'Select stars'}
                  </span>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold">
                  Your Feedback
                </label>

                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Write your experience here..."
                  rows={4}
                  required
                  maxLength={5000}
                  className="w-full resize-none rounded bg-[#f3f3f3] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#8b5e3c]"
                />
              </div>
            </div>

            <div className="mt-5 text-center">
              <button
                type="submit"
                disabled={loading}
                className="rounded-md bg-[#8b5e3c] px-6 py-2 text-sm font-semibold text-white hover:bg-[#744c2f] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Submitting...' : 'Submit Feedback'}
              </button>

              {message && (
                <p role="status" className="mt-3 text-sm font-semibold text-green-700">
                  {message}
                </p>
              )}

              {error && (
                <p role="alert" className="mt-3 text-sm font-semibold text-red-600">
                  {error}
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
