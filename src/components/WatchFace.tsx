import { useEffect, useRef } from 'react'
import type { DateTime } from 'luxon'
import gsap from 'gsap'
import type { City } from '../data/cities'

interface WatchFaceProps {
  city: City
  time: DateTime
}

export function WatchFace({ city, time }: WatchFaceProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const hourHandRef = useRef<HTMLDivElement>(null)
  const minuteHandRef = useRef<HTMLDivElement>(null)
  const secondHandRef = useRef<HTMLDivElement>(null)

  const hours = time.hour % 12
  const minutes = time.minute
  const seconds = time.second

  const hourAngle = (hours * 30 + minutes * 0.5) % 360
  const minuteAngle = minutes * 6
  const secondAngle = seconds * 6

  useEffect(() => {
    if (containerRef.current) {
      gsap.fromTo(
        containerRef.current,
        { scale: 0.8, opacity: 0, rotation: -10 },
        { scale: 1, opacity: 1, rotation: 0, duration: 0.6, ease: 'back.out(1.7)' }
      )
    }
  }, [city.id])

  useEffect(() => {
    if (hourHandRef.current) {
      gsap.to(hourHandRef.current, {
        rotate: hourAngle,
        duration: 0.5,
        ease: 'power2.out',
      })
    }
    if (minuteHandRef.current) {
      gsap.to(minuteHandRef.current, {
        rotate: minuteAngle,
        duration: 0.5,
        ease: 'power2.out',
      })
    }
    if (secondHandRef.current) {
      gsap.to(secondHandRef.current, {
        rotate: secondAngle,
        duration: 0.3,
        ease: 'none',
      })
    }
  }, [hourAngle, minuteAngle, secondAngle])

  const getWatchStyle = () => {
    const theme = city.theme
    const baseStyle: React.CSSProperties = {
      background: `linear-gradient(135deg, ${theme.secondaryColor}15 0%, ${theme.primaryColor}25 50%, ${theme.secondaryColor}15 100%)`,
      borderColor: `${theme.accentColor}60`,
      backdropFilter: 'blur(20px)',
    }

    switch (theme.fontStyle) {
      case 'minimal':
        return {
          ...baseStyle,
          boxShadow: `
            0 0 60px ${theme.primaryColor}50,
            0 0 120px ${theme.primaryColor}30,
            inset 0 0 40px ${theme.secondaryColor}40,
            0 8px 32px rgba(0, 0, 0, 0.4)
          `,
        }
      case 'elegant':
        return {
          ...baseStyle,
          boxShadow: `
            0 0 80px ${theme.primaryColor}60,
            0 0 160px ${theme.primaryColor}40,
            inset 0 0 60px ${theme.primaryColor}30,
            0 8px 32px rgba(0, 0, 0, 0.5)
          `,
        }
      case 'ancient':
        return {
          ...baseStyle,
          background: `radial-gradient(circle, ${theme.accentColor}25 0%, ${theme.secondaryColor}20 100%)`,
          boxShadow: `
            0 0 50px ${theme.accentColor}50,
            inset 0 0 30px ${theme.primaryColor}40,
            0 8px 32px rgba(0, 0, 0, 0.4)
          `,
        }
      case 'vibrant':
        return {
          ...baseStyle,
          boxShadow: `
            0 0 100px ${theme.primaryColor}80,
            0 0 200px ${theme.accentColor}50,
            0 0 300px ${theme.primaryColor}30,
            inset 0 0 50px ${theme.accentColor}20,
            0 8px 32px rgba(0, 0, 0, 0.5)
          `,
        }
      case 'modern':
        return {
          ...baseStyle,
          boxShadow: `
            0 0 40px ${theme.secondaryColor}70,
            inset 0 0 20px ${theme.primaryColor}15,
            0 8px 32px rgba(0, 0, 0, 0.4)
          `,
        }
      default:
        return baseStyle
    }
  }

  const getFontFamily = () => {
    switch (city.theme.fontStyle) {
      case 'minimal':
        return 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace'
      case 'elegant':
        return 'Georgia, "Times New Roman", Times, serif'
      case 'ancient':
        return 'Georgia, "Times New Roman", Times, serif'
      case 'vibrant':
        return 'system-ui, -apple-system, sans-serif'
      case 'modern':
        return 'system-ui, -apple-system, sans-serif'
      default:
        return 'system-ui, -apple-system, sans-serif'
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative w-72 h-72 md:w-80 md:h-80 rounded-full border-2 flex items-center justify-center backdrop-blur-xl"
      style={getWatchStyle()}
    >
      {/* Outer glow ring */}
      <div
        className="absolute inset-0 rounded-full opacity-30"
        style={{
          boxShadow: `inset 0 0 80px ${city.theme.primaryColor}20`,
        }}
      />

      {/* Center dot */}
      <div
        className="absolute w-5 h-5 rounded-full z-20 shadow-lg"
        style={{
          backgroundColor: city.theme.accentColor,
          boxShadow: `0 0 20px ${city.theme.accentColor}`,
        }}
      />

      {/* Hour markers */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = i * 30
        const isMain = i % 3 === 0
        return (
          <div
            key={i}
            className="absolute origin-bottom"
            style={{
              transform: `rotate(${angle}deg) translateY(-130px)`,
              width: isMain ? '4px' : '2px',
              height: isMain ? '24px' : '12px',
              backgroundColor: city.theme.accentColor,
              borderRadius: '2px',
              boxShadow: `0 0 8px ${city.theme.accentColor}60`,
            }}
          />
        )
      })}

      {/* Hour hand */}
      <div
        ref={hourHandRef}
        className="absolute origin-bottom z-10 rounded-full"
        style={{
          width: '6px',
          height: '70px',
          background: `linear-gradient(to top, ${city.theme.accentColor}, white)`,
          transform: `translateY(-70px)`,
          transformOrigin: 'center bottom',
          boxShadow: `0 0 15px ${city.theme.primaryColor}, 0 0 30px ${city.theme.primaryColor}40`,
          borderRadius: '3px',
        }}
      />

      {/* Minute hand */}
      <div
        ref={minuteHandRef}
        className="absolute origin-bottom z-10 rounded-full"
        style={{
          width: '4px',
          height: '100px',
          background: `linear-gradient(to top, ${city.theme.accentColor}, white)`,
          transform: `translateY(-100px)`,
          transformOrigin: 'center bottom',
          boxShadow: `0 0 12px ${city.theme.primaryColor}, 0 0 24px ${city.theme.primaryColor}40`,
          borderRadius: '2px',
        }}
      />

      {/* Second hand */}
      <div
        ref={secondHandRef}
        className="absolute origin-bottom z-10"
        style={{
          width: '2px',
          height: '110px',
          background: `linear-gradient(to top, ${city.theme.accentColor}, ${city.theme.primaryColor})`,
          transform: `translateY(-110px)`,
          transformOrigin: 'center bottom',
          boxShadow: `0 0 10px ${city.theme.accentColor}`,
          borderRadius: '1px',
        }}
      />

      {/* City name and time display */}
      <div
        className="absolute bottom-10 text-center"
        style={{
          color: city.theme.accentColor,
          fontFamily: getFontFamily(),
          textShadow: `0 0 20px ${city.theme.primaryColor}80, 0 2px 8px rgba(0, 0, 0, 0.5)`,
        }}
      >
        <div className="text-3xl font-bold mb-2 drop-shadow-lg">{city.theme.icon}</div>
        <div className="text-base font-bold mb-1">{city.name}</div>
        <div className="text-xs opacity-90 mt-1 font-mono tracking-wider">
          {time.toFormat('HH:mm:ss')}
        </div>
        <div className="text-xs opacity-70 mt-1">
          {time.toFormat('ccc, MMM d')}
        </div>
      </div>
    </div>
  )
}
