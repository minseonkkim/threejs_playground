import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Float, MeshDistortMaterial, Sparkles, Text } from '@react-three/drei'
import * as THREE from 'three'

function seeded(seed) {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return value - Math.floor(value)
}

function WobbleCore({ boost }) {
  const meshRef = useRef(null)

  useFrame((state, delta) => {
    if (!meshRef.current) return
    meshRef.current.rotation.x += delta * 0.2
    meshRef.current.rotation.y += delta * (0.35 + boost * 0.3)
    meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.15
  })

  return (
    <Float speed={1.8} rotationIntensity={1.2} floatIntensity={1.1}>
      <mesh ref={meshRef} castShadow>
        <icosahedronGeometry args={[1.45, 24]} />
        <MeshDistortMaterial
          color="#f66b0e"
          roughness={0.2}
          metalness={0.1}
          distort={0.42 + boost * 0.25}
          speed={2 + boost * 2}
        />
      </mesh>
    </Float>
  )
}

function OrbitRings({ boost }) {
  const groupRef = useRef(null)

  useFrame((state, delta) => {
    if (!groupRef.current) return
    groupRef.current.rotation.z += delta * (0.2 + boost * 0.2)
    groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.7) * 0.25
  })

  return (
    <group ref={groupRef}>
      {[0, 1, 2].map((index) => (
        <mesh key={index} rotation={[Math.PI / 2, 0, index * 0.7]}>
          <torusGeometry args={[2.2 + index * 0.5, 0.03, 16, 128]} />
          <meshStandardMaterial
            color={index % 2 === 0 ? '#5ec2ff' : '#ffe76a'}
            emissive={index % 2 === 0 ? '#0f4f7a' : '#8b6f00'}
            emissiveIntensity={0.35}
          />
        </mesh>
      ))}
    </group>
  )
}

function PulseBursts({ taps }) {
  const points = useMemo(() => {
    const entries = []
    for (let i = 0; i < 90; i += 1) {
      entries.push(new THREE.Vector3(
        (seeded(i * 3 + 1) - 0.5) * 14,
        (seeded(i * 3 + 2) - 0.5) * 8,
        (seeded(i * 3 + 3) - 0.5) * 8,
      ))
    }
    return entries
  }, [])

  return (
    <Sparkles
      count={180}
      scale={[13, 8, 8]}
      size={taps + 2}
      speed={0.25 + taps * 0.5}
      opacity={0.7}
      color="#fff8d6"
      position={[0, 0, -1]}
      noise={1}
      positions={points}
    />
  )
}

export default function ReactorScene({ power, hint }) {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 5, 3]} intensity={2.2} castShadow />
      <pointLight position={[-5, -2, 4]} intensity={1.4} color="#ffbe5c" />
      <WobbleCore boost={power * 0.12} />
      <OrbitRings boost={power * 0.12} />
      <PulseBursts taps={power} />
      <Text position={[0, -2.7, 0]} fontSize={0.42} color="#e5f4ff" anchorX="center" anchorY="middle">
        {hint.toUpperCase()}
      </Text>
      <Environment preset="sunset" />
    </>
  )
}
