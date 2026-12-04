
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FaSearch, FaShoppingCart } from "react-icons/fa";

const API_URL = "http://127.0.0.1:8000/api";

const links = [
  { href: "/home", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    const checkCustomerLogin = () => {
      const token = localStorage.getItem("customer_token");
      setIsLoggedIn(!!token);
    };

    checkCustomerLogin();
  }, [pathname]);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const search = searchText.trim();

    if (!search) return;

    router.push(`/products?search=${encodeURIComponent(search)}`);
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    const token = localStorage.getItem("customer_token");

    try {
      if (token) {
        await fetch(`${API_URL}/customer/logout`, {
          method: "POST",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
      }
    } catch (error) {
      console.error("Logout request failed:", error);
    } finally {
      localStorage.removeItem("customer_token");
      localStorage.removeItem("customer_user");

      setIsLoggedIn(false);
      setIsLoggingOut(false);

      router.push("/login");
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#f1e4d6] bg-white">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-2 md:px-6">

        {/* Logo */}
        <Link href="/home" className="flex items-center gap-3">
          <img
            src="/product/Bakery Logo.jpeg"
            alt="Sithumina Bakery"
            className="h-11 w-11 rounded bg-[#fff5ea] object-contain"
          />

          <span className="text-2xl font-semibold text-[#8b5e3c]">
            Sithumina
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="ml-6 hidden items-center gap-7 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-[15px] font-semibold transition-colors hover:text-[#8b5e3c] ${
                isActive(link.href)
                  ? "text-[#8b5e3c] underline decoration-1 underline-offset-4"
                  : "text-black"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right Side */}
        <div className="ml-auto flex items-center gap-3 sm:gap-4">

          {/* Search */}
          {pathname === "/home" && (
            <form
              onSubmit={handleSearch}
              className="hidden items-center gap-2 rounded-full bg-[#f2f2f2] px-3 py-1.5 sm:flex"
            >
              <FaSearch className="text-sm text-gray-600" />

              <input
                type="search"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search"
                aria-label="Search products"
                className="w-36 bg-transparent text-sm font-semibold outline-none placeholder:text-black"
              />
            </form>
          )}

          {/* Cart */}
          <Link
            href="/cart"
            aria-label="Cart"
            className="text-xl text-gray-600 hover:text-[#8b5e3c]"
          >
            <FaShoppingCart />
          </Link>

          {/* Logged-in Customer */}
          {isLoggedIn && pathname === "/my-orders" && (
            <>
              <Link
                href="/my-orders"
                className="whitespace-nowrap rounded-md border border-[#8b5e3c] px-3 py-1.5 text-sm font-semibold text-[#8b5e3c] transition hover:bg-[#fbf1e6] sm:px-4"
              >
                My Account
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="whitespace-nowrap rounded-md bg-[#8b5e3c] px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-[#744c2f] disabled:opacity-60 sm:px-4"
              >
                {isLoggingOut ? "Logging out..." : "Logout"}
              </button>
            </>
          )}

          {/* Login */}
          {!isLoggedIn && (
            <Link
              href="/login"
              className="whitespace-nowrap rounded-md bg-[#8b5e3c] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[#744c2f]"
            >
              Login
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav className="flex justify-around border-t border-[#f1e4d6] py-2 md:hidden">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`text-sm font-semibold ${
              isActive(link.href)
                ? "text-[#8b5e3c] underline underline-offset-4"
                : "text-black"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
