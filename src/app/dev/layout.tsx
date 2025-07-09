import { ReactNode } from "react";
import Link from "next/link";
import { HomeIcon } from "lucide-react";

interface DevLayoutProps {
  children: ReactNode;
}

export function DevLayout({ children }: DevLayoutProps) {
  return (
    <div className="min-h-screen bg-muted flex flex-col">
      <header className="w-full px-4 py-3 border-b flex items-center gap-2 bg-background">
        <Link
          href="/dev"
          className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Back to home"
        >
          <HomeIcon className="w-4 h-4" />
          Home
        </Link>
      </header>
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6">{children}</main>
    </div>
  );
}

export default DevLayout;
