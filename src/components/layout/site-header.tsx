import { LayoutDashboard, LogOut, ShoppingBag, ShoppingCart, UserRound } from "lucide-react";
import Link from "next/link";

import { Avatar } from "@/components/ui/avatar";
import { getCurrentUser } from "@/lib/auth";
import { getCartCount } from "@/lib/cart";

export async function SiteHeader() {
  const user = await getCurrentUser();
  const count = user ? await getCartCount(user.id) : 0;

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/95 backdrop-blur">
      <div className="bg-slate-900 px-4 py-1.5 text-center text-[11px] font-medium tracking-wide text-stone-200">
        Free delivery over Rs 15,000 · 7-day returns · Cash on delivery available
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#ea580c] text-white shadow-sm shadow-orange-600/30">
            <ShoppingBag className="h-[18px] w-[18px]" />
          </span>
          <span className="text-lg font-semibold tracking-tight text-slate-950">
            Shop<span className="text-[#ea580c]">Sphere</span>
          </span>
        </Link>

        <form action="/products" className="relative hidden flex-1 md:block md:max-w-xl">
          <input
            type="search"
            name="q"
            placeholder="Search headphones, keyboards, accessories…"
            className="h-10 w-full rounded-full border border-stone-200 bg-stone-50 pr-10 pl-10 text-sm text-slate-800 placeholder:text-stone-400 focus:border-orange-300 focus:bg-white focus:ring-2 focus:ring-orange-500/10 focus:outline-none"
          />
          <ShoppingBag className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <button
            type="submit"
            className="absolute top-1/2 right-1 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-slate-900 text-white transition hover:bg-slate-700"
            aria-label="Search"
          >
            <span className="text-xs">→</span>
          </button>
        </form>

        <div className="ml-auto flex items-center gap-1.5">
          {user?.role === "ADMIN" ? (
            <Link
              href="/admin"
              className="hidden h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-slate-600 transition hover:bg-stone-100 hover:text-slate-900 sm:inline-flex"
            >
              <LayoutDashboard className="h-4 w-4" />
              Admin
            </Link>
          ) : null}

          {user ? (
            <Link
              href="/account"
              className="hidden h-9 items-center gap-2 rounded-lg px-2 text-sm font-medium text-slate-600 transition hover:bg-stone-100 sm:inline-flex"
            >
              <Avatar name={user.name} color={user.avatarColor} size="sm" />
              {user.name.split(" ")[0]}
            </Link>
          ) : (
            <Link
              href="/login"
              className="hidden h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-slate-600 transition hover:bg-stone-100 hover:text-slate-900 sm:inline-flex"
            >
              <UserRound className="h-4 w-4" />
              Sign in
            </Link>
          )}

          <Link
            href="/cart"
            className="relative inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-3.5 text-sm font-medium text-white transition hover:bg-slate-700"
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            {count > 0 ? (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#ea580c] px-1 text-[10px] font-bold text-white">
                {count > 99 ? "99+" : count}
              </span>
            ) : null}
          </Link>

          {user ? (
            <form action="/api/auth/logout" method="post">
              <button
                type="submit"
                title="Sign out"
                aria-label="Sign out"
                className="grid h-10 w-10 place-items-center rounded-lg text-slate-500 transition hover:bg-stone-100 hover:text-slate-900"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          ) : null}
        </div>
      </div>

      <nav className="mx-auto flex h-10 max-w-7xl items-center gap-6 overflow-x-auto px-4 text-sm sm:px-6 lg:px-8">
        <Link href="/products" className="shrink-0 font-medium text-slate-900 hover:text-[#ea580c]">
          Shop all
        </Link>
        {[
          ["Audio", "audio"],
          ["Wearables", "wearables"],
          ["Workspace", "workspace"],
          ["Accessories", "accessories"],
        ].map(([label, slug]) => (
          <Link
            key={slug}
            href={`/products?category=${slug}`}
            className="shrink-0 text-slate-500 transition hover:text-slate-900"
          >
            {label}
          </Link>
        ))}
        <span className="ml-auto hidden shrink-0 text-xs text-stone-400 sm:inline">
          Demo store — no real payments
        </span>
      </nav>
    </header>
  );
}
