"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { ORDER_STATUSES, ORDER_STATUS_META, type OrderStatus } from "@/lib/format";
import { cn } from "@/lib/utils";

export function OrderStatusSelect({
  orderId,
  status,
}: {
  orderId: string;
  status: OrderStatus;
}) {
  const router = useRouter();
  const [value, setValue] = useState<OrderStatus>(status);
  const [pending, setPending] = useState(false);

  async function update(next: OrderStatus) {
    const previous = value;
    setValue(next);
    setPending(true);
    try {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(data?.error ?? "Could not update the order");

      toast.success(`Marked as ${ORDER_STATUS_META[next].label.toLowerCase()}`);
      router.refresh();
    } catch (error) {
      setValue(previous);
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setPending(false);
    }
  }

  return (
    <span className="inline-flex items-center gap-1.5">
      <select
        value={value}
        disabled={pending}
        onChange={(event) => update(event.target.value as OrderStatus)}
        className={cn(
          "h-8 rounded-md border px-2 text-xs font-medium focus:outline-none",
          ORDER_STATUS_META[value].className,
        )}
      >
        {ORDER_STATUSES.map((status) => (
          <option key={status} value={status}>
            {ORDER_STATUS_META[status].label}
          </option>
        ))}
      </select>
      {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin text-stone-400" /> : null}
    </span>
  );
}
