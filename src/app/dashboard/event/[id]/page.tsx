import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const EventPage = () => {
    return (
        <div>
            <Tabs defaultValue="details">
                <TabsList> 
                    <TabsTrigger className="text-white bg-[#FFF]" value="details">Details</TabsTrigger>
                    <TabsTrigger className="text-white bg-[#FFF]" value="people">People</TabsTrigger>
                    <TabsTrigger className="text-white bg-[#FFF]" value="blasts">Blasts</TabsTrigger>
                </TabsList>
            </Tabs>
        </div>
    );
};

export default EventPage;