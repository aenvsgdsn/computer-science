import { Badge } from "@/lib/supabase-helpers";
import { cn } from "@/lib/utils";

interface BadgeCardProps {
  badge: Badge;
  earned?: boolean;
  className?: string;
}

export const BadgeCard = ({ badge, earned = false, className }: BadgeCardProps) => {
  return (
    <div
      className={cn(
        "relative flex flex-col items-center p-4 rounded-xl border transition-all",
        earned
          ? "bg-card border-primary/20 badge-shine"
          : "bg-muted/30 border-border opacity-50 grayscale",
        className
      )}
    >
      <div className="text-4xl mb-2">{badge.icon}</div>
      <h4 className="font-medium text-center text-sm">{badge.name}</h4>
      {badge.description && (
        <p className="text-xs text-muted-foreground text-center mt-1">
          {badge.description}
        </p>
      )}
      {earned && (
        <div className="absolute -top-1 -right-1 w-5 h-5 bg-success rounded-full flex items-center justify-center">
          <span className="text-white text-xs">✓</span>
        </div>
      )}
    </div>
  );
};
