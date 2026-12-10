import { ArrowLeft, LayoutDashboard, Package, ShoppingBag, ClipboardList } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "ADMIN") redirect("/");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 md:grid-cols-[200px_1fr] lg:grid-cols-[220px_1fr]">
        <aside>
          <div className="rounded-xl border border-stone-200 bg-white p-3">
            <p className="px-2 pt-1 pb-2 text-[10px] font-semibold tracking-wider text-stone-400 uppercase">
              Store admin
            </p>
            <nav className="space-y-0.5">
              {[
                { href: "/admin", label: "Overview", icon: LayoutDashboard },
                { href: "/admin/products", label: "Products", icon: Package },
                { href: "/admin/orders", label: "Orders", icon: ClipboardList },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-stone-50 hover:text-slate-900"
                >
                  <item.icon className="h-4 w-4 text-stone-400" />
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-3 border-t border-stone-100 pt-2">
              <Link
                href="/"
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-stone-500 transition hover:bg-stone-50 hover:text-slate-900"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to store
              </Link>
              <Link
                href="/products"
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-stone-500 transition hover:bg-stone-50 hover:text-slate-900"
              >
                <ShoppingBag className="h-4 w-4" />
                Storefront
              </Link>
            </div>
          </div>
        </aside>

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
