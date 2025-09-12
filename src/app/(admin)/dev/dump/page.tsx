"use client"

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { JsonViewer } from "./_components/json-viewer";
import { useEffect, useState } from "react";
import { UserDocument } from "@/infrastructure/mongodb/models/user";
import { TransactionDTO } from "@/dal/dto/transactions.dto";
import { EventDocument } from "@/infrastructure/mongodb/models/event";
import { OrganizationDocument } from "@/infrastructure/mongodb/models/organization";
import { AttendeeDocument } from "@/infrastructure/mongodb/models/attendee";
import { MobileGroupDocument } from "@/infrastructure/mongodb/models/mobile/group";
import { MobilePlanDocument } from "@/infrastructure/mongodb/models/mobile/plan";

interface TabSection {
  key: string;
  label: string;
  data: string;
}

interface Data {
  groups: MobileGroupDocument[];
  plans: MobilePlanDocument[];
  events: EventDocument[];
  users: UserDocument[];
  organizations: OrganizationDocument[];
  attendees: AttendeeDocument[];
  transactions: TransactionDTO[];
}

  export default function DevDumpPage() {

  const [data, setData] = useState<Data | null>(null);

  useEffect(() => {
    fetch("/dev/dump/data").then(res => res.json()).then(setData);
  }, []);

  const sections: TabSection[] = [
    { key: "events", label: `Events (${data?.events.length})`, data: JSON.stringify(data?.events) },
    { key: "users", label: `Users (${data?.users.length})`, data: JSON.stringify(data?.users) },
    { key: "organizations", label: `Organizations (${data?.organizations.length})`, data: JSON.stringify(data?.organizations) },
    { key: "attendees", label: `Attendees (${data?.attendees.length})`, data: JSON.stringify(data?.attendees) }, 
    { key: "transactions", label: `Transactions (${data?.transactions.length})`, data: JSON.stringify(data?.transactions) },
    { key: "groups", label: `Groups (${data?.groups.length})`, data: JSON.stringify(data?.groups) },
    { key: "plans", label: `Plans (${data?.plans.length})`, data: JSON.stringify(data?.plans) },
  ];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">MongoDB Data Dump</h1>
      <Tabs defaultValue={sections[0].key} className="w-full">
        <TabsList className="flex flex-wrap gap-2 bg-neutral-900 rounded-lg p-2 mb-4">
          {sections.map(section => (
            <TabsTrigger
              key={section.key}
              value={section.key}
              className="data-[state=active]:bg-neutral-800 data-[state=active]:text-white px-4 py-2 rounded text-sm font-medium"
            >
              {section.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {sections.map(section => (
          <TabsContent key={section.key} value={section.key} className="focus:outline-none">
            <div className="bg-neutral-900 rounded-lg p-4">
              <JsonViewer data={section.data} />
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
