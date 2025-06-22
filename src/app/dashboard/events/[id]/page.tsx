import EventDetailsCard from "../_components/event-details-card";
import ManageCard from "../_components/manage-card";
import { UnderlinedTabs, UnderlinedTabsContent, UnderlinedTabsList, UnderlinedTabsTrigger } from "../_components/underlined-tabs";

const EventPage = () => {
    return (
        <div>
            <UnderlinedTabs defaultValue="details">
                <UnderlinedTabsList>
                    <UnderlinedTabsTrigger value="details">Details</UnderlinedTabsTrigger>
                    <UnderlinedTabsTrigger value="people">People</UnderlinedTabsTrigger>
                    <UnderlinedTabsTrigger value="blasts">Blasts</UnderlinedTabsTrigger>
                </UnderlinedTabsList>
                <UnderlinedTabsContent value="details">
                    <div className="flex flex-col gap-[24px]">
                        <EventDetailsCard />
                        <ManageCard />
                    </div>
                </UnderlinedTabsContent>
                <UnderlinedTabsContent value="people">People content</UnderlinedTabsContent>
                <UnderlinedTabsContent value="blasts">Blasts content</UnderlinedTabsContent>
            </UnderlinedTabs>
        </div>
    );
}

export default EventPage;