import { useState, useEffect } from 'react'
import { DateTime } from 'luxon'
import type { City } from '../data/cities'

export function useWorldTime(city: City | null) {
  const [time, setTime] = useState<DateTime | null>(null)

  useEffect(() => {
    if (!city) {
      setTime(null)
      return
    }

    const updateTime = () => {
      const localTime = DateTime.now().setZone(city.timezone)
      setTime(localTime)
    }

    updateTime()
    const interval = setInterval(updateTime, 1000)

    return () => clearInterval(interval)
  }, [city])

  return time
}

