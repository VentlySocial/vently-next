'use client'

import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";

function TabButton({ label, isActive = false }: { label: string; isActive?: boolean }) {
  return (
    <div className="relative shrink-0" data-name="Tab button">
      {isActive && (
        <div className="absolute border-[0px_0px_2px] border-indigo-400 border-solid inset-0 pointer-events-none" />
      )}
      <div className="flex flex-row items-center justify-center relative size-full">
        <div className="box-border content-stretch flex flex-row gap-2 items-center justify-center px-4 py-2 relative">
          <div className={`flex flex-col font-['Geist:Medium',_sans-serif] font-medium justify-center leading-[0] relative shrink-0 text-[14px] text-left text-nowrap ${isActive ? 'text-neutral-50' : 'text-neutral-400'}`}>
            <p className="block leading-[20px] whitespace-pre">{label}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Tabs({activeTab}: {activeTab: string}) {

  return (
    <div className="h-9 relative shrink-0" data-name="Tabs">
      <div className="box-border content-stretch flex flex-row h-9 items-center justify-start p-0 relative">
        <TabButton label="Details" isActive={activeTab === 'details'} />
        <TabButton label="People" isActive={activeTab === 'people'} />
        <TabButton label="Blasts" isActive={activeTab === 'blasts'} />
      </div>
    </div>
  );
}

function ActionButtons({showSaveButton, showPublishButton}: {showSaveButton: boolean, showPublishButton: boolean}) {
  return (
    <div className="h-9 relative shrink-0">
      <div className="box-border content-stretch flex flex-row gap-4 h-9 items-center justify-start p-0 relative">
        {showSaveButton && <Button
          variant="outline"
          size="sm"
          className="bg-neutral-800 border-neutral-600 text-neutral-50 hover:bg-neutral-700"
        >
          Save
        </Button>}
        {showPublishButton && <Button
          size="sm"
          className="bg-indigo-600 hover:bg-indigo-700 text-neutral-50"
        >
          Publish
        </Button>}
      </div>
    </div>
  );
}

export default function EventNavBar({showSaveButton, showPublishButton}: {showSaveButton: boolean, showPublishButton: boolean}) {
  const pathname = usePathname();
  const activeTab = pathname.split('/').pop();

  return (

    <div className="relative size-full" data-name="Events nav bar">
      <div className="box-border content-stretch flex flex-row items-end justify-between max-w-inherit p-0 relative size-full">
        <div className="relative shrink-0" data-name="Left">
          <div className="box-border content-stretch flex flex-row gap-6 items-end justify-start p-0 relative">
            <Tabs activeTab={activeTab || 'details'} />
          </div>
        </div>
        <ActionButtons showSaveButton={showSaveButton} showPublishButton={showPublishButton} />
      </div>
    </div>
  );
}