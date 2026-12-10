import { ShoppingBag } from "lucide-react";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-stone-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">
        <div>
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#ea580c] text-white">
              <ShoppingBag className="h-[18px] w-[18px]" />
            </span>
            <span className="text-lg font-semibold tracking-tight text-slate-950">
              Shop<span className="text-[#ea580c]">Sphere</span>
            </span>
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-500">
            A full-stack storefront built with Next.js, PostgreSQL and Prisma for the CodeAlpha
            Full Stack Development internship.
          </p>
          <p className="mt-4 text-xs text-stone-400">CodeAlpha · Task 1 — E-commerce Store</p>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-wider text-slate-900 uppercase">Shop</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-500">
            <li><Link href="/products" className="hover:text-slate-900">All products</Link></li>
            <li><Link href="/products?category=audio" className="hover:text-slate-900">Audio</Link></li>
            <li><Link href="/products?category=wearables" className="hover:text-slate-900">Wearables</Link></li>
            <li><Link href="/products?category=workspace" className="hover:text-slate-900">Workspace</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-wider text-slate-900 uppercase">Account</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-500">
            <li><Link href="/account" className="hover:text-slate-900">Profile</Link></li>
            <li><Link href="/orders" className="hover:text-slate-900">Orders</Link></li>
            <li><Link href="/cart" className="hover:text-slate-900">Cart</Link></li>
            <li><Link href="/login" className="hover:text-slate-900">Sign in</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold tracking-wider text-slate-900 uppercase">Help</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-500">
            <li>Free delivery over Rs 15,000</li>
            <li>7-day returns</li>
            <li>Cash on delivery</li>
            <li>support@shopsphere.app</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-stone-200 px-4 py-4 text-center text-xs text-stone-400">
        © {new Date().getFullYear()} ShopSphere. Demo project — orders and payments are simulated.
      </div>
    </footer>
  );
}
