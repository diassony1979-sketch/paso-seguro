import { CheckCircle2, AlertTriangle, ShieldAlert } from "lucide-react";
import { RiskLevel } from "../types.ts";

interface RiskIndicatorProps {
  level: RiskLevel;
  label?: string;
}

export function RiskIndicator({ level, label }: RiskIndicatorProps) {
  if (level === "seguro") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 whitespace-nowrap">
        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
        <span>{label ?? "Sin riesgo · Reversible"}</span>
      </span>
    );
  }

  if (level === "revisar") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 whitespace-nowrap">
        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
        <span>{label ?? "Revisar antes de confirmar"}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-800 whitespace-nowrap">
      <ShieldAlert className="w-4 h-4 text-rose-700 shrink-0" aria-hidden="true" />
      <span>{label ?? "Conviene frenar y consultar"}</span>
    </span>
  );
}
