"use client"

import * as React from "react"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"

interface PublishedDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function PublishedDialog({ open, onOpenChange }: PublishedDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xs md:max-w-md flex flex-col bg-neutral-900 border-neutral-800 text-white items-center gap-4 py-8">
        <DialogTitle className="sr-only">Event Published Successfully</DialogTitle>
        
        {/* Celebration Animation */}
        <div className="flex items-center justify-center mb-2">
          <svg
            width="80"
            height="80"
            viewBox="0 0 80 80"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="animate-bounce"
            aria-hidden="true"
          >
            <circle cx="40" cy="40" r="40" fill="#A21CAF" opacity="0.15" />
            <path
              d="M24 42l12 12 20-20"
              stroke="#A21CAF"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <g>
              <circle cx="20" cy="20" r="3" fill="#FACC15">
                <animate
                  attributeName="r"
                  values="3;6;3"
                  dur="1.2s"
                  repeatCount="indefinite"
                  begin="0s"
                />
              </circle>
              <circle cx="60" cy="18" r="2.5" fill="#F472B6">
                <animate
                  attributeName="r"
                  values="2.5;5;2.5"
                  dur="1.2s"
                  repeatCount="indefinite"
                  begin="0.3s"
                />
              </circle>
              <circle cx="65" cy="55" r="2" fill="#38BDF8">
                <animate
                  attributeName="r"
                  values="2;4;2"
                  dur="1.2s"
                  repeatCount="indefinite"
                  begin="0.6s"
                />
              </circle>
            </g>
          </svg>
        </div>
        <h2 className="text-xl font-bold text-center text-purple-200">Event Published</h2>
        <p className="text-sm text-center text-white">
          Your event is now live and visible to attendees!
        </p>
      </DialogContent>
    </Dialog>
  )
}
