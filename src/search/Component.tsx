'use client'
import {Input} from '@/components/ui/input'
import {Label} from '@/components/ui/label'
import React, {useState, useEffect} from 'react'
import {useDebounce} from '@/utilities/useDebounce'
import {useRouter} from 'next/navigation'
import {ContentContainer, SectionContainer} from "@/app/(app)/components/PageLayout";
import classes from './index.module.scss'

export const Search: React.FC = () => {
  const [value, setValue] = useState('')
  const router = useRouter()

  const debouncedValue = useDebounce(value)

  useEffect(() => {
    router.push(`/search${debouncedValue ? `?q=${debouncedValue}` : ''}`)
  }, [debouncedValue, router])

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
      }}
    >
      <Label htmlFor="search" className={classes.searchLabel}>
        Search
      </Label>
      <Input
        id="search"
        onChange={(event) => {
          setValue(event.target.value)
        }}
        placeholder="Search"
      />
      <button type="submit" className={classes.searchButton}>
        search
      </button>
    </form>
  )
}
