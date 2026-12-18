"use client";

import { CheckCircle2, Circle } from "lucide-react";
import { getPasswordStrength } from "@/lib/global";
import { cn } from "@/lib/utils";

export default function PasswordStrengthMeter({ password = "" }) {
  if (!password) return null;

  const strength = getPasswordStrength(password);
  const { checks, level, label, color, textColor } = strength;

  const rules = [
    { key: "minLength", label: "8+ characters", met: checks.minLength },
    { key: "hasUpper", label: "Uppercase letter", met: checks.hasUpper },
    { key: "hasLower", label: "Lowercase letter", met: checks.hasLower },
    { key: "hasNumber", label: "Number", met: checks.hasNumber },
    { key: "hasSpecial", label: "Special symbol", met: checks.hasSpecial },
  ];

  return (
    <div className="space-y-2 pt-1.5">
      <div className="flex items-center justify-between text-[11px] font-semibold">
        <span className="text-muted-foreground">Password strength</span>
        <span className={cn("font-bold", textColor)}>{label}</span>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {[1, 2, 3].map((step) => (
          <div
            key={step}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              level >= step ? color : "bg-muted"
            )}
          />
        ))}
      </div>

      <div className="grid grid-cols-2 gap-x-3 gap-y-1 pt-0.5">
        {rules.map((rule) => (
          <div
            key={rule.key}
            className={cn(
              "flex items-center gap-1.5 text-[11px] transition-colors",
              rule.met
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-muted-foreground"
            )}
          >
            {rule.met ? (
              <CheckCircle2 className="size-3 shrink-0" />
            ) : (
              <Circle className="size-3 shrink-0" />
            )}
            <span>{rule.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
