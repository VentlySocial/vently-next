import { MapIcon } from "lucide-react";
import StaticMap from "@/components/static-map";

export function VentlyMap({ props }: { props: { lat: number, long: number, mapsApiKey: string } }) {
    const { lat, long, mapsApiKey } = props;
    return (
        lat !== 360 && long !== 360 ? (
            <div className="flex gap-4">
                <div className="flex-shrink-0 flex items-start justify-center w-5 h-full pt-2">
                    <MapIcon className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex-1">
                    <StaticMap
                        lat={lat}
                        long={long}
                        mapsApiKey={mapsApiKey}
                    />
                </div>
            </div>
        ) : null
    );
}