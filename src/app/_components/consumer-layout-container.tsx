"use client"

import { VentlyChat } from "@/components/vently-chat";
import { Footer } from "@/components/footer";
import { useState } from "react";
import { ConsumerEventNavbar } from "./consumer-event-navbar";
  
export function ConsumerLayoutContainer({ children, genres }: { children: React.ReactNode, genres: string[] }) {
  const [isChatExpanded, setIsChatExpanded] = useState(false);

  const onChatExpandChanged = (isExpanded: boolean) => {
    console.log("isExpanded", isExpanded);
    setIsChatExpanded(isExpanded);
  };

  return (
    <div className='min-h-screen bg-transparent flex flex-col'>
    <div className='bg-transparent w-full mb-4'>
      {!isChatExpanded && (
        <div className='px-4 lg:px-6 py-0 mt-2 mb-1 flex flex-col items-center w-full flex-1 justify-between'>
          <ConsumerEventNavbar genres={genres} />
           
        </div>
        
      )}
    </div>
    <div className='container mx-auto px-6 py-0 flex mb-12 flex-col items-center w-full max-w-[1232px] flex-1'>
      <main className='bg-neutral-950 w-full flex-1'>{children}</main>
    </div>
    <div className='fixed bottom-0 right-0'><VentlyChat onExpandChanged={onChatExpandChanged} /></div>
    <Footer />
  </div>
  );
}