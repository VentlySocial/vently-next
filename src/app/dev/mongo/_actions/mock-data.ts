"use server"

import { createMockData } from "@/infrastructure/mongodb/mock-data/mock-data"

export async function createMockDataAction() {

    "use server"

    await createMockData()
}