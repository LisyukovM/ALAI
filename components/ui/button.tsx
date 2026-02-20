import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "ghost" | "outline";
};

export function Button({ className, variant = "default", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "rounded-2xl px-4 py-2 text-sm transition",
        variant === "default" && "bg-indigo-500 text-white hover:bg-indigo-400",
        variant === "ghost" && "bg-transparent hover:bg-muted",
        variant === "outline" && "border border-border bg-card hover:bg-muted",
        className
      )}
      {...props}
    />
  );
}
