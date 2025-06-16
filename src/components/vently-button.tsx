import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface VentlyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  className?: string;
}

export function VentlyButton({ children, className, ...props }: VentlyButtonProps) {
  return (
    <Button 
      className={cn(
        "flex items-center justify-center gap-2 px-4 py-2 w-min-[76px] h-9 text-white",
        "bg-gradient-to-r from-blue-700 to-purple-700 hover:from-blue-900 hover:to-purple-900 pointer-events-auto cursor-pointer",
        "shadow-sm rounded-lg",
        className
      )}
      {...props}
    >
      {children}
    </Button>
  );
}
