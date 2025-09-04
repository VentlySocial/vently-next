"use server"

import { v4 as uuidv4 } from 'uuid'
import { generateSignedUploadRequest } from '../aws/image-upload'

/**
 * Retrieves the profile photo URL for a given Instagram username.
 * Returns null if not found or on error.
 * 
 * @param username Instagram username (without @)
 */
async function getInstagramProfilePhotoUrl(username: string): Promise<string | null> {
  if (!username || typeof username !== 'string') return null

  const username_clean = username.replace('@', '')

  // Instagram blocks most scraping, but public profile info is available via this endpoint
  const url = `https://www.instagram.com/${encodeURIComponent(username_clean)}/?__a=1&__d=dis`
  try {
    const res = await fetch(url, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (compatible; VentlyBot/1.0; +https://vent.ly)'
      },
      cache: 'no-store'
    })

    if (!res.ok) {
      return null
    }

    const data = await res.json()
    // Instagram's response structure may change, but as of 2024:
    // data.graphql.user.profile_pic_url_hd
    // data.graphql.user.is_private
    const user = data?.graphql?.user
    if (!user) return null

    return user.profile_pic_url_hd || user.profile_pic_url || null
  } catch {
    return null
  }
}

export async function downloadAndUploadInstagramProfilePhoto(username: string): Promise<string | null> {
    const url = await getInstagramProfilePhotoUrl(username)
    if (!url) return null

    const fileExtension = url.split('.').pop() || 'jpg'

    const imageBuffer = await getImage(url)
    if (!imageBuffer) return null

    return await uploadImage(imageBuffer, fileExtension)

}

async function getImage(url: string) : Promise<Buffer | null> {

    const response = await fetch(url)
    if (!response.ok) return null

    const imageBuffer = Buffer.from(await response.arrayBuffer())

    return imageBuffer
}

export async function uploadImage(imageBuffer: Buffer, fileExtension: string) {
    const imageId = uuidv4()
    const s3Key = `${imageId}.${fileExtension}`
    const imageUrl = await generateSignedUploadRequest({
        fileName: s3Key,
        contentType: "image/jpeg",
        fileSize: imageBuffer.length,
    })


    function readableBufferStream(ab: Buffer) {
      return new ReadableStream({
        start(controller) {
          controller.enqueue(ab)
          controller.close()
        }
      })
    }

    const response = await fetch(imageUrl.url, {
        method: 'PUT',
        body: readableBufferStream(imageBuffer),
        headers: {
            'Content-Type': `image/${fileExtension}`,
        },
    })

    if (response.ok) {
        return imageUrl.imageId
    }
    return null
}