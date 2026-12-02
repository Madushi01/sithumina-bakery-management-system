<<<<<<< HEAD:frontend/sithumina-bakery-frontend/app/layout.tsx
import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
=======
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "../context/CartContext";
>>>>>>> 539bbfe39a61f2e47537df592d1bef44f8d81f3d:frontend/sithumina-bakery-frontend/app/layout.jsx

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

<<<<<<< HEAD:frontend/sithumina-bakery-frontend/app/layout.tsx
export const metadata: Metadata = {
  title: 'Sithumina Bakery',
  description: 'Freshly baked cakes, pastries & sweets in Galle, Sri Lanka.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${poppins.className} flex min-h-screen flex-col bg-white`}>
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
=======
export const metadata = {
  title: "Sithumina Bakery",
  description: "Online Bakery Ordering System",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <CartProvider>{children}</CartProvider>
>>>>>>> 539bbfe39a61f2e47537df592d1bef44f8d81f3d:frontend/sithumina-bakery-frontend/app/layout.jsx
      </body>
    </html>
  );
}