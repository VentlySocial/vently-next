import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Upload } from "lucide-react";
import { Input } from "./ui/input";

interface UploadButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children?: React.ReactNode;
  className?: string;
}

export function UploadButton({ children, className, ...props }: UploadButtonProps) {
  return (
    <>
    <Input type="file" className="hidden" />
    <Button 
      className={cn(
        "flex items-center justify-center gap-2 px-4 py-4 w-min-[76px]",
        "bg-white/20 border border-white/20 text-white",
        "hover:bg-white/10 hover:border-white/30",
        "shadow-sm rounded-lg",
        className
      )}
      {...props}
    >
      {children}
    </Button>
    </>
  );
}
