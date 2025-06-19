import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserMenu } from "./user-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { VentlyLogo } from "@/components/vently-logo";
import { cn } from "@/lib/utils";

interface NavItemProps {
  children: React.ReactNode;
  active?: boolean;
}

function NavItem({ children, active = false }: NavItemProps) {
  return (
    <Button
      variant={active ? "secondary" : "ghost"}
      className={cn(
        "nav-button",
        {
          "nav-button--active": active,
          "nav-button--inactive": !active,
        }
      )}
    >
      {children}
    </Button>
  );
}

export function Navbar() {
  return (
    <div className="bg-background border-b border-border shadow-sm">
      <div className="w-full px-2">
        <div className="flex items-center justify-between h-20">
          <VentlyLogo />

          {/* Navigation */}
          <div className="bg-muted/30 rounded-xl px-1.5 py-1 flex items-center gap-1">
            <NavItem active>Events</NavItem>
            <NavItem>Marketing</NavItem>
            <NavItem>Analytics</NavItem>
            <NavItem>Settings</NavItem>
          </div>

          <div className="flex items-center gap-4">
            {/* Notifications */}
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="size-9 rounded-lg"
              >
                <Bell
                  className="size-[22px] text-foreground"
                  strokeWidth={1.33}
                />
              </Button>
              <Badge className="absolute -top-1 -right-1 size-4 p-0 flex items-center justify-center bg-violet-600 hover:bg-violet-600 text-white text-[9px]">
                2
              </Badge>
            </div>

            {/* Avatar */}
            <UserMenu>
              <Avatar className="size-10 cursor-pointer">
                <AvatarFallback>U</AvatarFallback>
              </Avatar>
            </UserMenu>
          </div>
        </div>
      </div>
    </div>
  );
}