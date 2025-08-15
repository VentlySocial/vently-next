'use server'

import { deleteSession } from "@/lib/session/web-session"
import { redirect } from "next/navigation"

export async function logout() {
    await deleteSession()
    redirect('/login')
  }