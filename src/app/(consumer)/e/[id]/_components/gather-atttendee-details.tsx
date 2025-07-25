import { Switch } from "@/components/ui/switch";
import { VentlyButton } from "@/components/vently-button";
import { saveAttendeeDetails } from "../_actions/checkout";
import { useState } from "react";

export function GatherAttendeeDetails({ eventId, onSaved }: { eventId: string, onSaved: () => void }) {
    const [allowSms, setAllowSms] = useState(false);

    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-row items-center gap-2">
                <Switch checked={allowSms} onCheckedChange={setAllowSms} />
                <p>Allow SMS messages from the event organizer</p>
            </div>
            <VentlyButton onClick={() => {
                saveAttendeeDetails(eventId, allowSms).then((res) => {
                    if (res.success) {
                        onSaved();
                    }
                });
            }}>
                Save
            </VentlyButton>
        </div>
    );
}