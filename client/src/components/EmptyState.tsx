import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex flex-col items-center justify-center py-20 px-4 text-center glass-card rounded-[2.5rem] premium-border ${className}`}
    >
      <div className="w-20 h-20 rounded-3xl bg-secondary/50 flex items-center justify-center mb-6 border border-border/50 shadow-inner">
        <Icon className="w-10 h-10 text-muted-foreground/40" />
      </div>
      <h3 className="text-2xl font-bold mb-2">{title}</h3>
      <p className="text-muted-foreground max-w-sm mx-auto mb-8 text-lg">
        {description}
      </p>
      {action && (
        <Button 
          onClick={action.onClick}
          className="h-12 px-8 rounded-xl shadow-lg shadow-primary/20 gap-2"
        >
          {action.label}
        </Button>
      )}
    </motion.div>
  );
}
