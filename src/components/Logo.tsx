import React from 'react'
import Image from 'next/image'
import {Media} from "@/payload-types";
import type {Payload} from "payload";
import {getImageUrl} from "@/utilities/getImageUrl";

export async function Logo({payload}: { payload: Payload }) {
  const globals = await payload.findGlobal({
    slug: 'global-settings',
    select: {
      logos: true
    }
  })

  const lightModeIcon = globals.logos?.landscapeLogo as Media
  const darkModeIcon = globals.logos?.darkModeLandscape as Media
  const iconUrl = getImageUrl(lightModeIcon)
  const darkIconUrl = getImageUrl(darkModeIcon)

  return <>
    <Image
      className={`light-mode`}
      src={iconUrl}
      alt={lightModeIcon.altDescription || ''}
      width={lightModeIcon.width || 640}
      height={lightModeIcon.height || 360}
    />
    <Image
      className={`dark-mode`}
      src={darkIconUrl}
      alt={darkModeIcon?.altDescription || ''}
      width={darkModeIcon?.width || 640}
      height={darkModeIcon?.height || 360}
    />
  </>
}
