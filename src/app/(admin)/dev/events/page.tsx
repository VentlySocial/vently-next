
export const dynamic = 'force-dynamic'
export const maxDuration = 1000;

import { Metadata } from "next";
import { getSession } from "@/lib/session/web-session"
import { redirect } from "next/navigation"
import DevCreateEventContainer from "./_components/dev-create-event-container"

export const metadata: Metadata = {
  title: "Vently :: Dev Events",
  description: "Create and manage development events for Vently.",
};

export default  async function DevEventsPage() {


    const session = await getSession()
        
    if (!session) {
        redirect('/dev/login')
    }

  return (
    <DevCreateEventContainer />
  )
}
