import classes from './page.module.scss'
import {Metadata} from 'next'
import {meta} from "@/app/(app)/components/Metadata";
import {getPayload, Where} from 'payload'
import configPromise from '@payload-config'
import {Post} from "@/payload-types";
import {ContentContainer, SectionContainer} from "@/app/(app)/components/PageLayout";
import {ImageObject} from "@/app/(app)/components/Media/Media";
import {GeneralDate} from "@/app/(app)/components/Date";
import Link from "next/link";
import {User} from "@/payload-types"
import {PostCard} from "@/app/(app)/components/PostCard/Card";
import {CardRow} from "@/app/(app)/components/PostCard";
import {cache} from "react";
import {draftMode} from "next/headers";
import {MoveLeft, MoveRight} from "lucide-react";



// await payload.update({
//   collection: 'posts',
//   where: {},
//   data: {
//     _status: 'published'
//   }
// })

export async function generateMetadata() {
  const pageQuery = {
    slug: {
      equals: 'blog'
    }
  }

  const page = await queryPosts({where: pageQuery, limit: 1})

  return meta({doc: page.docs[0]})

}

export default async function Blogs({searchParams}) {

  const pageNumber = await searchParams.then(res => res.p) || '1'

  const featuredQuery = {
    date: {
      less_than_equal: new Date(),
    },
    _status: {
      not_equals: 'draft',
    },
    featured: {equals: true},
  }

  const getFeatured = await queryPosts({where: featuredQuery, limit: 1 })
  const featured = getFeatured.docs[0]

  const blogQuery = {
    date: {
      less_than_equal: new Date(),
    },
    _status: {
      not_equals: 'draft',
    },
    slug: {
      not_equals: featured?.slug || ``,
    },
  }

  // const all = await payload.find({
  //   collection: 'posts',
  //   limit: 12,
  //   page: 1,
  //   where: blogQuery,
  //   sort: '-date',
  // })

  const all = await queryPosts({where: blogQuery, limit: 1, sort: '-date', page: pageNumber})
  const {totalPages} = all

  return (
    <SectionContainer>
      <ContentContainer>
        <h1>All Posts</h1>
        {featured && <section className={classes.featuredPost}>
          <h2>Featured Post</h2>
          <Link href={`/blog/${featured.slug}` || ``} className={classes.featuredCard}>
            {featured.content?.image?.image && typeof featured.content.image.image !== 'string' && <div className={classes.featuredImage}>
              <ImageObject {...featured.content?.image.image} />
            </div>}
            <div className={classes.featuredBody}>
              <div className={classes.featuredHeader}>
                <div className={classes.featuredInfo}>
                  <h3>{featured.title}</h3>
                  <span className={classes.featuredData}>
                    <div>
                      {typeof featured?.content?.authors !== 'string' && featured?.content?.authors?.map((author: User, i, arr) => (
                        <span key={author.id}
                              className={classes.featuredAuthor}>{author.name}{featured?.content?.authors && featured?.content?.authors?.length > 1 ? i + 1 < arr.length ? `, ` : `` : ``}</span>
                      ))}
                    </div>
                    <GeneralDate date={featured.date || ``} includeTime={false} className={classes.featuredDate}/>
                  </span>
                  {featured?.content?.summary && <p className={classes.featuredSummary}>
                    {featured?.content?.summary}
                  </p>}
                </div>
              </div>
            </div>
          </Link>
        </section>}
        <section className={classes.recentPosts}>
          {featured && <h2>Recent Posts</h2>}
          <CardRow>
            {all.docs.map((post: Post) => (
              <PostCard
                key={post.id}
                {...post}
              />
            ))}
          </CardRow>
        </section>
        {totalPages > 1 && <div className={classes.arrowContainer}>
          <Link className={Number(pageNumber) === 1 ? classes.inactiveArrow : classes.activeArrow}
                href={`/blog${Number(pageNumber) === 2
                  ? ''
                  : `?p=${Number(pageNumber) - 1}`}`}
          >
            <MoveLeft height={'50px'} width={'50px'}/>
          </Link>
          <div>
            <p>{Number(pageNumber)} of {totalPages}</p>
          </div>
          <Link className={Number(pageNumber) === totalPages ? classes.inactiveArrow : classes.activeArrow}
                href={`/blog?p=${Number(pageNumber) + 1}`}>
            <MoveRight height={'50px'} width={'50px'}/>
          </Link>
        </div>}
      </ContentContainer>
    </SectionContainer>
  )
}

const queryPosts = cache(async ({where, limit, sort = 'date', page = '1'}: { where: Where, limit: number, sort?: string, page?: string }) => {
  const {isEnabled: draft} = await draftMode()

  const payload = await getPayload({config: configPromise})
  const result = await payload.find({
    collection: 'posts',
    where,
    limit,
    overrideAccess: true,
    depth: 2,
    sort,
    draft,
    page: Number(page)
  })

  return result
})
