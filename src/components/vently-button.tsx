import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface VentlyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'secondary';
}

export function VentlyButton({ 
  children, 
  className, 
  variant = 'default',
  ...props 
}: VentlyButtonProps) {
  return (
    <Button 
      className={cn(
        "flex items-center justify-center gap-2 px-4 py-2 min-w-[76px] h-9 text-white shadow-sm rounded-lg",
        {
          "bg-gradient-to-r from-blue-700 to-purple-700 hover:from-blue-800 hover:to-purple-800": variant === 'default',
          "bg-secondary text-secondary-foreground hover:bg-secondary/80": variant === 'secondary',
        },
        className
      )}
      {...props}
    >
      {children}
    </Button>
  );
}
