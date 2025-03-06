import type {Metadata} from 'next/types'
import configPromise from '@payload-config'
import {getPayload} from 'payload'
import React, {Fragment} from 'react'
import {Search} from '@/search/Component'
import classes from './index.module.scss'
import {ImageObject} from "@/app/(app)/components/Media/Media";
import Grid from "@/app/(app)/components/PageLayout/Grid";
import {ContentContainer, SectionContainer} from "@/app/(app)/components/PageLayout";
import Link from "next/link";

type Args = {
  searchParams: Promise<{
    q: string
    p: string
  }>
}
export default async function Page({searchParams: searchParamsPromise}: Args) {
  const {q: query, p: page} = await searchParamsPromise
  const payload = await getPayload({config: configPromise})

  const posts = await payload.find({
    collection: 'search',
    depth: 1,
    limit: 12,
    select: {
      title: true,
      slug: true,
      categories: true,
      meta: true,
      updatedAt: true,
      createdAt: true,
      doc: true
    },
    // pagination: false reduces overhead if you don't need totalDocs
    pagination: false,
    ...(query
      ? {
        where: {
          or: [
            {
              'doc.relationTo': {
                like: query
              }
            },
            {
              title: {
                like: query,
              },
            },
            {
              'meta.description': {
                like: query,
              },
            },
            {
              'meta.title': {
                like: query,
              },
            },
            {
              slug: {
                like: query,
              },
            },
          ],
        },
      }
      : {}),
  })

  // console.log(posts)

  return (
    <SectionContainer>
      <ContentContainer>
        <div>
          <div>
            <h1>Search</h1>
            <div>
              <Search/>
            </div>
          </div>
        </div>

        {posts?.docs && posts.totalDocs > 0 ? (
          <Grid className={classes.searchGrid}>
            {posts.docs.map(post => (<Fragment key={post.id}>
                <Link
                  className={classes.div}
                  href={
                    `/${post.doc.relationTo === 'pages'
                      ? ''
                      : post.doc.relationTo === 'posts'
                        ? 'blog/'
                        : post.doc.relationTo === 'industries'
                          ? 'industries/' : ''}${post.slug}`}
                >
                  <p className={classes.title}>{post.title}</p>
                </Link>
              </Fragment>
            ))}
          </Grid>) : (
          <div className="container">No results found.</div>
        )}
      </ContentContainer>
    </SectionContainer>
  )
}

export function generateMetadata(): Metadata {
  return {
    title: `Payload Website Template Search`,
  }
}
