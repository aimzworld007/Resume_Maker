import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Puts a decorative icon at the start of a field. The field inside needs
 * left padding for it (Input adds this itself; give a <select> `pl-10`).
 */
export function FieldIcon({ icon: Icon, className, children }: { icon: LucideIcon; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("relative block w-full", className)}>
      <Icon
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
      />
      {children}
    </span>
  );
}

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  /** Optional icon shown inside the field, before the text. */
  icon?: LucideIcon;
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type, icon, ...props }, ref) => {
  const input = (
    <input
      type={type}
      className={cn(
        "flex h-11 w-full rounded-xl border border-input shadow-sm transition focus-visible:border-primary bg-background px-3 py-2 text-base outline-none sm:text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
        icon && "pl-10",
        className
      )}
      ref={ref}
      {...props}
    />
  );

  return icon ? <FieldIcon icon={icon}>{input}</FieldIcon> : input;
});

Input.displayName = "Input";
