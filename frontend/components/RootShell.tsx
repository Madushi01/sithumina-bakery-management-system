
"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import Header from "./Header";
import Footer from "./Footer";
import { CartProvider } from "../context/CartContext";

function RootShellContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const isAdminPage =
    pathname === "/admin" || pathname.startsWith("/admin/");

  // Admin pages use their own existing layout.
  if (isAdminPage) {
    return <>{children}</>;
  }

  // Customer pages use the customer website layout.
  return (
    <CartProvider>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </CartProvider>
  );
}

export default function RootShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <CartProvider>
          {children}
        </CartProvider>
      }
    >
      <RootShellContent>{children}</RootShellContent>
    </Suspense>
  );
}
