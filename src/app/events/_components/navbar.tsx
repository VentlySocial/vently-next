import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserMenu } from "./user-menu";
import {
  Avatar,
  AvatarFallback,
} from "../../../components/ui/avatar";
import { VentlyLogo } from "../../../components/vently-logo";
import Link from "next/link";


function NavItem({
  children,
  active = false,
}: {
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <Button
      variant={active ? "secondary" : "ghost"}
      className={`h-9 ${active ? "bg-zinc-800 text-neutral-50" : "text-neutral-400 hover:text-neutral-50"}`}
    >
      {children}
    </Button>
  );
}

export function Navbar() {
  return (
    <div className="bg-neutral-950 w-full shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
      <div className="w-full px-2">
        <div className="flex items-center justify-between h-20">
          <VentlyLogo />

          {/* Navigation */}
          <div className="bg-[#101010] rounded-xl px-1.5 py-1 flex items-center gap-1">
              <Link href="/events"><NavItem active>Events</NavItem></Link>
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
                  className="size-[22px] text-neutral-50"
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