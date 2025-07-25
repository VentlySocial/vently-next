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
        setTextColor(calculateTextColor(primaryColor));
    }, [primaryColor]);
    const [textColor, setTextColor] = useState<string>("#000000");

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

    function calculateTextColor(hexColor: string): string {
      const hex = hexColor.replace('#', '');
      if (hex.length !== 6) return '#000000';
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      // Relative luminance formula (WCAG)
      const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      return luminance > 0.5 ? '#000000' : '#ffffff';
    }

  return (
    <Button
      className={cn(
        "flex items-center justify-center gap-2 px-4 py-2 w-min-[76px] h-9 text-[" + textColor + "]",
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
