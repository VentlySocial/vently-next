export const dynamic = 'force-dynamic'

import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function Forbidden() {
  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col items-center justify-center gap-4">
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl">403</h1>
        <h2 className="text-2xl font-semibold tracking-tight">Forbidden</h2>
        <p className="text-muted-foreground">
          Sorry, you are not authorized to access this page.
        </p>
      </div>
      <Button asChild>
        <Link href="/">Return Home</Link>
      </Button>
    </div>
  )
} 