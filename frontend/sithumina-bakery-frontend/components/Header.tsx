'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaSearch, FaShoppingCart } from 'react-icons/fa';

const links = [
  { href: '/home', label: 'Home' },
  { href: '/products', label: 'Products' },
  { href: '/about', label: 'About Us' },
  { href: '/contact', label: 'Contact' },
];

export default function Header() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + '/');

  return (
    <header className="sticky top-0 z-50 border-b border-[#f1e4d6] bg-white">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-2 md:px-6">
        <Link href="/home" className="flex items-center gap-3">
          {/* put your logo at public/images/logo.png */}
          <img
            src="/product/Bakery Logo.jpeg"
            alt=""
            className="h-11 w-11 rounded bg-[#fff5ea] object-contain"
          />
          <span className="text-2xl font-semibold text-[#8b5e3c]">Sithumina</span>
        </Link>

        <nav className="ml-6 hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`text-[15px] font-semibold transition-colors hover:text-[#8b5e3c] ${
                isActive(l.href)
                  ? 'text-[#8b5e3c] underline decoration-1 underline-offset-4'
                  : 'text-black'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-4">
          {pathname === '/home' && (
            <label className="hidden items-center gap-2 rounded-full bg-[#f2f2f2] px-3 py-1.5 sm:flex">
              <FaSearch className="text-sm text-gray-600" />
              <input
                type="search"
                placeholder="Search"
                className="w-36 bg-transparent text-sm font-semibold outline-none placeholder:text-black"
              />
            </label>
          )}
          <Link href="/cart" aria-label="Cart" className="text-xl text-gray-600 hover:text-[#8b5e3c]">
            <FaShoppingCart />
          </Link>
          <Link
            href="/login"
            className="rounded-md bg-[#8b5e3c] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[#744c2f]"
          >
            Login
          </Link>
        </div>
      </div>

      <nav className="flex justify-around border-t border-[#f1e4d6] py-2 md:hidden">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`text-sm font-semibold ${isActive(l.href) ? 'text-[#8b5e3c] underline underline-offset-4' : 'text-black'}`}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}