'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { useCart } from '@/context/CartContext';

export type Item = { id: string; name: string; price: number; image: string };

type CartContextValue = {
  addToCart?: (item: {
    id: string;
    name: string;
    price: number;
    image: string;
    quantity?: number;
  }) => void;
};

export default function ProductRow({
  title,
  href,
  items,
}: {
  title: string;
  href: string;
  items: Item[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { addToCart } = (useCart() || {}) as CartContextValue;

  const scroll = (dir: 1 | -1) =>
    ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: 'smooth' });

  return (
    <section className="mx-auto mb-5 max-w-7xl px-3">
      <div className="mb-1 flex items-end justify-between px-8">
        <h3 className="text-sm font-bold">{title}</h3>
        <Link href={href} className="text-[11px] font-bold hover:text-[#8b5e3c]">
          View all
        </Link>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => scroll(-1)}
          aria-label={`Previous ${title}`}
          className="p-1 text-lg"
        >
          <FaChevronLeft />
        </button>

        <div
          ref={ref}
          className="flex flex-1 snap-x justify-between gap-5 overflow-x-auto scroll-smooth px-1 pb-3 pt-1 [scrollbar-width:none]"
        >
          {items.map((p) => (
            <article
              key={p.id}
              className="w-40 shrink-0 snap-start rounded-xl border border-gray-200 bg-white p-2 text-center shadow-md sm:w-48 lg:w-[22%]"
            >
              <Link href={`/products/${p.id}`} className="block">
                <div className="flex h-24 items-center justify-center rounded-lg bg-[#fff5ea]">
                  <img
                    src={p.image}
                    alt={p.name}
                    onError={(e) => (e.currentTarget.style.visibility = 'hidden')}
                    className="h-20 w-24 rounded-md object-cover"
                  />
                </div>
                <h4 className="mt-2 text-xs font-bold hover:text-[#8b5e3c]">{p.name}</h4>
              </Link>

              <p className="text-[11px] font-bold">Rs. {p.price.toLocaleString()}</p>

              <button
                type="button"
                onClick={() =>
                  addToCart?.({
                    id: p.id,
                    name: p.name,
                    price: p.price,
                    image: p.image,
                    quantity: 1,
                  })
                }
                className="mt-1 w-[75%] rounded bg-[#8b5e3c] py-1 text-[10px] font-bold text-white hover:bg-[#744c2f]"
              >
                Add to Cart
              </button>
            </article>
          ))}
        </div>

        <button
          type="button"
          onClick={() => scroll(1)}
          aria-label={`Next ${title}`}
          className="p-1 text-lg"
        >
          <FaChevronRight />
        </button>
      </div>
    </section>
  );
}
