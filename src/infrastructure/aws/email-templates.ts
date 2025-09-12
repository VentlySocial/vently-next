import path from 'path';
import fs from 'fs';

enum EmailTemplate {
    CONFIRMATION = 'confirmation',
}

function getEmailTemplate(templateName: EmailTemplate): string {
    const templatePath = path.join(process.cwd(), 'assets', `${templateName}.html`);
    const template = fs.readFileSync(templatePath, 'utf8');
    return template;
}

export function getConfirmationEmail(eventName: string, eventDate: string, eventLocation: string, eventAddress: string, eventUrl: string, userName: string, organizerName: string, tickets: { ticketType: string, qrCodeUrl: string }[], applePassUrl: string) {
    const template = getEmailTemplate(EmailTemplate.CONFIRMATION);
    const emailContent = template
        .replace(/{{eventName}}/g, eventName)
        .replace(/{{eventDate}}/g, eventDate)
        .replace(/{{eventLocation}}/g, eventLocation)
        .replace(/{{eventAddress}}/g, eventAddress)
        .replace(/{{eventUrl}}/g, eventUrl)
        .replace(/{{userName}}/g, userName)
        .replace(/{{organizerName}}/g, organizerName)
        .replace(/{{applePassUrl}}/g, applePassUrl)
        .replace(/{{qrcodes}}/g, () => {
            return tickets.map(ticket => `
                <div class="ticket-qr">
                    <p><strong>Ticket Type:</strong> ${ticket.ticketType}</p>
                    <img src="${ticket.qrCodeUrl}" alt="QR Code for ${ticket.ticketType}" style="width: 150px; height: 150px;" />
                </div>
            `).join('');
        });
    return emailContent;
}