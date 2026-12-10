import { ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export function AuthShell({
  title,
  subtitle,
  footer,
  children,
}: {
  title: string;
  subtitle: string;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-[calc(100vh-104px)] md:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden bg-slate-950 md:block">
        <Image
          src="https://images.unsplash.com/photo-1593640495253-23196b27a87f?auto=format&fit=crop&w=1400&q=80"
          alt="A tidy desk with a laptop and headphones"
          fill
          sizes="50vw"
          className="object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/20" />

        <div className="relative flex h-full flex-col justify-between p-10 text-white">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#ea580c] text-white">
              <ShoppingBag className="h-[18px] w-[18px]" />
            </span>
            <span className="text-lg font-semibold tracking-tight">
              Shop<span className="text-orange-400">Sphere</span>
            </span>
          </Link>

          <div className="max-w-md">
            <h2 className="text-3xl font-semibold tracking-tight">
              Gear that earns its place on your desk.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-300">
              Save your cart, keep your order history and check out in under a minute — from any
              device.
            </p>
          </div>

          <p className="text-xs text-stone-500">CodeAlpha Full Stack Development Internship · Task 1</p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-8 flex items-center gap-2 md:hidden">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#ea580c] text-white">
              <ShoppingBag className="h-[18px] w-[18px]" />
            </span>
            <span className="text-lg font-semibold tracking-tight text-slate-950">
              Shop<span className="text-[#ea580c]">Sphere</span>
            </span>
          </Link>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">{title}</h1>
          <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>

          <div className="mt-7">{children}</div>
          <div className="mt-6 text-sm text-slate-500">{footer}</div>
        </div>
      </div>
    </div>
  );
}
