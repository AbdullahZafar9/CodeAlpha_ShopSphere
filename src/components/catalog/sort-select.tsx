"use client";

import { useRouter, useSearchParams } from "next/navigation";

const OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name: A–Z" },
];

export function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function onChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const params = new URLSearchParams(searchParams.toString());
    if (event.target.value === "newest") {
      params.delete("sort");
    } else {
      params.set("sort", event.target.value);
    }
    params.delete("page");
    router.push(`/products?${params.toString()}`);
  }

  return (
    <label className="flex items-center gap-2 text-sm text-stone-500">
      <span className="hidden sm:inline">Sort</span>
      <select
        value={value}
        onChange={onChange}
        className="h-9 rounded-lg border border-stone-200 bg-white pr-8 pl-3 text-sm font-medium text-slate-700 focus:border-orange-300 focus:ring-2 focus:ring-orange-500/10 focus:outline-none"
      >
        {OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
