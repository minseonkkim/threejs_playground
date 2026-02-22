import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Sparkles, Text } from '@react-three/drei'

function WaveOrb({ base, phase, power }) {
  const ref = useRef(null)

  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    const rise = Math.sin(t * 1.4 + phase) * (0.35 + power * 0.05)
    const pulse = 0.35 + Math.sin(t * 2 + phase * 1.5) * 0.18 + power * 0.03

    ref.current.position.y = base[1] + rise
    ref.current.scale.setScalar(0.6 + pulse)
  })

  return (
    <mesh ref={ref} position={base}>
      <sphereGeometry args={[0.2, 24, 24]} />
      <meshStandardMaterial color="#68f0c2" emissive="#1f7f73" emissiveIntensity={0.45} roughness={0.3} />
    </mesh>
  )
}

export default function WaveScene({ power, hint }) {
  const dots = useMemo(() => {
    const items = []
    for (let x = -4; x <= 4; x += 1) {
      for (let z = -4; z <= 4; z += 1) {
        items.push({ id: `${x}_${z}`, base: [x * 0.7, -1.2, z * 0.7], phase: (x + z) * 0.45 })
      }
    }
    return items
  }, [])

  return (
    <>
      <ambientLight intensity={0.35} />
      <spotLight position={[0, 7, 2]} intensity={2.5} angle={0.45} penumbra={0.7} color="#9ffff1" />
      <pointLight position={[0, -1, -4]} intensity={1} color="#8cb8ff" />
      {dots.map((dot) => (
        <WaveOrb key={dot.id} base={dot.base} phase={dot.phase} power={power} />
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.8, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#102a2a" roughness={0.95} metalness={0.05} />
      </mesh>
      <Sparkles count={120} scale={[10, 4, 10]} size={1.8 + power * 0.35} speed={0.2 + power * 0.2} color="#d9fff2" />
      <Text position={[0, 2.5, -2]} fontSize={0.34} color="#d4fff1" anchorX="center" anchorY="middle">
        {hint.toUpperCase()}
      </Text>
      <Environment preset="city" />
    </>
  )
}
