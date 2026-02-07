import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { City } from '../data/cities'

interface CityMarkerProps {
  position: THREE.Vector3
  city: City
  isSelected: boolean
  onClick: () => void
}

export function CityMarker({ position, city, isSelected, onClick }: CityMarkerProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const glowRef = useRef<THREE.Mesh>(null)
  const ringRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (meshRef.current) {
      // Gentle pulsing animation
      const scale = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.1
      meshRef.current.scale.setScalar(scale)
    }
    if (glowRef.current && isSelected) {
      // Enhanced pulsing glow for selected city
      const scale = 1.8 + Math.sin(state.clock.elapsedTime * 3) * 0.4
      glowRef.current.scale.setScalar(scale)
      const opacity = 0.4 + Math.sin(state.clock.elapsedTime * 3) * 0.3
      ;(glowRef.current.material as THREE.MeshBasicMaterial).opacity = opacity
    }
    if (ringRef.current && isSelected) {
      // Rotating ring effect
      ringRef.current.rotation.z += 0.02
      const scale = 2.5 + Math.sin(state.clock.elapsedTime * 2) * 0.3
      ringRef.current.scale.setScalar(scale)
    }
  })

  return (
    <group position={position}>
      {/* Rotating ring effect for selected city */}
      {isSelected && (
        <mesh ref={ringRef}>
          <ringGeometry args={[0.12, 0.15, 32]} />
          <meshBasicMaterial
            color={city.theme.accentColor}
            transparent
            opacity={0.3}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Enhanced glow effect for selected city */}
      {isSelected && (
        <mesh ref={glowRef}>
          <sphereGeometry args={[0.18, 16, 16]} />
          <meshBasicMaterial
            color={city.theme.primaryColor}
            transparent
            opacity={0.4}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
      
      {/* City dot */}
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation()
          onClick()
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          document.body.style.cursor = 'pointer'
          if (meshRef.current) {
            meshRef.current.scale.setScalar(1.5)
          }
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'default'
          if (meshRef.current) {
            meshRef.current.scale.setScalar(1)
          }
        }}
      >
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshBasicMaterial
          color={isSelected ? city.theme.accentColor : city.theme.primaryColor}
          emissive={city.theme.primaryColor}
          emissiveIntensity={isSelected ? 1.2 : 0.6}
        />
      </mesh>
    </group>
  )
}
