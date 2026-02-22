import React from 'react'
import Image from 'next/image'
import {Media} from "@/payload-types";
import type {Payload} from 'payload'
import {getImageUrl} from "@/utilities/getImageUrl";

function PlaceholderIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" rx="8" fill="currentColor" fillOpacity="0.1" />
      <rect x="1" y="1" width="38" height="38" rx="7" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" />
      <path d="M12 28V12h4l4 10 4-10h4v16h-3V17l-3.5 9h-3L15 17v11h-3z" fill="currentColor" fillOpacity="0.4" />
    </svg>
  )
}

export async function Icon({payload}: { payload: Payload }) {
  let lightModeIcon: Media | undefined
  let darkModeIcon: Media | undefined

  try {
    const globals = await payload.findGlobal({
      slug: 'global-settings',
      select: {
        logos: true
      }
    })
    lightModeIcon = globals.logos?.squareLogo as Media | undefined
    darkModeIcon = globals.logos?.darkModeSquare as Media | undefined
  } catch {
    return <PlaceholderIcon />
  }

  const iconUrl = getImageUrl(lightModeIcon)
  const darkIconUrl = getImageUrl(darkModeIcon)

  if (!iconUrl && !darkIconUrl) return <PlaceholderIcon />

  return <>
    {iconUrl ? (
      <Image
        className={`light-mode`}
        src={iconUrl}
        alt={lightModeIcon?.altDescription || ''}
        width={lightModeIcon?.width || 640}
        height={lightModeIcon?.height || 360}
      />
    ) : <PlaceholderIcon />}
    {darkIconUrl ? (
      <Image
        className={`dark-mode`}
        src={darkIconUrl}
        alt={darkModeIcon?.altDescription || ''}
        width={darkModeIcon?.width || 640}
        height={darkModeIcon?.height || 360}
      />
    ) : <PlaceholderIcon />}
  </>
}
