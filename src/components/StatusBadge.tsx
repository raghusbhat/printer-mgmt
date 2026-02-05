import type { PrinterStatus } from "@/data/models";
import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: PrinterStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const variants: Record<PrinterStatus, { label: string; className: string }> = {
    ok: {
      label: "Operational",
      className: "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border-emerald-500/20 font-medium",
    },
    warning: {
      label: "Warning",
      className: "bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border-amber-500/20 font-medium",
    },
    critical: {
      label: "Critical",
      className: "bg-red-500/10 text-red-400 hover:bg-red-500/20 border-red-500/20 font-medium",
    },
  };

  const variant = variants[status];

  return (
    <Badge variant="outline" className={variant.className}>
      {variant.label}
    </Badge>
  );
}
