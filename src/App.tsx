import { useState } from 'react'
import { GlobeCanvas } from './components/GlobeCanvas'
import { WatchFace } from './components/WatchFace'
import { InfoPanel } from './components/InfoPanel'
import { useWorldTime } from './hooks/useWorldTime'
import { cities } from './data/cities'
import type { City } from './data/cities'
import { X } from 'lucide-react'

function App() {
  const [selectedCity, setSelectedCity] = useState<City | null>(null)
  const time = useWorldTime(selectedCity)

  const handleCityClick = (city: City) => {
    setSelectedCity(city)
  }

  const handleClose = () => {
    setSelectedCity(null)
  }

  return (
    <div className="relative w-full h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden">
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-blue-500/10 to-purple-500/10 animate-pulse" />
      
      {/* Grid pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]" />

      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-30 p-6 md:p-8 pointer-events-none">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="backdrop-blur-xl bg-white/5 rounded-2xl p-4 md:p-6 border border-white/10 shadow-2xl">
            <h1 className="text-3xl md:text-5xl font-black text-white mb-2 tracking-tight">
              <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                🌍 World Time Explorer
              </span>
            </h1>
            <p className="text-slate-300 text-sm md:text-base font-light">
              A globe that tells the story of time across cultures
            </p>
          </div>
        </div>
      </header>

      {/* Info Panel */}
      <InfoPanel city={selectedCity} time={time} />

      {/* Globe Canvas */}
      <div className="absolute inset-0">
        <GlobeCanvas
          cities={cities}
          selectedCity={selectedCity}
          onCityClick={handleCityClick}
        />
      </div>

      {/* Watch Face */}
      {selectedCity && time && (
        <div className="absolute bottom-8 right-8 z-20">
          <div className="relative">
            <button
              onClick={handleClose}
              className="absolute -top-3 -right-3 w-10 h-10 bg-slate-900/90 hover:bg-slate-800 backdrop-blur-xl rounded-full flex items-center justify-center text-white transition-all duration-300 z-10 border border-white/10 shadow-lg hover:shadow-xl hover:scale-110"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
            <WatchFace city={selectedCity} time={time} />
          </div>
        </div>
      )}

      {/* City List (Bottom) */}
      <div className="absolute bottom-6 md:bottom-8 left-0 right-0 z-20 pointer-events-none">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex flex-wrap gap-2 md:gap-3 justify-center pointer-events-auto backdrop-blur-xl bg-white/5 rounded-2xl p-4 border border-white/10 shadow-2xl">
            {cities.map((city) => (
              <button
                key={city.id}
                onClick={() => handleCityClick(city)}
                className={`px-4 py-2 md:px-5 md:py-2.5 rounded-xl text-sm md:text-base font-semibold transition-all duration-300 backdrop-blur-sm ${
                  selectedCity?.id === city.id
                    ? 'text-white shadow-lg scale-105'
                    : 'text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10'
                }`}
                style={
                  selectedCity?.id === city.id
                    ? {
                        backgroundColor: `${city.theme.primaryColor}20`,
                        borderColor: city.theme.primaryColor,
                        boxShadow: `0 0 30px ${city.theme.primaryColor}40, 0 0 60px ${city.theme.primaryColor}20`,
                      }
                    : {}
                }
              >
                <span className="mr-2">{city.theme.icon}</span>
                {city.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Instructions */}
      {!selectedCity && (
        <div className="absolute top-32 left-1/2 transform -translate-x-1/2 z-20 backdrop-blur-xl bg-white/5 rounded-2xl p-6 border border-white/10 shadow-2xl max-w-md animate-fade-in">
          <p className="text-slate-200 text-sm md:text-base text-center leading-relaxed">
            <span className="text-cyan-400 font-semibold">Click anywhere</span> on the globe, or on a city marker, or use the buttons below to explore different
            time zones and cultural watch designs
          </p>
        </div>
      )}
    </div>
  )
}

export default App

