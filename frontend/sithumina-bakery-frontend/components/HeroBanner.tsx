
'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';

const slides = [
  { title: 'Freshly Baked Happiness', lines: ['Delicious cakes,', 'pastries & sweets made fresh for you.'] },
  { title: 'Cakes for Every Celebration', lines: ['Birthdays, weddings,', 'and everything in between.'] },
  { title: 'Warm Pastries Every Morning', lines: ['Croissants, danish and puff pastries,', 'straight from the oven.'] },
  { title: 'Sweet Treats, Just for You', lines: ['Cupcakes, donuts and pancakes', 'to brighten your day.'] },
];

export default function HeroBanner() {
  const [active, setActive] = useState(0);
  const s = slides[active];

  // Automatically change slide every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, 7000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="bg-[#fff5ea] px-6 pb-4 pt-5 md:px-14">
      <h1 className="text-3xl font-bold text-[#2b1a10] md:text-4xl">{s.title}</h1>

      <p className="mt-1 text-base font-bold leading-snug text-[#2b1a10] md:text-lg">
        {s.lines[0]}
        <br />
        {s.lines[1]}
      </p>

      <Link
        href="/products"
        className="mt-4 inline-block rounded-md bg-[#8b5e3c] px-8 py-2.5 text-sm font-bold text-white hover:bg-[#744c2f]"
      >
        Order Now
      </Link>

      <div className="mt-2 flex justify-center gap-5">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            aria-label={`Slide ${i + 1}`}
            className={`h-3.5 w-3.5 rounded-full border border-[#8b5e3c] ${i === active ? 'bg-[#8b5e3c]' : 'bg-white'}`}
          />
        ))}
      </div>
    </section>
  );
}
