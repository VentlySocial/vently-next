import twilio from 'twilio';
import { config } from '../../configs/config';

const client = twilio(config.twilio.accountSid, config.twilio.authToken);

interface SendPkpassMmsParams {
  to: string;
  attendeeId: string;
  eventId: string;
  eventName: string
}

/**
 * Sends a pkpass file via MMS using Twilio.
 * @param params - { to: recipient phone number, mediaUrl: public URL to pkpass, body?: optional message }
 * @returns Promise<boolean> - true if sent, false otherwise
 */
export async function sendPkpassMms(params: SendPkpassMmsParams): Promise<boolean> {
  try {
    await client.messages.create({
      to: params.to,
      from: "MGd7b3872a777a96d2c932019bd175d815",
      body: `Here is your Apple Wallet passes for ${params.eventName}!`,
      mediaUrl: ["https://" + (config.debug.enabled ? "dev" : "www") + ".vently.com/api/apple-wallet-pass/" + params.eventId + "/" + params.attendeeId],
    });
    return true;
  } catch (error) {
    console.error('Error sending pkpass MMS:', error);
    return false;
  }
}
