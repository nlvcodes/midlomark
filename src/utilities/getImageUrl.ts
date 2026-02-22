import type { Media } from '@/payload-types'

export function getImageUrl(media: Media | string | null | undefined): string {
  if (!media) return ''
  const filename = typeof media === 'string' ? media : media.filename
  if (!filename) return ''
  return `${process.env.MEDIA_URL}/${filename}`
}
