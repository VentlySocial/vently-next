"use client";

import { VentlyButton } from "@/components/vently-button";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LineupEntry } from "@/dal/dto/event.dto";
import LineupBody from "./lineup-body";
import { useState } from "react";

export default function LineupDrawer({ isNew, lineupEntry, children }: { isNew: boolean, lineupEntry?: LineupEntry, children: React.ReactNode }) {

  const [isOpen, setIsOpen] = useState(false);
  const [editedLineupEntry, setEditedLineupEntry] = useState<LineupEntry | undefined>(lineupEntry);

  const handleLineupEntryUpdate = (entry: LineupEntry) => {
    setEditedLineupEntry(entry);
  };

  const saveLineupEntry = () => {
    // TODO: Implement save logic
    console.log("Saving:", editedLineupEntry);
    setIsOpen(false);
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        {children}
      </SheetTrigger>
      <SheetContent className="sm:max-w-[500px] flex flex-col">
        <SheetHeader className="px-6 pt-6">
          <SheetTitle>{isNew ? 'Add Artist' : 'Edit Artist'}</SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-grow">
          <LineupBody 
            isNew={isNew} 
            lineupEntry={editedLineupEntry} 
            onLineupEntryUpdate={handleLineupEntryUpdate} 
          />
        </ScrollArea>
        <SheetFooter className="px-6 py-4 border-t">
          <VentlyButton className="w-full" onClick={saveLineupEntry}>
            {isNew ? 'Add Artist' : 'Update Artist'}
          </VentlyButton>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
} 