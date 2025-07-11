import { NextRequest, NextResponse } from 'next/server'
import { generateSignedDownloadUrl } from '@/infrastructure/aws/image-download'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id?: string }> }
) {

  const { id } = await params
  if (!id) {
    return new NextResponse('Missing key parameter', { status: 400 })
  }

  const imageUrl = await generateSignedDownloadUrl(id)

  console.log(imageUrl)

  const fetchRes = await fetch(imageUrl)
  if (!fetchRes.ok || !fetchRes.body)
    return new NextResponse('Image not found', { status: 404 })

  const contentType = fetchRes.headers.get('content-type') || fetchRes.headers.get('Content-Type') || 'application/octet-stream'
  return new NextResponse(fetchRes.body, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
