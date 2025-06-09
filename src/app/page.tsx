import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Home() {
  return (
   <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background p-4 dark:bg-gray-900">
     <div className="flex flex-col items-center gap-4 text-center">
       <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">Welcome to Vently</h1>
       <p className="text-lg text-gray-400">
         Your all-in-one platform for managing events and communities.
       </p>
       <p className="text-sm text-gray-400 mt-12">
        This is a placeholder for the Vently landing page.
       </p>
       <p className="text-sm text-gray-400">
        This is a placeholder for the Vently landing page.
       </p>
       <p className="text-sm text-gray-400">
        This is a placeholder for the Vently landing page.
       </p>
       <p className="text-sm text-gray-400">
        This is a placeholder for the Vently landing page.
       </p>
       <p className="text-sm text-gray-400">
        This is a placeholder for the Vently landing page.
       </p>
       <p className="text-sm text-gray-400">
        This is a placeholder for the Vently landing page.
       </p>
       <p className="text-sm text-gray-400 mb-12">
        This is a placeholder for the Vently landing page.
       </p>
     </div>
     <Button asChild size="lg" className="bg-white text-gray-900 hover:bg-gray-100 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700">
       <Link href="/dashboard">Goto Dashboard</Link>
     </Button>
   </div>
  );
}
