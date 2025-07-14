import { Button } from "@/components/ui/button";

export function NavItem({
    children,
    active = false,
  }: {
    children: React.ReactNode;
    active?: boolean;
  }) {
    return (
      <Button
        variant={active ? 'secondary' : 'ghost'}
        className={`h-9 ${
          active
            ? 'bg-zinc-800 text-neutral-50'
            : 'text-neutral-400 hover:text-neutral-50'
        }`}>
        {children}
      </Button>
    );
  }