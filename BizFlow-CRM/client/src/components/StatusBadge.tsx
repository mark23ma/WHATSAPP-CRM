import { cn } from "@/lib/utils";

type StatusType = "new" | "active" | "paid" | "pending" | "inactive" | "failed";

const variants: Record<StatusType, string> = {
  new: "bg-blue-100 text-blue-700 border-blue-200",
  active: "bg-emerald-100 text-emerald-700 border-emerald-200",
  paid: "bg-indigo-100 text-indigo-700 border-indigo-200",
  pending: "bg-amber-100 text-amber-700 border-amber-200",
  inactive: "bg-slate-100 text-slate-700 border-slate-200",
  failed: "bg-red-100 text-red-700 border-red-200",
};

export function StatusBadge({ status }: { status: string }) {
  const normalizedStatus = (status.toLowerCase() as StatusType) || "new";
  const styles = variants[normalizedStatus] || variants.new;

  return (
    <span className={cn(
      "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border shadow-sm uppercase tracking-wide",
      styles
    )}>
      {status}
    </span>
  );
}
