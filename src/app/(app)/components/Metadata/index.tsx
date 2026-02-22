import { Post, Page } from '@/payload-types'
import { Metadata } from 'next'
import {getImageUrl} from "@/utilities/getImageUrl";

const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'Site'

export const meta = async (args: { doc: Page | Post }): Promise<Metadata> => {

  const { doc } = args || {}
  const meta = doc?.meta

  const ogImage = typeof doc?.meta?.image === 'object' &&
    doc.meta.image !== null &&
    getImageUrl(doc.meta.image)

  return {
    title: meta?.title || siteName,
    description: meta?.description || '',
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || ''),
    alternates: {
      canonical: meta?.canonical,
    },
    openGraph: {
      title: meta?.title || siteName,
      description: meta?.description || '',
      url: `${process.env.NEXT_PUBLIC_SITE_URL}/${doc?.slug && Array.isArray(doc?.slug) ? doc?.slug.join('/') : ''}`,
      siteName: meta?.siteName || siteName,
      images: ogImage
        ? [
          {
            url: ogImage
          }
        ] : undefined,
      locale: 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: meta?.title || siteName,
      description: meta?.description || ``,
      images: ogImage
        ? [
          {
            url: ogImage,
          }
        ] : undefined,
    },
  }
}
