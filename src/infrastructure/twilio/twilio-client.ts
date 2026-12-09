import twilio from 'twilio';
import { config } from '../../configs/config';

export const twilioClient = config.twilio.sid && config.twilio.secret
  ? twilio(config.twilio.sid, config.twilio.secret, {
      accountSid: config.twilio.accountSid,
    })
  : twilio(config.twilio.accountSid, config.twilio.authToken);
