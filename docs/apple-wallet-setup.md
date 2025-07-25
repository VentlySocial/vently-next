# Apple Wallet Pass Integration

This document explains how to set up and use the Apple Wallet pass functionality for Vently events and tickets.

## Overview

The Apple Wallet pass integration allows users to add their event tickets directly to their Apple Wallet app, providing a convenient way to access tickets and enable features like location-based notifications.

## Features

- **QR Code Integration**: Each pass contains a QR code with the same secure data used for ticket validation
- **Event Information**: Displays event name, date, location, and ticket type
- **Location Services**: Provides location-based notifications when users are near the event venue
- **Dynamic Content**: Passes automatically expire after the event ends
- **Custom Styling**: Supports custom colors based on event branding

## Setup Requirements

### 1. Apple Developer Account

You need an Apple Developer account to create pass types and certificates:

1. Sign up for the [Apple Developer Program](https://developer.apple.com/programs/)
2. Access the [Certificates, Identifiers & Profiles](https://developer.apple.com/account/resources/certificates/list) section

### 2. Create Pass Type ID

1. Go to **Identifiers** → **Pass Type IDs**
2. Click the **+** button to create a new Pass Type ID
3. Enter a description (e.g., "Vently Event Tickets")
4. Click **Continue** and **Register**
5. Note the **Pass Type ID** (format: `pass.com.yourcompany.vently`)

### 3. Create Pass Certificate

1. Select your Pass Type ID and click **Edit**
2. Under **Pass Certificates**, click **Create Certificate**
3. Follow the instructions to create a Certificate Signing Request (CSR)
4. Upload the CSR and download the certificate
5. Convert the certificate to `.p12` format:
   ```bash
   openssl pkcs12 -export -in certificate.cer -inkey private.key -out certificate.p12
   ```

### 4. Environment Variables

Add the following environment variables to your `.env.local` file:

```env
# Apple Wallet Configuration
APPLE_TEAM_ID=your_team_id
APPLE_PASS_TYPE_ID=pass.com.yourcompany.vently
APPLE_CERTIFICATE_PATH=/path/to/your/certificate.p12
APPLE_CERTIFICATE_PASSWORD=your_certificate_password
APPLE_ORGANIZATION_NAME=Vently
APPLE_PASS_DESCRIPTION=Event Ticket
```

### 5. Certificate Storage

Store your `.p12` certificate file securely. For production, consider:

- Using a secure file storage service (AWS S3, Google Cloud Storage)
- Storing the certificate in a secure environment variable
- Using a secrets management service

## Usage

### Basic Usage

```typescript
import { appleWalletService } from '@/lib/apple-wallet-service';

// Generate a pass for a specific ticket
const { buffer, filename } = await appleWalletService.generatePassForTicket('ticket_id_here');
```

### React Component

```tsx
import { AppleWalletPassButton } from '@/components/apple-wallet-pass-button';

function TicketCard({ ticketId }: { ticketId: string }) {
  return (
    <div>
      <h3>Your Ticket</h3>
      <AppleWalletPassButton ticketId={ticketId}>
        Add to Apple Wallet
      </AppleWalletPassButton>
    </div>
  );
}
```

### API Endpoint

Users can download passes via the API endpoint:

```
GET /api/apple-wallet-pass/[ticketId]
```

This returns a `.pkpass` file that can be opened directly in Apple Wallet.

## Pass Content

Each pass includes:

### Primary Fields
- **Event Name**: The name of the event

### Secondary Fields
- **Date**: Formatted event date and time
- **Location**: Event venue name

### Auxiliary Fields
- **Ticket Type**: The specific ticket tier name
- **Attendee**: The attendee's name (if available)

### QR Code
- Contains the same secure QR code data used for ticket validation
- Format: `ticketId:timestamp:signature`

### Location Services
- Automatically includes venue coordinates (if available)
- Provides location-based notifications

## Customization

### Colors

Passes automatically use the event's primary color if available:

```typescript
// The pass will use the event's primary_color field
if (event.primary_color) {
  template.setColors({
    labelColor: 'rgb(255, 255, 255)',
    foregroundColor: 'rgb(255, 255, 255)',
    backgroundColor: event.primary_color,
  });
}
```

### Images

To add event images to passes, implement image fetching logic:

```typescript
// In apple-wallet-pass.ts
if (event.flyer_image_id) {
  const eventImage = await fetchEventImage(event.flyer_image_id);
  if (eventImage) {
    template.images.add('icon', eventImage);
    template.images.add('logo', eventImage);
  }
}
```

### Expiration

Passes automatically expire:
- After the event ends (if end date is set)
- 24 hours after the event starts (if no end date)

## Error Handling

The service provides detailed error handling:

```typescript
try {
  const pass = await appleWalletService.generatePassForTicket(ticketId);
} catch (error) {
  if (error.code === 'TICKET_NOT_FOUND') {
    // Handle missing ticket
  } else if (error.code === 'CONFIG_ERROR') {
    // Handle configuration issues
  }
}
```

## Testing

### Development Testing

For development, the service uses fallback configuration:

```typescript
// Automatically used if environment variables are not set
const fallbackConfig = {
  teamId: 'TEAM_ID_PLACEHOLDER',
  passTypeId: 'PASS_TYPE_ID_PLACEHOLDER',
  certificatePath: '/path/to/certificate.p12',
  certificatePassword: 'password',
  organizationName: 'Vently',
  passDescription: 'Event Ticket',
};
```

### Production Testing

1. Use real Apple Developer credentials
2. Test with actual device (simulator may not work)
3. Verify pass appears correctly in Apple Wallet
4. Test QR code scanning functionality

## Security Considerations

1. **Certificate Security**: Keep your `.p12` certificate secure and never commit it to version control
2. **QR Code Security**: QR codes use the same secure signing as regular tickets
3. **Access Control**: Consider implementing authentication for pass downloads
4. **Rate Limiting**: Implement rate limiting on the API endpoint

## Troubleshooting

### Common Issues

1. **"Invalid Pass" Error**
   - Check certificate validity and password
   - Verify Pass Type ID matches certificate
   - Ensure Team ID is correct

2. **Pass Not Appearing in Wallet**
   - Check device compatibility (iOS 6+ required)
   - Verify pass format is correct
   - Test with different devices

3. **QR Code Not Scanning**
   - Verify QR code data format
   - Check that the same validation logic is used
   - Test with different QR code scanners

### Debug Mode

Enable debug logging by setting:

```env
DEBUG=passkit-generator:*
```

## Dependencies

- `passkit-generator`: Core library for generating Apple Wallet passes
- `next-qrcode`: QR code generation (already included in project)
- `sonner`: Toast notifications for user feedback

## Support

For issues with Apple Wallet integration:

1. Check Apple's [PassKit Programming Guide](https://developer.apple.com/documentation/walletpasses)
2. Verify certificate and Pass Type ID configuration
3. Test with Apple's [Pass Testing Tool](https://developer.apple.com/documentation/walletpasses/testing_passes) 