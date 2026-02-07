import { useEffect, useRef } from 'react'
import type { DateTime } from 'luxon'
import gsap from 'gsap'
import type { City } from '../data/cities'

interface InfoPanelProps {
  city: City | null
  time: DateTime | null
}

export function InfoPanel({ city, time }: InfoPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (panelRef.current) {
      if (city) {
        gsap.fromTo(
          panelRef.current,
          { x: -400, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }
        )
      } else {
        gsap.to(panelRef.current, {
          x: -400,
          opacity: 0,
          duration: 0.4,
          ease: 'power2.in',
        })
      }
    }
  }, [city])

  if (!city || !time) return null

  return (
    <div
      ref={panelRef}
      className="absolute left-0 top-0 h-full w-80 md:w-96 bg-gradient-to-br from-slate-900/95 via-slate-900/90 to-slate-800/95 backdrop-blur-2xl border-r border-white/10 p-6 md:p-8 overflow-y-auto shadow-2xl"
      style={{
        background: `linear-gradient(135deg, ${city.theme.secondaryColor}15 0%, rgba(15, 23, 42, 0.95) 50%, rgba(30, 41, 59, 0.95) 100%)`,
        boxShadow: `inset -1px 0 0 ${city.theme.primaryColor}20, 0 0 60px rgba(0, 0, 0, 0.5)`,
      }}
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="pb-6 border-b border-white/10">
          <div className="text-7xl mb-3 drop-shadow-lg">{city.theme.icon}</div>
          <h2 className="text-3xl md:text-4xl font-black text-white mb-2 tracking-tight">
            {city.name}
          </h2>
          <p className="text-slate-400 text-lg font-medium">{city.country}</p>
        </div>

        {/* Time Info */}
        <div
          className="p-5 rounded-2xl border backdrop-blur-xl transition-all duration-300 hover:scale-[1.02]"
          style={{
            background: `linear-gradient(135deg, ${city.theme.secondaryColor}25 0%, ${city.theme.primaryColor}20 100%)`,
            borderColor: `${city.theme.primaryColor}50`,
            boxShadow: `0 8px 32px ${city.theme.primaryColor}20, inset 0 0 20px ${city.theme.primaryColor}10`,
          }}
        >
          <div className="text-xs uppercase tracking-wider text-slate-400 mb-3 font-semibold">Local Time</div>
          <div
            className="text-3xl md:text-4xl font-black mb-2 tracking-tight"
            style={{ 
              color: city.theme.primaryColor,
              textShadow: `0 0 20px ${city.theme.primaryColor}40`,
            }}
          >
            {time.toFormat('HH:mm:ss')}
          </div>
          <div className="text-sm text-slate-200 font-medium mb-2">{time.toFormat('cccc, MMMM d, yyyy')}</div>
          <div className="text-xs text-slate-400 font-mono">
            {time.toFormat('ZZZZ')} ({time.toFormat('ZZZZZ')})
          </div>
        </div>

        {/* Theme Info */}
        <div>
          <div className="text-xs uppercase tracking-wider text-slate-400 mb-3 font-semibold">Design Theme</div>
          <div
            className="p-4 rounded-xl border backdrop-blur-xl"
            style={{
              background: `linear-gradient(135deg, ${city.theme.primaryColor}20 0%, ${city.theme.secondaryColor}15 100%)`,
              borderColor: `${city.theme.primaryColor}40`,
              boxShadow: `inset 0 0 20px ${city.theme.primaryColor}10`,
            }}
          >
            <div className="font-bold text-white mb-1 text-lg">{city.theme.name}</div>
            <div className="text-sm text-slate-300 leading-relaxed">{city.theme.description}</div>
          </div>
        </div>

        {/* Coordinates */}
        <div>
          <div className="text-xs uppercase tracking-wider text-slate-400 mb-3 font-semibold">Coordinates</div>
          <div className="text-sm text-slate-200 font-mono bg-slate-800/50 rounded-lg p-3 border border-white/5">
            {city.latitude > 0 ? 'N' : 'S'} {Math.abs(city.latitude).toFixed(4)}°
            <br />
            {city.longitude > 0 ? 'E' : 'W'} {Math.abs(city.longitude).toFixed(4)}°
          </div>
        </div>

        {/* Fun Fact */}
        <div>
          <div className="text-xs uppercase tracking-wider text-slate-400 mb-3 font-semibold">Did You Know?</div>
          <div
            className="p-4 rounded-xl text-sm text-slate-200 leading-relaxed border-l-4 backdrop-blur-xl"
            style={{
              background: `linear-gradient(90deg, ${city.theme.accentColor}15 0%, ${city.theme.secondaryColor}10 100%)`,
              borderLeftColor: city.theme.accentColor,
              boxShadow: `inset 0 0 20px ${city.theme.accentColor}10`,
            }}
          >
            {city.funFact}
          </div>
        </div>

        {/* Color Palette */}
        <div>
          <div className="text-xs uppercase tracking-wider text-slate-400 mb-3 font-semibold">Color Palette</div>
          <div className="flex gap-3">
            <div
              className="w-14 h-14 rounded-xl border-2 border-white/20 shadow-lg transition-transform hover:scale-110"
              style={{ 
                backgroundColor: city.theme.primaryColor,
                boxShadow: `0 0 20px ${city.theme.primaryColor}50`,
              }}
              title="Primary"
            />
            <div
              className="w-14 h-14 rounded-xl border-2 border-white/20 shadow-lg transition-transform hover:scale-110"
              style={{ 
                backgroundColor: city.theme.secondaryColor,
                boxShadow: `0 0 20px ${city.theme.secondaryColor}50`,
              }}
              title="Secondary"
            />
            <div
              className="w-14 h-14 rounded-xl border-2 border-white/20 shadow-lg transition-transform hover:scale-110"
              style={{ 
                backgroundColor: city.theme.accentColor,
                boxShadow: `0 0 20px ${city.theme.accentColor}50`,
              }}
              title="Accent"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
