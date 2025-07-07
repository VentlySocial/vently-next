"use server"

import { createMockData } from "@/infrastructure/mongodb/mock-data/mock-data"
import { redirect } from "next/navigation"
import { login } from "@/lib/auth"

export async function createMockDataAction() {

    "use server"

    if (process.env.NODE_ENV !== 'development') {
        return
    }

    await createMockData()

    await login('+16505564141')

    redirect('/events')
}