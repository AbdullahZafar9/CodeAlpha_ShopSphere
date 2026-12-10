import { SearchX } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto grid min-h-[60vh] max-w-xl place-items-center px-4 text-center">
      <div>
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-orange-50 text-[#ea580c]">
          <SearchX className="h-6 w-6" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-slate-950">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-2 text-sm text-stone-500">
          The link may be old, or the product might have been removed from the catalogue.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-10 items-center rounded-lg bg-[#ea580c] px-4 text-sm font-medium text-white hover:bg-[#c2410c]"
          >
            Back to the store
          </Link>
          <Link
            href="/products"
            className="inline-flex h-10 items-center rounded-lg border border-stone-200 bg-white px-4 text-sm font-medium text-slate-700 hover:border-stone-300"
          >
            Browse products
          </Link>
        </div>
      </div>
    </div>
  );
}
