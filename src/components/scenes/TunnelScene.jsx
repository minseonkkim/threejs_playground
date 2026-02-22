import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Float, MeshDistortMaterial, Sparkles, Text } from '@react-three/drei'

function TunnelRing({ index, power }) {
  const ref = useRef(null)

  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    const speed = 1.2 + power * 0.25
    const depth = ((t * speed + index * 0.9) % 14) - 7
    ref.current.position.z = depth
    ref.current.rotation.z = t * 0.35 + index * 0.2
    const s = 1.2 + (7 - Math.abs(depth)) * 0.08
    ref.current.scale.setScalar(s)
  })

  return (
    <mesh ref={ref}>
      <torusGeometry args={[1.6, 0.06, 16, 128]} />
      <meshStandardMaterial color={index % 2 ? '#f28bff' : '#7ea8ff'} emissive="#382257" emissiveIntensity={0.6} />
    </mesh>
  )
}

function VortexCore({ power }) {
  const ref = useRef(null)

  useFrame((_, delta) => {
    if (!ref.current) return
    ref.current.rotation.y += delta * (0.8 + power * 0.12)
    ref.current.rotation.x += delta * 0.24
  })

  return (
    <Float speed={2} floatIntensity={0.6}>
      <mesh ref={ref}>
        <dodecahedronGeometry args={[0.8, 0]} />
        <MeshDistortMaterial color="#f7b2ff" distort={0.4 + power * 0.02} speed={2.2} roughness={0.25} />
      </mesh>
    </Float>
  )
}

export default function TunnelScene({ power, hint }) {
  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[0, 0, 2]} intensity={2.2} color="#e5a8ff" />
      <pointLight position={[-3, 1, -2]} intensity={1.2} color="#6aa6ff" />
      <VortexCore power={power} />
      {Array.from({ length: 14 }).map((_, idx) => (
        <TunnelRing key={idx} index={idx} power={power} />
      ))}
      <Sparkles count={220} scale={[10, 6, 12]} size={2.2} speed={0.4 + power * 0.2} color="#f5ddff" />
      <Text position={[0, -2.7, -1]} fontSize={0.35} color="#f7e6ff" anchorX="center" anchorY="middle">
        {hint.toUpperCase()}
      </Text>
      <Environment preset="night" />
    </>
  )
}
