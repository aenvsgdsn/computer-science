import { LevelType } from "@/lib/supabase-helpers";
import { cn } from "@/lib/utils";

interface LevelBadgeProps {
  level: LevelType;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export const LevelBadge = ({ level, size = "md", className }: LevelBadgeProps) => {
  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-3 py-1",
    lg: "text-base px-4 py-1.5",
  };

  const levelConfig = {
    beginner: {
      label: "Beginner",
      className: "bg-success/10 text-success border-success/20",
    },
    intermediate: {
      label: "Intermediate",
      className: "bg-warning/10 text-warning border-warning/20",
    },
    advanced: {
      label: "Advanced",
      className: "bg-secondary/10 text-secondary border-secondary/20",
    },
  };

  const config = levelConfig[level];

  return (
    <span
      className={cn(
        "inline-flex items-center font-medium rounded-full border",
        sizeClasses[size],
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
};
