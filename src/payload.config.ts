import path from 'path'
import {BlocksFeature, FixedToolbarFeature, lexicalEditor} from '@payloadcms/richtext-lexical'
import {mongooseAdapter} from '@payloadcms/db-mongodb'
import {buildConfig} from 'payload'
import sharp from 'sharp'
import {fileURLToPath} from 'url'
import {resendAdapter} from '@payloadcms/email-resend'
import {
  StickyBanners,
  Categories,
  Addresses,
  Nav,
  Media,
  Pages,
  GlobalSettings,
  Posts,
  Users,
  Redirects,
  Footer,
} from '@/collections'
import {seoPlugin} from '@payloadcms/plugin-seo'
import {formBuilderPlugin} from "@payloadcms/plugin-form-builder";
import {searchPlugin} from '@payloadcms/plugin-search'
import {s3Storage} from '@payloadcms/storage-s3'
import ContentWithMedia from '@/blocks/ContentWithMedia/config'
import EntitySeo from '@/collections/EntitySeo'
import {Page, Post} from '@/payload-types'
import {GenerateDescription, GenerateImage, GenerateTitle, GenerateURL} from '@payloadcms/plugin-seo/types'
import {Industries} from "@/collections/Industries/config";
import {searchFields} from '@/search/fieldOverrides'
import {beforeSyncWithSearch} from '@/search/beforeSync'
import {blurDataUrlsPlugin} from "@oversightstudio/blur-data-urls";

const generateTitle: GenerateTitle<Post | Page> = ({doc}) => {
  return doc?.title ? `${doc.title} | ${siteName}` : siteName
}

const generateDescription: GenerateDescription<Post> = ({doc}) => {
  return doc?.content?.description || ``
}

const generateURL: GenerateURL<Post | Page> = ({doc}) => {
  return doc?.slug && doc?.slug !== 'home'
    ? `${process.env.NEXT_PUBLIC_SITE_URL!}/${doc.slug}`
    : process.env.NEXT_PUBLIC_SITE_URL!
}

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)


const mediaUrl = process.env.MEDIA_URL || ''
const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'Site'

export default buildConfig({
  editor: lexicalEditor({
    features: ({defaultFeatures}) => [
      ...defaultFeatures,
      FixedToolbarFeature(),
      BlocksFeature({
        blocks: [ContentWithMedia],
      }),
    ],
  }),
  defaultDepth: 1,
  collections: [
    Pages,
    Categories,
    Posts,
    Media,
    Users,
    Addresses,
    Redirects,
    EntitySeo,
    StickyBanners,
    Industries
  ],
  plugins: [
    blurDataUrlsPlugin({
      enabled: true,
      collections: [Media],
      blurOptions: {
        blur: 4,
        width: 32,
        height: "auto"
      }
    }),
    formBuilderPlugin({
      fields: {
        text: true,
        textarea: true,
        email: true,
        message: true,
        select: true,
        checkbox: true,
        country: false,
        payment: false,
        state: false,
      },
      defaultToEmail: process.env.DEFAULT_CONTACT_EMAIL || '',
      formOverrides: {
        admin: {
          group: 'Forms'
        }
      },
      formSubmissionOverrides: {
        admin: {
          group: 'Forms',
        },
      }
    }),
    s3Storage({
      collections: {
        ['media']:
          {generateFileURL: ({filename}) => {
            return `${mediaUrl}/${filename}`
            }},
      },
      bucket: process.env.S3_BUCKET_NAME || ``,
      config: {
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || ``,
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || ``,
        },
        region: process.env.S3_REGION,
        endpoint: process.env.S3_ENDPOINT,
      },
    }),
    seoPlugin({
      generateURL,
      generateTitle,
      generateImage: ({doc}) => doc?.content?.image.image,
      generateDescription: ({doc}) => doc?.content?.description,
      uploadsCollection: 'media',
    }),
    searchPlugin({
      collections: ['posts', 'pages', 'industries'],
      beforeSync: beforeSyncWithSearch,
      searchOverrides: {
        fields: ({defaultFields}) => {
          return [...defaultFields, ...searchFields]
        },
        admin: {
          group: 'Admin',
        }
      }
    })
  ],
  globals: [Nav, GlobalSettings, Footer],
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: process.env.MONGODB_URI || '',
  }),
  cors: [
    `${process.env.NEXT_PUBLIC_SITE_URL}`,
  ],
  csrf: [
    `${process.env.NEXT_PUBLIC_SITE_URL}`,
  ],
  admin: {
    components: {
      graphics: {
        Icon: {
          path: '/src/components/Icon.tsx',
          exportName: 'Icon'
        },
        Logo: {
          path: '/src/components/Logo.tsx',
          exportName: 'Logo'
        },
      },
    },
    livePreview: {
      collections: ['industries', 'posts', 'pages']
    },
    meta: {
      titleSuffix: `- ${siteName}`,
      description: `${siteName} CMS. Edit and add pages, blogs, and more to the website.`,
      openGraph: {
        description: `${siteName} CMS. Edit and add pages, blogs, and more to the website.`,
        siteName,
      },
    },
    user: Users.slug,
    ...(process.env.NODE_ENV !== 'production' ? {
      autoLogin: {
        email: 'dev@payloadcms.com',
        password: 'test',
      },
    } : {}),
    routes: {
      logout: '/logout',
    },
  },
  graphQL: {
    disable: true,
  },
  email: resendAdapter({
    defaultFromAddress: process.env.DEFAULT_FROM_EMAIL || 'noreply@example.com',
    defaultFromName: process.env.DEFAULT_FROM_NAME || siteName,
    apiKey: process.env.RESEND_API_KEY || '',
  }),
  async onInit(payload) {
    if (process.env.NODE_ENV !== 'production') {
      const existingUsers = await payload.find({
        collection: 'users',
        limit: 1,
      })

      if (existingUsers.docs.length === 0) {
        await payload.create({
          collection: 'users',
          data: {
            email: 'dev@payloadcms.com',
            password: 'test',
            name: 'Dev Admin',
            role: 'admin',
          },
        })
      }
    }
  },
  sharp,
})
