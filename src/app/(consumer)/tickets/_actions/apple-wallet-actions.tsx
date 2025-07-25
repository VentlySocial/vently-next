"use server"

import { sendPkpassMms } from "@/infrastructure/twilio/twilio-pkpass";

export async function sendAppleWalletPass(eventName: string, eventId: string, attendeeId: string, phoneNumber: string) {
    await sendPkpassMms({
        to: phoneNumber,
        attendeeId: attendeeId,
        eventId: eventId,
        eventName: eventName
    });
}