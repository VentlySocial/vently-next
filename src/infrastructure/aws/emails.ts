import 'server-only';

import { SESClient, SendEmailCommand, SendRawEmailCommand } from '@aws-sdk/client-ses';
import { fromTemporaryCredentials } from '@aws-sdk/credential-providers';
import { config } from '@/configs/config';
import { TicketDTO } from '@/dal/dto/tickets.dto';
import { eventService } from '@/dal/services/event-service';
import { userService } from '@/dal/services/user-service';
import { attendeeService } from '@/dal/services/attendee-service';
import { organizationService } from '@/dal/services/organization-service';
import { getConfirmationEmail } from './email-templates';

// Email service interfaces
export interface EmailAddress {
  email: string;
  name?: string;
}

export interface EmailAttachment {
  filename: string;
  content: Buffer | string;
  contentType: string;
}

export interface SendEmailParams {
  from: EmailAddress;
  to: EmailAddress[];
  cc?: EmailAddress[];
  bcc?: EmailAddress[];
  subject: string;
  text?: string;
  html?: string;
  attachments?: EmailAttachment[];
  replyTo?: EmailAddress;
}


export class EmailServiceError extends Error {
  constructor(message: string, public readonly code?: string) {
    super(message);
    this.name = 'EmailServiceError';
  }
}

export class EmailService {
  private sesClient: SESClient;
  private defaultFromEmail: string;
  private defaultFromName: string;

  constructor() {
    this.sesClient = new SESClient({
      region: config.aws.region,
      credentials: fromTemporaryCredentials({
        params: {
          RoleArn: config.email.roleArn,
        },
      }),
    });

    this.defaultFromEmail = 'noreply@vently.com';
    this.defaultFromName = 'Vently';
  }

  /**
   * Send a simple email with text and/or HTML content
   */
  async sendEmail(params: SendEmailParams): Promise<string> {
    try {
      const command = new SendEmailCommand({
        Source: this.formatEmailAddress(params.from),
        Destination: {
          ToAddresses: params.to.map(this.formatEmailAddress),
          CcAddresses: params.cc?.map(this.formatEmailAddress),
          BccAddresses: params.bcc?.map(this.formatEmailAddress),
        },
        Message: {
          Subject: {
            Data: params.subject,
            Charset: 'UTF-8',
          },
          Body: {
            ...(params.text && {
              Text: {
                Data: params.text,
                Charset: 'UTF-8',
              },
            }),
            ...(params.html && {
              Html: {
                Data: params.html,
                Charset: 'UTF-8',
              },
            }),
          },
        },
        ...(params.replyTo && {
          ReplyToAddresses: [this.formatEmailAddress(params.replyTo)],
        }),
      });

      const response = await this.sesClient.send(command);
      return response.MessageId || '';
    } catch (error) {
      throw new EmailServiceError(
        `Failed to send email: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error.name : undefined
      );
    }
  }

  /**
   * Send an email with attachments using raw email format
   */
  async sendEmailWithAttachments(params: SendEmailParams): Promise<string> {
    if (!params.attachments || params.attachments.length === 0) {
      return this.sendEmail(params);
    }

    try {
      const boundary = `boundary-${Date.now()}-${Math.random().toString(36).substring(2)}`;
      const message = this.buildRawEmailMessage(params, boundary);

      const command = new SendRawEmailCommand({
        RawMessage: {
          Data: message,
        },
      });

      const response = await this.sesClient.send(command);
      return response.MessageId || '';
    } catch (error) {
      throw new EmailServiceError(
        `Failed to send email with attachments: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error.name : undefined
      );
    }
  }

  /**
   * Format email address for SES
   */
  private formatEmailAddress(emailAddress: EmailAddress): string {
    return emailAddress.name 
      ? `${emailAddress.name} <${emailAddress.email}>`
      : emailAddress.email;
  }

  /**
   * Build raw email message with attachments
   */
  private buildRawEmailMessage(params: SendEmailParams, boundary: string): Buffer {
    const headers = [
      `From: ${this.formatEmailAddress(params.from)}`,
      `To: ${params.to.map(this.formatEmailAddress).join(', ')}`,
      `Subject: ${params.subject}`,
      `MIME-Version: 1.0`,
      `Content-Type: multipart/mixed; boundary="${boundary}"`,
      ...(params.replyTo ? [`Reply-To: ${this.formatEmailAddress(params.replyTo)}`] : []),
      '',
      `--${boundary}`,
      `Content-Type: multipart/alternative; boundary="${boundary}-alt"`,
      '',
    ];

    const bodyParts = [];
    
    if (params.text) {
      bodyParts.push(
        `--${boundary}-alt`,
        `Content-Type: text/plain; charset=UTF-8`,
        `Content-Transfer-Encoding: 7bit`,
        '',
        params.text,
        ''
      );
    }

    if (params.html) {
      bodyParts.push(
        `--${boundary}-alt`,
        `Content-Type: text/html; charset=UTF-8`,
        `Content-Transfer-Encoding: 7bit`,
        '',
        params.html,
        ''
      );
    }

    bodyParts.push(`--${boundary}-alt--`);

    // Add attachments
    if (params.attachments) {
      for (const attachment of params.attachments) {
        const content = typeof attachment.content === 'string' 
          ? Buffer.from(attachment.content, 'utf-8')
          : attachment.content;
        
        bodyParts.push(
          `--${boundary}`,
          `Content-Type: ${attachment.contentType}; name="${attachment.filename}"`,
          `Content-Disposition: attachment; filename="${attachment.filename}"`,
          `Content-Transfer-Encoding: base64`,
          '',
          content.toString('base64'),
          ''
        );
      }
    }

    bodyParts.push(`--${boundary}--`);

    return Buffer.from([...headers, ...bodyParts].join('\r\n'));
  }


  async sendConfirmationEmail(tickets: TicketDTO[]) {

    const event = await eventService.getEventById(tickets[0].event_id);
    if (!event) {
      throw new Error('Event not found');
    }

    const attendee = await attendeeService.getAttendeeById(tickets[0].attendee_id);
    if (!attendee) {
      throw new Error('Attendee not found');
    }

    const user = await userService.getUserById(attendee.user_id!);
    if (!user) {
      throw new Error('User not found');
    }

    const organization = await organizationService.getOrganizationById(event.organization_id);
    if (!organization) {
      throw new Error('Organization not found');
    }

    const startDatePST = new Date(event.event_times.start_date).toLocaleString('en-US', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const qrCodes = await Promise.all(tickets.map(async (ticket) => ({ ticketType: event.ticket_tiers!.find(a=>a.id === ticket.ticket_tier_id)?.name ?? "Unknown", qrCodeUrl: (config.debug.enabled ? "https://dev.vently.com/" : "https://www.vently.com/") + "images/qr/" + ticket.id!.toString() })));
    const applePassUrl = (config.debug.enabled ? "https://dev.vently.com/" : "https://www.vently.com/") + "api/apple-wallet-pass/" + event.id! + "/" + user.id!;
    const confirmationEmailHtml = getConfirmationEmail(event.name, startDatePST, event.location.name ?? event.location.address ?? event.location.city ?? event.location.state ?? 'TBD', event.location.address ?? 'TBD', 'https://www.vently.com/e/' + event.id!, user.first_name, organization.name, qrCodes, applePassUrl);
    

    if (user.email) {

    await this.sendEmail({
      from: { email: this.defaultFromEmail, name: this.defaultFromName },
      to: [{ email: user.email, name: user.first_name }],
        subject: 'Your event tickets are ready: ' + event.name,
        html: confirmationEmailHtml,
      });
    }
  }
}

// Create and export a default email service instance
export const emailService = new EmailService()