import {withPayload} from '@payloadcms/next/withPayload'

const mediaUrl = process.env.MEDIA_URL || ''
const mediaHostname = mediaUrl ? new URL(mediaUrl).hostname : ''

/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        remotePatterns: mediaHostname ? [
            {
                protocol: 'https',
                hostname: mediaHostname,
                port: '',
            },
        ] : []
    },
}

export default withPayload(nextConfig)
