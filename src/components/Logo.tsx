import React from 'react'
import Image from 'next/image'
import {Media} from "@/payload-types";
import type {Payload} from "payload";
import {getImageUrl} from "@/utilities/getImageUrl";

function PlaceholderLogo() {
  return (
    <svg width="120" height="40" viewBox="0 0 120 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="120" height="40" rx="8" fill="currentColor" fillOpacity="0.1" />
      <rect x="1" y="1" width="118" height="38" rx="7" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" />
      <path d="M20 28V12h4l4 10 4-10h4v16h-3V17l-3.5 9h-3L23 17v11h-3z" fill="currentColor" fillOpacity="0.4" />
      <rect x="44" y="18" width="64" height="4" rx="2" fill="currentColor" fillOpacity="0.15" />
    </svg>
  )
}

export async function Logo({payload}: { payload: Payload }) {
  let lightModeLogo: Media | undefined
  let darkModeLogo: Media | undefined

  try {
    const globals = await payload.findGlobal({
      slug: 'global-settings',
      select: {
        logos: true
      }
    })
    lightModeLogo = globals.logos?.landscapeLogo as Media | undefined
    darkModeLogo = globals.logos?.darkModeLandscape as Media | undefined
  } catch {
    return <PlaceholderLogo />
  }

  const logoUrl = getImageUrl(lightModeLogo)
  const darkLogoUrl = getImageUrl(darkModeLogo)

  if (!logoUrl && !darkLogoUrl) return <PlaceholderLogo />

  return <>
    {logoUrl ? (
      <Image
        className={`light-mode`}
        src={logoUrl}
        alt={lightModeLogo?.altDescription || ''}
        width={lightModeLogo?.width || 640}
        height={lightModeLogo?.height || 360}
      />
    ) : <PlaceholderLogo />}
    {darkLogoUrl ? (
      <Image
        className={`dark-mode`}
        src={darkLogoUrl}
        alt={darkModeLogo?.altDescription || ''}
        width={darkModeLogo?.width || 640}
        height={darkModeLogo?.height || 360}
      />
    ) : <PlaceholderLogo />}
  </>
}
