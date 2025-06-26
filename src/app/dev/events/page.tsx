
export const dynamic = 'force-dynamic'

import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"
import DevCreateEventContainer from "./_components/dev-create-event-container"

export default  async function DevEventsPage() {


    const session = await getSession()
        
    if (!session) {
        redirect('/dev/login')
    }

  return (
    <DevCreateEventContainer />
  )
}
