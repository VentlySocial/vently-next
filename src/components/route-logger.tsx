"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"

export function RouteLogger() {
    const p = usePathname()
    useEffect(() => { console.log('NAVIGATED:', p) }, [p])
    return null
  } 