import type { Media } from '@/payload-types'

export function getImageUrl(media: Media | string | null | undefined): string {
  if (!media) return ''
  if (typeof media === 'string') {
    return `${process.env.MEDIA_URL}/${media}`
  }
  if (media.url) return media.url
  if (!media.filename) return ''
  return `${process.env.MEDIA_URL}/${media.filename}`
}
