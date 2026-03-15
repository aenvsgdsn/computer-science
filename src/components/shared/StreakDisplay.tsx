import { cn } from "@/lib/utils";

interface StreakDisplayProps {
  streak: number;
  className?: string;
  showLabel?: boolean;
}

export const StreakDisplay = ({ streak, className, showLabel = true }: StreakDisplayProps) => {
  const isActive = streak > 0;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className={cn(
        "relative flex items-center justify-center w-12 h-12 rounded-full",
        isActive ? "streak-glow" : "bg-muted"
      )}>
        <span className="text-2xl z-10">{isActive ? "🔥" : "❄️"}</span>
      </div>
      <div>
        <div className="text-2xl font-bold">{streak}</div>
        {showLabel && (
          <div className="text-xs text-muted-foreground">
            {streak === 1 ? "day" : "days"} streak
          </div>
        )}
      </div>
    </div>
  );
};
