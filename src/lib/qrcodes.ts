/**
 * Generate a secure QR code data value for a given ticket id.
 * The QR code data is a signed string containing the ticket id and a timestamp.
 * 
 * @param ticketId - The unique ticket id
 * @returns The QR code data string
 */
export async function generateQrCodeData(ticketId: string): Promise<string> {
  // Use a secret from environment for signing
  const secret = process.env.QR_CODE_SECRET ?? "TEST_SECRET"

  // Use a timestamp for freshness
  const issuedAt = Date.now()

  // Compose payload
  const payload = `${ticketId}:${issuedAt}`

  // Use HMAC-SHA256 for signing
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const signatureBuffer = await crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode(payload)
  )
  // Convert signature to base64url
  function toBase64Url(buffer: ArrayBuffer): string {
    return Buffer.from(buffer)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '')
  }
  const signature = toBase64Url(signatureBuffer)

  // Final QR code data: ticketId:issuedAt:signature
  return `${ticketId}:${issuedAt}:${signature}`
}
