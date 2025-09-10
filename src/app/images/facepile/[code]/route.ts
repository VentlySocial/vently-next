import { NextRequest, NextResponse } from 'next/server'
import { groupService } from '@/dal/services/mobile/group-service'
import { getGroupResponse } from '@/dal/dto/mobile-api/responses/group.response'
import { getImageUrl } from '@/lib/images'
import sharp from 'sharp'

// Generate a mobile preview facepile image for a group invite code
export async function GET(_req: NextRequest, { params }: { params: Promise<{ code?: string }> }) {
  const { code } = await params

  if (!code) {
    return new NextResponse('Missing invite code', { status: 400 })
  }

  const cleanCode = code.replace(/\.jpg$/, '')

  const group = await groupService.getGroupByInviteCode(cleanCode)
  if (!group) {
    return new NextResponse('Group not found', { status: 404 })
  }

  const groupResp = await getGroupResponse(group)

  const title = groupResp.name || 'Group'
  const memberPhotos = (groupResp.members || [])
    .map(m => m.photo_id)
    .filter(Boolean)
    .slice(0, 12) as string[]

  // Layout config (mobile portrait)
  const width = 1080
  const height = 1920
  const padding = 64
  const titleFontSize = 96
  const gap = 24
  const avatarSize = 220

  // Compute grid positions for up to 12 avatars (3 cols x 4 rows)
  const cols = 3
  const gridWidth = cols * avatarSize + (cols - 1) * gap

  const titleY = padding + titleFontSize
  const gridStartY = titleY + 48
  const gridStartX = (width - gridWidth) / 2

  const bg = '#0B0B0F'
  const titleColor = '#FFFFFF'

  const imageNodes = memberPhotos.map((imgId, idx) => {
    const col = idx % cols
    const row = Math.floor(idx / cols)
    const x = gridStartX + col * (avatarSize + gap)
    const y = gridStartY + row * (avatarSize + gap)
    const href = imgId && imgId.length > 0 ? getImageUrl(imgId) : "/profile.jpg"
    const clipId = `clip-${idx}`
    return `
      <defs>
        <clipPath id="${clipId}">
          <circle cx="${x + avatarSize / 2}" cy="${y + avatarSize / 2}" r="${avatarSize / 2}" />
        </clipPath>
      </defs>
      <image href="${href}"
             x="${x}" y="${y}"
             width="${avatarSize}" height="${avatarSize}"
             preserveAspectRatio="xMidYMid slice"
             clip-path="url(#${clipId})" />
      <circle cx="${x + avatarSize / 2}" cy="${y + avatarSize / 2}" r="${avatarSize / 2}"
              fill="transparent" stroke="#1F2937" stroke-width="4" />
    `
  }).join('\n')

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="100%" height="100%" fill="${bg}" />
  <text x="${width / 2}" y="${titleY}" text-anchor="middle" font-size="${titleFontSize}" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial" fill="${titleColor}" font-weight="700">${escapeXml(title)}</text>
  ${imageNodes}
</svg>`

  try {
    // Convert SVG to JPEG using sharp
    const jpeg = await sharp(Buffer.from(svg))
      .jpeg({ quality: 85 })
      .toBuffer()

    function readableBufferStream(ab: Buffer) {
        return new ReadableStream({
          start(controller) {
            controller.enqueue(ab)
            controller.close()
          }
        })
      }

    return new NextResponse(readableBufferStream(jpeg), {
      status: 200,
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'public, max-age=600, s-maxage=600',
      },
    })
  } catch (error) {
    console.error('Error converting SVG to JPEG:', error)
    return new NextResponse('Error generating image', { status: 500 })
  }
}

function escapeXml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
