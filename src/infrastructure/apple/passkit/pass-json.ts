import { PhysicalLocation } from "@/dal/dto/physical-location.dto";
import fs from 'fs';
import { PKPass, PassProps } from 'passkit-generator';

export async function generatePass(eventName: string, eventDate: Date, eventSeat: string, eventLocation: PhysicalLocation, ticketId: string) {
  const passProps: PassProps = {
    description: "Event Pass",
    organizationName: "Vently",
    teamIdentifier: "93DLE8Z9ZZ",
    passTypeIdentifier: "pass.com.synergetechsolutions.concerts",
    backgroundColor: "rgb(0,0,0)",
    foregroundColor: "rgb(204,204,204)",
    labelColor: "rgb(129,140,248)",
    serialNumber: ticketId,
    relevantDate: eventDate.toISOString(),
    sharingProhibited: false,
    formatVersion: 1,
    locations: [
      {
        longitude: eventLocation.coordinates.longitude,
        latitude: eventLocation.coordinates.latitude
      }
    ],
    eventTicket: {
      primaryFields: [
        {
          key: "event",
          label: "Event",
          value: eventName
        }
      ],
      auxiliaryFields: [
        {
          key: "seat",
          label: "Ticket",
          value: eventSeat
        }
      ],
      backFields: [
       
      ],
      headerFields: [
        {
          key: "event",
          label: eventDate.toLocaleTimeString(),
          value: eventDate.toLocaleDateString()
        }
      ],
      secondaryFields: [
        {
          key: "date",
          label: "Event",
          value: eventName
        }
      ]
    }
  };

  const pass = new PKPass({}, getCertificates(), passProps);
  pass.type = "eventTicket";
  pass.addBuffer("icon.png", fs.readFileSync(process.cwd() +'/src/infrastructure/apple/passkit/assets/icon.png'));
  pass.addBuffer("logo.png", fs.readFileSync(process.cwd() +'/src/infrastructure/apple/passkit/assets/logo.png'));
  pass.addBuffer("strip.png", fs.readFileSync(process.cwd() +'/src/infrastructure/apple/passkit/assets/strip.png'));
  pass.setBarcodes({
    message: ticketId,
    format: "PKBarcodeFormatQR",
    messageEncoding: "iso-8859-1"
  });
  pass.auxiliaryFields.push({
    key: "seat",
    label: "Ticket",
    value: eventSeat
  });
  pass.headerFields.push({
    key: "date",
    label: eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    value: eventDate.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
  });
  pass.secondaryFields.push({
    key: "event",
    label: "Event",
    value: eventName
  });
  return pass;
}

function getCertificates() {
  return {
    wwdr: fs.readFileSync(process.cwd() +'/src/infrastructure/apple/passkit/assets/AppleWWDRCAG4.pem'),
    signerCert: fs.readFileSync(process.cwd() +'/src/infrastructure/apple/passkit/assets/signerCert.pem'),
    signerKey: fs.readFileSync(process.cwd() +'/src/infrastructure/apple/passkit/assets/signerKey.pem'),
    signerKeyPassphrase: 'password'
  }
}