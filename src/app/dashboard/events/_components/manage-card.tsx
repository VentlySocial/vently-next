import { Button } from "@/components/ui/button"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BadgePercent, Plus, Tickets, Users, X } from "lucide-react"
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
  } from "@/components/ui/sheet"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
const ManageCard = () => {
    return (



        <div className="flex flex-col gap-2 w-full bg-[#171717] pt-4 rounded-2xl border border-white/10">
            <div className="w-full ">


                <Tabs defaultValue="tickets">
                    <div className="border-b border-white/10 pb-4 pl-4 w-full">
                    <TabsList className="bg-[#0A0A0A] p-0.5 m-0 ">
                        <TabsTrigger
                            value="tickets"
                            className="relative px-3 py-2 text-[#A3A3A3] data-[state=active]:text-white data-[state=active]:bg-[#404040] rounded-md transition-all duration-200"
                        >
                            <Tickets className="size-4 mr-2" />
                            <span>Tickets</span>
                        </TabsTrigger>
                        <TabsTrigger
                            value="lineup"
                            className="relative px-3 py-2 text-[#A3A3A3] data-[state=active]:text-white data-[state=active]:bg-[#404040] rounded-md transition-all duration-200"
                        >
                            <Users className="size-4 mr-2" />
                            <span>Lineups</span>
                        </TabsTrigger>
                        <TabsTrigger
                            value="promo-codes"
                            className="relative px-3 py-2 text-[#A3A3A3] data-[state=active]:text-white data-[state=active]:bg-[#404040] rounded-md transition-all duration-200"
                        >
                            <BadgePercent className="size-4 mr-2" />
                            <span>Promo Codes</span>
                        </TabsTrigger>
                    </TabsList>
                    </div>
                    <TabsContent value="tickets">
                        <div className="p-4 gap-[24px] flex flex-col">
                        <p className="text-[#FFFFFFB2] leading-[150%] tracking-[0.15px] text-sm">Create different ticket types to offer flexible options for your attendees</p>
                        <div className="relative flex items-center h-[48px] w-full max-w-[442px] border border-[#FFFFFF1A] rounded-md bg-transparent sm:w-[329px] sm:h-[48px]">
                            <input 
                                className="h-full flex-1 bg-transparent px-4 pr-[152px] focus:outline-none placeholder:text-[#A3A3A3] text-sm" 
                                placeholder="Start selling tickets" 
                            />
                            <button 
                                className="absolute right-2 h-[36px] w-[140px] rounded-md text-white font-medium transition-all duration-200 hover:shadow-[0_0_15px_rgba(126,58,226,0.5)] flex items-center justify-center"
                                style={{
                                    background: 'linear-gradient(266.2deg, #3E38E2 3.11%, #8121E7 96.89%)',
                                    fontSize: '14px',
                                    lineHeight: '20px'
                                }}
                            >
                                Sell Tickets
                            </button>
                        </div>
                        <Button variant="secondary" className="w-[126px] pt-2 pr-4 pb-2 pl-4">
                            <Plus className="size-4 mr-2" />
                            Add Ticket</Button>
                    </div>

                    </TabsContent>
                    <TabsContent value="lineup">
                    <Sheet>
                    <SheetContent className="w-full">
    <SheetHeader>
      <SheetTitle>Add</SheetTitle>
     
    </SheetHeader>
    <div className="pl-4 w-full">
    <Select>
  <SelectTrigger className="w-full">
    <SelectValue placeholder="Pick a type" />
  </SelectTrigger>
  <SelectContent className="ml-4" >
    <SelectItem value="light">Light</SelectItem>
    <SelectItem value="dark">Dark</SelectItem>
    <SelectItem value="system">System</SelectItem>
  </SelectContent>
</Select>
    </div>


  </SheetContent>

                    <div className="p-4 gap-[24px] flex flex-col">
                            <p className="text-[#FFFFFFB2] leading-[150%] tracking-[0.15px] text-sm">Add artist lineup to feature them on the event page</p>
                            <SheetTrigger className="w-[167px]"><Button variant="secondary" className="w-[167px]">
                                <Plus className="size-4 mr-2" />
                                Add Lineup</Button></SheetTrigger>
                        </div>
                        </Sheet>
                    </TabsContent>
                    <TabsContent value="promo-codes">
                        <div className="p-4 gap-[24px] flex flex-col">
                            <p className="text-[#FFFFFFB2] leading-[150%] tracking-[0.15px] text-sm">Create different coupon types to offer deals to attendees</p>
                            <Button variant="secondary" className="w-[167px]">
                                <Plus className="size-4 mr-2" />
                                Add Promo Code</Button>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

        </div>
    
    )
}

export default ManageCard