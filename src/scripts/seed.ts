import { getPayload } from 'payload'
import { loadEnv } from 'payload/node'

loadEnv()

const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'My Site'
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

function lexicalParagraph(text: string) {
  return {
    root: {
      type: 'root',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: null,
      children: [
        {
          type: 'paragraph',
          version: 1,
          children: [
            {
              type: 'text',
              version: 1,
              text,
              format: 0,
              style: '',
            },
          ],
          direction: null,
          format: '' as const,
          indent: 0,
          textFormat: 0,
        },
      ],
    },
  }
}

async function seed() {
  const payload = await getPayload({
    config: await import('../payload.config').then((m) => m.default),
  })

  payload.logger.info('Starting seed...')

  // 1. Seed admin user
  const existingUsers = await payload.find({
    collection: 'users',
    limit: 1,
  })

  let adminUser
  if (existingUsers.docs.length === 0) {
    adminUser = await payload.create({
      collection: 'users',
      data: {
        email: 'dev@payloadcms.com',
        password: 'test',
        name: 'Dev Admin',
        role: 'admin',
      },
    })
    payload.logger.info('Created admin user: dev@payloadcms.com / test')
  } else {
    adminUser = existingUsers.docs[0]
    payload.logger.info('Admin user already exists, skipping')
  }

  // 2. Seed address
  const existingAddresses = await payload.find({
    collection: 'addresses',
    limit: 1,
  })

  let address
  if (existingAddresses.docs.length === 0) {
    address = await payload.create({
      collection: 'addresses',
      data: {
        locationName: 'Main Office',
        streetAddress: '123 Main St',
        city: 'Richmond',
        state: 'VA',
        zip: '23220',
      },
    })
    payload.logger.info('Created placeholder address')
  } else {
    address = existingAddresses.docs[0]
    payload.logger.info('Address already exists, skipping')
  }

  // 3. Seed categories
  const existingCategories = await payload.find({
    collection: 'categories',
    limit: 1,
  })

  const categoryNames = ['Technology', 'Business', 'Design']
  const categories: { id: string; title: string }[] = []

  if (existingCategories.docs.length === 0) {
    for (const name of categoryNames) {
      const cat = await payload.create({
        collection: 'categories',
        data: {
          title: name,
        },
      })
      categories.push({ id: cat.id, title: cat.title })
    }
    payload.logger.info(`Created ${categoryNames.length} categories`)
  } else {
    const allCats = await payload.find({ collection: 'categories', limit: 100 })
    allCats.docs.forEach((doc) => categories.push({ id: doc.id, title: doc.title }))
    payload.logger.info('Categories already exist, skipping')
  }

  // 4. Seed home page
  const existingPages = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'home' } },
    limit: 1,
  })

  let homePage
  if (existingPages.docs.length === 0) {
    homePage = await payload.create({
      collection: 'pages',
      data: {
        title: 'Home',
        slug: 'home',
        pageStatus: 'Published',
        hero: {
          headline: `Welcome to ${siteName}`,
          subtext: lexicalParagraph('Your new website is ready to be customized.'),
          textPosition: 'Left',
        },
        content: {
          content: [
            {
              blockType: 'contentNoMedia',
              active: true,
              headerSection: {
                headerText: 'Getting Started',
                headerLevel: 'h2',
              },
              content: lexicalParagraph(
                'This is a sample page created by the seed script. Edit it in the admin panel to build your site.',
              ),
              includeBgColor: true,
            },
          ],
        },
      },
    })
    payload.logger.info('Created home page')
  } else {
    homePage = existingPages.docs[0]
    payload.logger.info('Home page already exists, skipping')
  }

  // 5. Seed sample blog post
  const existingPosts = await payload.find({
    collection: 'posts',
    limit: 1,
  })

  if (existingPosts.docs.length === 0) {
    await payload.create({
      collection: 'posts',
      data: {
        title: 'Welcome to the Blog',
        slug: 'welcome-to-the-blog',
        status: 'Published',
        date: new Date().toISOString(),
        content: {
          description: 'This is a sample blog post created by the seed script.',
          summary: 'A sample blog post to get you started.',
          richText: lexicalParagraph(
            'This is your first blog post. Edit or delete it from the admin panel and start writing your own content.',
          ),
          category: categories.length > 0 ? [categories[0].id] : [],
        },
      },
    })
    payload.logger.info('Created sample blog post')
  } else {
    payload.logger.info('Posts already exist, skipping')
  }

  // 6. Update Global Settings
  await payload.updateGlobal({
    slug: 'global-settings',
    data: {
      businessName: siteName,
      domain: siteUrl,
      footerAddresses: {
        addresses: [
          {
            address: address.id,
          },
        ],
      },
    },
  })
  payload.logger.info('Updated global settings')

  // 7. Update Nav
  await payload.updateGlobal({
    slug: 'nav',
    data: {
      navigationLink: [
        {
          name: 'Home',
          linkType: 'Internal',
          openInNewTab: 'No',
          link: homePage.id,
        },
        {
          name: 'Blog',
          linkType: 'External',
          openInNewTab: 'No',
          externalLink: '/blog',
        },
      ],
    },
  })
  payload.logger.info('Updated navigation')

  payload.logger.info('Seed complete!')
}

await seed()
process.exit(0)
