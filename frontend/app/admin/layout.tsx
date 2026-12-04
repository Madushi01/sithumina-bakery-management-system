

"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";

function AdminLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (pathname === "/admin/login") return;

    const token = localStorage.getItem("admin_token");

    if (!token) {
      router.replace("/admin/login");
    }
  }, [pathname, router]);

  // Login page should not display the admin sidebar or header.
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const menuItems = [
    {
      name: "Dashboard",
      href: "/admin",
      icon: "/figma/admin/home.svg",
    },
    {
      name: "Manage Orders",
      href: "/admin/orders",
      icon: "/figma/admin/orders.svg",
    },
    {
      name: "Manage Products",
      href: "/admin/products",
      icon: "/figma/admin/products.svg",
    },
    {
      name: "Feedback",
      href: "/admin/feedback",
      icon: "/figma/admin/feedback.svg",
    },
  ];

  return (
    <div className="min-h-screen w-full bg-white">
      {/* HEADER */}
      <header className="relative z-10 flex h-[72px] w-full items-center justify-between border-b border-gray-200 bg-white px-8">
        <div className="flex items-center gap-3">
          <img
            src="/figma/admin/logo.png"
            alt="Sithumina Bakery Logo"
            className="h-12 w-12 object-contain"
          />

          <h1 className="text-[28px] font-bold text-[#8B5E3C]">
            Sithumina
          </h1>
        </div>

        <div className="flex items-center gap-5">
          <span className="text-[16px] font-semibold text-[#111111]">
            Admin Panel
          </span>

          <button
            type="button"
            onClick={() => {
              localStorage.removeItem("admin_token");
              router.replace("/admin/login");
            }}
            className="rounded-md bg-[#8B5E3C] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#734D30]"
          >
            Logout
          </button>
        </div>
      </header>

      {/* SIDEBAR AND PAGE CONTENT */}
      <div className="flex min-h-[calc(100vh-72px)] w-full">

        {/* SIDEBAR */}
        <aside className="relative z-0 min-h-[calc(100vh-72px)] w-[260px] shrink-0 border-r border-[#E8DED3] bg-[#FFF8F0] px-4 pt-10 opacity-100 shadow-none backdrop-blur-none">

          <nav className="flex flex-col gap-3">
            {menuItems.map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex w-full items-center gap-3 rounded-md px-4 py-3 text-[18px] font-semibold text-[#111111] transition-colors ${
                    active
                      ? "bg-[#D9D9D9]"
                      : "bg-transparent hover:bg-[#D9D9D9]"
                  }`}
                >
                  <img
                    src={item.icon}
                    alt=""
                    className="h-6 w-6 shrink-0 object-contain opacity-100"
                  />

                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* MAIN CONTENT */}
        <main className="min-w-0 flex-1 bg-white px-12 py-10 opacity-100">
          {children}
        </main>

      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-white" />
      }
    >
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </Suspense>
  );
}
