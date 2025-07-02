import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

interface PrimaryColorButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  primaryColor: string;
  className?: string;
  children: React.ReactNode;
}

export function PrimaryColorButton({ children, primaryColor, className, ...props }: PrimaryColorButtonProps) {

    const [hoverColor, setHoverColor] = useState<string>(primaryColor);
    useEffect(() => {
        setHoverColor(calculateHoverColor(primaryColor));
    }, [primaryColor]);

    const calculateHoverColor = (hexColor: string): string => {
        // Remove # if present
        const hex = hexColor.replace('#', '');
        
        // Convert hex to RGB
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        
        // Calculate hover color (make it slightly lighter)
        const hoverR = Math.min(255, Math.round(r * 1.1));
        const hoverG = Math.min(255, Math.round(g * 1.1));
        const hoverB = Math.min(255, Math.round(b * 1.1));
        
        // Convert back to hex
        const hoverHex = `#${hoverR.toString(16).padStart(2, '0')}${hoverG.toString(16).padStart(2, '0')}${hoverB.toString(16).padStart(2, '0')}`;
        
        return hoverHex;
      };

  return (
    <Button
      className={cn(
        "flex items-center justify-center gap-2 px-4 py-2 w-min-[76px] h-9 text-white",
        "hover:bg-[" + hoverColor + "] pointer-events-auto cursor-pointer",
        "shadow-sm rounded-lg",
        className
      )}
      style={{ backgroundColor: primaryColor }}
      {...props}
    >
      {children}
    </Button>
  );
}
