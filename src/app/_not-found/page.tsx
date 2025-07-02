export const dynamic = 'force-dynamic'

import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound({ diagnostic }: { diagnostic?: string }) {
  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col items-center justify-center gap-4">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl">404</h1>
        <h2 className="text-2xl font-semibold tracking-tight">Page not found</h2>
        <p className="text-muted-foreground">
          Sorry, we couldn&apos;t find the page you&apos;re looking for.
        </p>
        {diagnostic && <p className="text-muted-foreground">{diagnostic}</p>}
      </div>
      <Button asChild>
        <Link href="/">Return Home</Link>
      </Button>
    </div>
  )
} 