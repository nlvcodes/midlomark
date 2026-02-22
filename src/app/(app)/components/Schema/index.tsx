import type {EntitySeo, Media, Post, User, VideoProps, GlobalSetting, Address} from "@/payload-types";
import {lexicalToPlainText} from "@/utilities/lexicalToPlainText";
import {getServerSideURL} from "@/utilities/getURL";
import {getImageUrl} from "@/utilities/getImageUrl";


export const addArticle = (post: Post) => ({
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: post.title,
  image: typeof post.content?.image?.image !== 'string' ? getImageUrl(post.content?.image?.image) : '',
  datePublished: post.date,
  dateModified: post.updatedAt,
  author: post.content?.authors?.map((author: User) => ({
    '@type': 'Person',
    name: author.name,
    sameAs:
      author.socialLinks?.map((socialLink) => socialLink.fullLink),
  })),
  articleBody: lexicalToPlainText(post.content?.richText),
  mentions: post.meta?.seoMentions?.map((mention: EntitySeo) => (
      {
        '@type': mention.type,
        name: mention.name,
        sameAs: mention.sameAs?.map(link => link.source),
      }
    )
  ),
  about: post.meta?.seoAbout?.map((about: EntitySeo) => ({
    '@type': about.type,
    name: about.name,
    sameAs: about.sameAs?.map(link => link.source),
  })),
})


type BreadcrumbProps = {
  link?: string
  name: string
}[]

export const addBreadcrumbs = (breadcrumbs: BreadcrumbProps) => {

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((breadcrumb, index, arr) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: breadcrumb.name,
      item: breadcrumb.link && `${getServerSideURL()}${breadcrumb?.link}`,

    }))
  }
}

export const addImage = (image: Media) => {

  const imageCredit = {
    '@type': image?.credit?.creatorType || 'Organization',
    name: image?.credit?.creator || (process.env.NEXT_PUBLIC_SITE_NAME || 'Site'),
    sameAs: image?.credit?.creatorLink || (process.env.NEXT_PUBLIC_SITE_URL || '')
  }

  return {
    '@context': 'https://schema.org/',
    '@type': 'ImageObject',
    contentUrl: getImageUrl(image),
    creator: imageCredit,
  }
}

export const addVideo = async (props: VideoProps) => {

  const {
    video,
    videoName,
    creatorName,
    description,
    image,
    uploadDate,
    minutes,
    seconds
  } = props


  return {
    '@context':
      'https://schema.org',
    '@type':
      'VideoObject',
    name:
      `${videoName} | ${creatorName} | ${process.env.NEXT_PUBLIC_SITE_NAME || 'Site'}`,
    description:
      lexicalToPlainText(description),
    thumbnailUrl:
      typeof image?.image !== 'string' ? getImageUrl(image?.image) : '',
    uploadDate:
      uploadDate || ``,
    duration:
      `PT${minutes}M${seconds}S`,
    embedUrl:
      `https://www.youtube.com/embed/${video?.split('https://youtu.be/')[1]}`,
  }
}

type Props = GlobalSetting

export const addLogo = async (props: Props) => {

  const firstAddress = props.footerAddresses?.addresses?.[0]
  const address = typeof firstAddress === 'object' && firstAddress !== null ? firstAddress as Address : null

  const phone = props.phone?.phoneNumber
  const contactEmail = process.env.DEFAULT_CONTACT_EMAIL

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    url: getServerSideURL(),
    logo: {
      '@type': 'ImageObject',
      contentUrl: typeof props.logos?.landscapeLogo !== 'string' ? getImageUrl(props.logos?.landscapeLogo) : '',
    },
    sameAs: props.socialLinks?.map((link) => link.fullLink),
    name: props.businessName,
    ...(address ? {
      address: {
        '@type': 'PostalAddress',
        streetAddress: address.streetAddress,
        addressLocality: address.city,
        addressRegion: address.state,
        postalCode: address.zip,
        addressCountry: 'US',
      },
    } : {}),
    ...((contactEmail || phone) ? {
      contactPoint: {
        '@type': 'ContactPoint',
        ...(contactEmail ? { email: contactEmail } : {}),
        ...(phone ? { telephone: phone } : {}),
      },
    } : {}),
  }
}

