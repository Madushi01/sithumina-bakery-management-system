'use client';

import { useState } from 'react';
import { FaClock, FaMapMarkerAlt, FaPhoneAlt, FaWhatsapp } from 'react-icons/fa';

const infoCards = [
  { icon: FaMapMarkerAlt, title: 'Location', lines: ['No.566, Akuressa Road,', 'Nugaduwa, Galle,', 'Sri Lanka'], align: 'text-left' },
  { icon: FaPhoneAlt, title: 'Phone Number', lines: ['+94 7765538487'], align: 'text-center' },
  { icon: FaClock, title: 'Opening Hours', lines: ['7:00 AM – 9:00 PM'], align: 'text-center' },
];

const fields = [
  { name: 'fullName', label: 'Full Name', type: 'text' },
  { name: 'email', label: 'Email Address', type: 'email' },
  { name: 'phone', label: 'Phone Number', type: 'tel' },
  { name: 'subject', label: 'Subject', type: 'text' },
];

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // TODO: send the form data to the backend (Laravel API)
    setSent(true);
    e.currentTarget.reset();
  }

  return (
    <>
      <section className="bg-[#fff5ea] px-6 pb-8 pt-3 text-center">
        <h1 className="text-3xl font-bold text-[#8b5e3c]">Contact</h1>
        <p className="mt-2 text-xs font-bold">“We would love to hear from you. Get in touch with Sithumina Bakery.”</p>
      </section>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-2">
        {/* left column */}
        <div>
          <h2 className="mb-4 text-center text-base font-bold text-[#8b5e3c]">Get in Touch</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {infoCards.map(({ icon: Icon, title, lines, align }) => (
              <div key={title} className="rounded-lg border-2 border-black bg-[#fff5ea] p-3">
                <h3 className="flex items-center gap-1.5 text-base font-bold">
                  <Icon className="text-[#8b5e3c]" /> {title}
                </h3>
                <div className={`mt-1 text-xs font-bold ${align}`}>
                  {lines.map((l) => <p key={l}>{l}</p>)}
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
                <FaWhatsapp className="text-[#8b5e3c]" /> Whatsapp
              </h3>
              <p className="mt-1 text-xs font-bold">Contact us through WhatsApp</p>
            </a>
          </div>

          <h3 className="mb-2 mt-6 text-sm font-bold text-[#8b5e3c]">Find Our Bakery</h3>
          <a
            href="https://www.google.com/maps/search/?api=1&query=Sithumina+Bakery+Nugaduwa+Galle"
            target="_blank"
            rel="noreferrer"
            className="block w-full max-w-xs rounded border border-gray-500 p-4 hover:bg-gray-50"
          >
            <FaMapMarkerAlt className="text-4xl text-red-600" />
            <p className="mt-2 text-sm font-bold">No.566, Akuressa Road, Nugaduwa, Galle, Sri Lanka</p>
          </a>
        </div>

        {/* right column: form */}
        <div>
          <form onSubmit={handleSubmit} className="rounded-lg border border-gray-400 p-5">
            <h2 className="mb-4 text-center text-sm font-bold">Fill this form</h2>
            <div className="mx-auto max-w-sm space-y-3">
              {fields.map((f) => (
                <input
                  key={f.name}
                  name={f.name}
                  type={f.type}
                  placeholder={f.label}
                  required={f.name !== 'phone'}
                  className="w-full rounded bg-[#f3f3f3] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#8b5e3c]"
                />
              ))}
              <textarea
                name="message"
                placeholder="Message"
                rows={4}
                required
                className="w-full resize-none rounded bg-[#f3f3f3] px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#8b5e3c]"
              />
            </div>
            <div className="mt-4 text-center">
              <button type="submit" className="rounded-md bg-[#8b5e3c] px-5 py-2 text-sm font-semibold text-white hover:bg-[#744c2f]">
                Send Message
              </button>
              {sent && <p role="status" className="mt-2 text-xs font-semibold text-green-700">Thanks! We received your message.</p>}
            </div>
          </form>
        </div>
      </div>
    </>
  );
}