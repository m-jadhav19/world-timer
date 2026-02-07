import { useEffect, useRef, useState } from 'react'
import Globe from 'globe.gl'
import * as topojson from 'topojson-client'
import type { City } from '../data/cities'
import { createCityFromCoordinates } from '../utils/locationUtils'

interface GlobeCanvasProps {
  cities: Array<City>
  selectedCity: City | null
  onCityClick: (city: City) => void
  rotationSpeed?: number
}

export function GlobeCanvas({ cities, selectedCity, onCityClick }: GlobeCanvasProps) {
  const globeEl = useRef<HTMLDivElement>(null)
  const globeInstanceRef = useRef<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const isDraggingRef = useRef(false)
  const mouseDownPosRef = useRef<{ x: number; y: number } | null>(null)
  const onCityClickRef = useRef(onCityClick)
  const dragThreshold = 5 // pixels

  // Keep callback ref up to date
  useEffect(() => {
    onCityClickRef.current = onCityClick
  }, [onCityClick])

  // Initialize globe only once
  useEffect(() => {
    if (!globeEl.current || globeInstanceRef.current) return

    // Clear any existing content
    globeEl.current.innerHTML = ''

    // Create globe instance
    const globe = new Globe(globeEl.current)
      .globeImageUrl('//unpkg.com/three-globe/example/img/earth-blue-marble.jpg')
      .showAtmosphere(true)
      .atmosphereColor('#3a228a')
      .atmosphereAltitude(0.15)
      .backgroundColor('rgba(0, 0, 0, 0)')
      .width(globeEl.current.clientWidth)
      .height(globeEl.current.clientHeight)

    // Country boundaries using TopoJSON
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json')
      .then((res) => res.json())
      .then((topology: any) => {
        // Convert TopoJSON to GeoJSON
        const countries = topojson.feature(topology, topology.objects.countries as any)
        const features = (countries as any).features || []
        globe
          .polygonsData(features)
          .polygonAltitude(0.01)
          .polygonCapColor(() => 'rgba(100, 150, 200, 0.4)')
          .polygonSideColor(() => 'rgba(80, 120, 160, 0.2)')
          .polygonStrokeColor(() => 'rgba(255, 255, 255, 0.6)')
          .polygonLabel((d: any) => {
            const name = d.properties?.NAME || d.properties?.name || ''
            return name ? `<div style="font-size: 12px; padding: 4px; background: rgba(0,0,0,0.7); color: white; border-radius: 4px;">${name}</div>` : ''
          })
      })
      .catch((err) => {
        console.warn('Failed to load country boundaries, using fallback:', err)
        // Fallback: Use a simpler GeoJSON source
        fetch('https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson')
          .then((res) => res.json())
          .then((countriesData) => {
            if (countriesData.features && countriesData.features.length > 0) {
              globe
                .polygonsData(countriesData.features)
                .polygonAltitude(0.01)
                .polygonCapColor(() => 'rgba(100, 150, 200, 0.4)')
                .polygonSideColor(() => 'rgba(80, 120, 160, 0.2)')
                .polygonStrokeColor(() => 'rgba(255, 255, 255, 0.6)')
            }
          })
          .catch(() => {
            console.warn('All country boundary sources failed')
          })
      })

    // Auto-rotation (slow Earth rotation)
    globe.controls().autoRotate = true
    globe.controls().autoRotateSpeed = 0.3

    // Enable zoom and pan
    globe.controls().enableZoom = true
    globe.controls().enablePan = false
    globe.controls().minDistance = 200
    globe.controls().maxDistance = 800

    // Initial camera position
    globe.pointOfView({ lat: 0, lng: 0, altitude: 2.5 }, 0)

    // Handle clicks on globe surface (not just on markers)
    const handleGlobeClick = async (event: MouseEvent) => {
      // Don't process if it was a drag
      if (isDraggingRef.current) {
        isDraggingRef.current = false
        return
      }

      const rect = globeEl.current!.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top

      // Get the Three.js scene and camera from globe
      const scene = globe.scene()
      const camera = globe.camera()
      
      // Use Three.js raycasting to find intersection with globe
      const THREE = (window as any).THREE
      if (!THREE) {
        console.warn('Three.js not available')
        return
      }

      const raycaster = new THREE.Raycaster()
      const mouse = new THREE.Vector2()

      // Convert screen coordinates to normalized device coordinates
      mouse.x = (x / rect.width) * 2 - 1
      mouse.y = -(y / rect.height) * 2 + 1

      raycaster.setFromCamera(mouse, camera)

      // Find the globe sphere mesh
      const globeMesh = scene.children.find((child: any) => {
        return (
          child.type === 'Mesh' &&
          child.geometry?.type === 'SphereGeometry' &&
          child.userData?.globeGlobe !== undefined
        )
      })

      if (!globeMesh) {
        // Fallback: use a simpler approach by finding any sphere in the scene
        const allMeshes = scene.children.filter((child: any) => child.type === 'Mesh')
        const sphereMesh = allMeshes.find((mesh: any) => 
          mesh.geometry?.type === 'SphereGeometry'
        )
        
        if (sphereMesh) {
          const intersects = raycaster.intersectObject(sphereMesh, true)
          if (intersects.length > 0) {
            const point = intersects[0].point
            const radius = Math.sqrt(point.x * point.x + point.y * point.y + point.z * point.z)
            
            // Correct conversion:
            const lat = (Math.asin(Math.max(-1, Math.min(1, point.y / radius))) * 180) / Math.PI
            const lng = (Math.atan2(point.x, -point.z) * 180) / Math.PI
            
            await handleLocationClick(lat, lng)
          }
        }
        return
      }

      const intersects = raycaster.intersectObject(globeMesh, true)
      
      if (intersects.length > 0) {
        const point = intersects[0].point
        
        // Convert 3D point to lat/lng
        // Globe.gl uses a radius of 200 by default
        const radius = Math.sqrt(point.x * point.x + point.y * point.y + point.z * point.z)
        
        // Correct conversion:
        // Latitude: angle from equator (0° at equator, 90° at north pole, -90° at south pole)
        const lat = (Math.asin(Math.max(-1, Math.min(1, point.y / radius))) * 180) / Math.PI
        
        // Longitude: angle around the vertical axis (0° at prime meridian, positive east)
        // Note: In Three.js, x is typically east-west, z is north-south
        // But globe.gl might have different orientation, so we need to check
        const lng = (Math.atan2(point.x, -point.z) * 180) / Math.PI
        
        await handleLocationClick(lat, lng)
      }
    }

    const handleLocationClick = async (lat: number, lng: number) => {
      setIsLoading(true)
      try {
        const city = await createCityFromCoordinates(lat, lng)
        onCityClickRef.current(city)
      } catch (error) {
        console.error('Failed to create city from coordinates:', error)
      } finally {
        setIsLoading(false)
      }
    }

    // Track mouse down/up to detect drag vs click
    const handleMouseDown = (e: MouseEvent) => {
      isDraggingRef.current = false
      mouseDownPosRef.current = {
        x: e.clientX,
        y: e.clientY,
      }
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (mouseDownPosRef.current) {
        const dx = Math.abs(e.clientX - mouseDownPosRef.current.x)
        const dy = Math.abs(e.clientY - mouseDownPosRef.current.y)
        // Only mark as dragging if movement exceeds threshold
        if (dx > dragThreshold || dy > dragThreshold) {
          isDraggingRef.current = true
        }
      }
    }

    const handleMouseUp = (e: MouseEvent) => {
      if (!isDraggingRef.current && mouseDownPosRef.current) {
        // It was a click, not a drag
        handleGlobeClick(e)
      }
      mouseDownPosRef.current = null
    }

    // Add event listeners
    globeEl.current.addEventListener('mousedown', handleMouseDown)
    globeEl.current.addEventListener('mousemove', handleMouseMove)
    globeEl.current.addEventListener('mouseup', handleMouseUp)

    // Also handle polygon clicks
    globe.onPolygonClick((polygon: any) => {
      if (polygon.properties) {
        // Try to get center of polygon
        const coords = polygon.geometry?.coordinates?.[0]
        if (coords && coords.length > 0) {
          // Calculate centroid
          let sumLat = 0
          let sumLng = 0
          let count = 0
          
          coords.forEach((coord: number[]) => {
            sumLng += coord[0]
            sumLat += coord[1]
            count++
          })
          
          if (count > 0) {
            handleLocationClick(sumLat / count, sumLng / count)
          }
        }
      }
    })

    globeInstanceRef.current = globe

    // Handle window resize
    const handleResize = () => {
      if (globeEl.current && globeInstanceRef.current) {
        globeInstanceRef.current.width(globeEl.current.clientWidth)
        globeInstanceRef.current.height(globeEl.current.clientHeight)
      }
    }

    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
      if (globeEl.current) {
        globeEl.current.removeEventListener('mousedown', handleMouseDown)
        globeEl.current.removeEventListener('mousemove', handleMouseMove)
        globeEl.current.removeEventListener('mouseup', handleMouseUp)
        globeEl.current.innerHTML = ''
      }
      if (globeInstanceRef.current && (globeInstanceRef.current as any)._destructor) {
        ;(globeInstanceRef.current as any)._destructor()
      }
      globeInstanceRef.current = null
    }
  }, []) // Only run once on mount

  // Update city markers when selection or cities change
  useEffect(() => {
    if (!globeInstanceRef.current) return

    // Combine preset cities with selected city (if it's not already in the list)
    const allCities = [...cities]
    if (selectedCity && !cities.find((c) => c.id === selectedCity.id)) {
      allCities.push(selectedCity)
    }

    const cityData = allCities.map((city) => ({
      lat: city.latitude,
      lng: city.longitude,
      size: selectedCity?.id === city.id ? 0.3 : 0.15,
      color: selectedCity?.id === city.id ? city.theme.accentColor : city.theme.primaryColor,
      city: city,
    }))

    globeInstanceRef.current
      .pointsData(cityData)
      .pointColor((d: any) => d.color || '#00ff88')
      .pointAltitude(0.02)
      .pointRadius((d: any) => {
        return d.city?.id === selectedCity?.id ? 0.6 : 0.25
      })
      .pointLabel((d: any) => {
        if (d.city) {
          const isSelected = d.city?.id === selectedCity?.id
          return `<div style="
            font-size: ${isSelected ? '14px' : '12px'}; 
            padding: ${isSelected ? '8px 12px' : '6px 10px'}; 
            background: rgba(0,0,0,0.9); 
            color: ${d.city.theme.primaryColor}; 
            border-radius: 6px;
            border: 2px solid ${d.city.theme.primaryColor}${isSelected ? 'cc' : '40'};
            box-shadow: 0 0 ${isSelected ? '30px' : '20px'} ${d.city.theme.primaryColor}${isSelected ? '80' : '60'};
            font-weight: ${isSelected ? 'bold' : 'normal'};
          ">
            <strong>${d.city.name}</strong><br/>
            <small style="opacity: 0.8;">${d.city.country}</small>
          </div>`
        }
        return ''
      })
      .onPointClick((point: any) => {
        if (point.city) {
          onCityClickRef.current(point.city)
        }
      })
      .onPointHover((point: any) => {
        if (point) {
          if (globeEl.current) {
            globeEl.current.style.cursor = 'pointer'
          }
          // Highlight hovered point
          globeInstanceRef.current.pointRadius((d: any) => {
            if (d.city?.id === point.city?.id) {
              return 0.4
            }
            return d.city?.id === selectedCity?.id ? 0.6 : 0.25
          })
        } else {
          if (globeEl.current) {
            globeEl.current.style.cursor = 'default'
          }
          globeInstanceRef.current.pointRadius((d: any) => {
            return d.city?.id === selectedCity?.id ? 0.6 : 0.25
          })
        }
      })

    // Animate camera to selected city
    if (selectedCity) {
      globeInstanceRef.current.pointOfView(
        {
          lat: selectedCity.latitude,
          lng: selectedCity.longitude,
          altitude: 2.5,
        },
        1000
      )
    }
  }, [selectedCity, cities])

  return (
    <div className="relative w-full h-full">
      <div
        ref={globeEl}
        className="w-full h-full cursor-pointer"
      />
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
          <div className="backdrop-blur-xl bg-white/10 rounded-2xl p-6 border border-white/20 shadow-2xl">
            <div className="flex items-center gap-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div>
              <span className="text-white font-semibold">Loading location...</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
