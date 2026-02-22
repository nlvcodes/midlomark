// Sample authenticated API route — customize or remove for your project
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { headers } from 'next/headers'

export const GET = async () => {
  const payload = await getPayload({
    config: configPromise,
  })

  const headersList = await headers()
  const { user } = await payload.auth({ headers: headersList })

  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const data = await payload.find({
    collection: 'users',
    user,
    overrideAccess: false,
  })

  return Response.json({
    docs: data.docs.map((doc) => ({
      id: doc.id,
      name: doc.name,
      email: doc.email,
      role: doc.role,
    })),
    totalDocs: data.totalDocs,
  })
}
