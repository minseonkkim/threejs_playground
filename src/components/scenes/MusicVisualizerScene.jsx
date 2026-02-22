import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Float, MeshDistortMaterial, Text } from '@react-three/drei'

function BeatBars({ power, audioLevel }) {
  const refs = useRef([])
  const bars = useMemo(() => {
    return Array.from({ length: 48 }, (_, i) => {
      const angle = (i / 48) * Math.PI * 2
      return {
        angle,
        x: Math.cos(angle) * 3.2,
        z: Math.sin(angle) * 3.2,
      }
    })
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    bars.forEach((bar, i) => {
      const mesh = refs.current[i]
      if (!mesh) return
      const synthetic = Math.sin(t * 3.8 + i * 0.34) * 0.5 + 0.5
      const mic = audioLevel * (0.8 + Math.sin(i * 0.3 + t * 2.4) * 0.2)
      const beat = Math.max(synthetic * 0.45, mic)
      const height = 0.35 + beat * 3 + power * 0.08
      mesh.scale.y = height
      mesh.position.y = height * 0.5 - 1.5
      mesh.rotation.y = -bar.angle
    })
  })

  return (
    <group>
      {bars.map((bar, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          position={[bar.x, -0.8, bar.z]}
        >
          <boxGeometry args={[0.16, 1, 0.16]} />
          <meshStandardMaterial color="#7ce7ff" emissive="#1d6373" emissiveIntensity={0.8} />
        </mesh>
      ))}
    </group>
  )
}

function BeatCore({ power, audioLevel }) {
  const ref = useRef(null)

  useFrame((state, delta) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    const pulse = 1 + Math.sin(t * 5.2) * 0.08 + audioLevel * 0.9 + power * 0.02
    ref.current.scale.setScalar(pulse)
    ref.current.rotation.y += delta * (0.5 + power * 0.08 + audioLevel * 1.8)
  })

  return (
    <Float speed={2.5} floatIntensity={0.8}>
      <mesh ref={ref}>
        <sphereGeometry args={[1.2, 48, 48]} />
        <MeshDistortMaterial
          color="#ff5a8e"
          emissive="#5a1430"
          roughness={0.2}
          distort={0.35 + audioLevel * 0.35}
          speed={2.4 + audioLevel * 4}
        />
      </mesh>
    </Float>
  )
}

export default function MusicVisualizerScene({ power, hint }) {
  const [micState, setMicState] = useState('idle')
  const [audioLevel, setAudioLevel] = useState(0)
  const analyserRef = useRef(null)
  const bufferRef = useRef(null)
  const contextRef = useRef(null)
  const sourceRef = useRef(null)
  const streamRef = useRef(null)

  const enableMic = async () => {
    if (micState === 'active' || micState === 'requesting') return
    try {
      setMicState('requesting')
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const context = new window.AudioContext()
      const analyser = context.createAnalyser()
      analyser.fftSize = 256
      analyser.smoothingTimeConstant = 0.82

      const source = context.createMediaStreamSource(stream)
      source.connect(analyser)

      analyserRef.current = analyser
      bufferRef.current = new Uint8Array(analyser.frequencyBinCount)
      contextRef.current = context
      sourceRef.current = source
      streamRef.current = stream
      setMicState('active')
    } catch {
      setMicState('error')
    }
  }

  useEffect(() => {
    return () => {
      if (sourceRef.current) sourceRef.current.disconnect()
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
      }
      if (contextRef.current) {
        contextRef.current.close()
      }
    }
  }, [])

  useFrame(() => {
    const analyser = analyserRef.current
    const buffer = bufferRef.current
    if (!analyser || !buffer) {
      setAudioLevel((prev) => prev * 0.92)
      return
    }

    analyser.getByteFrequencyData(buffer)
    let sum = 0
    for (let i = 0; i < buffer.length; i += 1) {
      sum += buffer[i]
    }
    const avg = sum / buffer.length / 255
    setAudioLevel((prev) => prev * 0.84 + avg * 0.16)
  })

  return (
    <>
      <ambientLight intensity={0.45} />
      <pointLight position={[0, 2, 2]} intensity={2} color="#f87bb7" />
      <pointLight position={[-4, -1, 2]} intensity={1.1} color="#60c9ff" />
      <BeatBars power={power} audioLevel={audioLevel} />
      <BeatCore power={power} audioLevel={audioLevel} />

      <Text position={[0, -3, 0]} fontSize={0.34} color="#f7e2ff" anchorX="center" anchorY="middle">
        {hint.toUpperCase()}
      </Text>

      {micState !== 'active' ? (
        <Text
          position={[0, 2.9, 0]}
          fontSize={0.3}
          color={micState === 'error' ? '#ffb2c5' : '#dff7ff'}
          anchorX="center"
          anchorY="middle"
          onClick={enableMic}
        >
          {micState === 'error' ? 'MIC ERROR - CLICK TO RETRY' : 'CLICK TO ENABLE MIC'}
        </Text>
      ) : (
        <Text position={[0, 2.9, 0]} fontSize={0.27} color="#c8ffe4" anchorX="center" anchorY="middle">
          {`MIC LIVE  LEVEL ${Math.round(audioLevel * 100)}`}
        </Text>
      )}

      <Environment preset="night" />
    </>
  )
}
