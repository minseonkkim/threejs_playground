import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Text } from '@react-three/drei'

function seeded(seed) {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return value - Math.floor(value)
}

function pickLane(seed) {
  return [-2, 0, 2][Math.floor(seeded(seed) * 3)]
}

function ObstacleField({ shipLane, speed, onScore, onHit, gameOver }) {
  const refs = useRef([])
  const respawnSeed = useRef(0)
  const obstacles = useMemo(() => {
    return Array.from({ length: 16 }, (_, i) => ({
      lane: pickLane(i + 1),
      z: -i * 6 - 10,
    }))
  }, [])

  useFrame((_, delta) => {
    if (gameOver) return

    obstacles.forEach((obs, i) => {
      obs.z += speed * delta
      if (obs.z > 10) {
        respawnSeed.current += 1
        obs.z = -80 - seeded(respawnSeed.current + i * 3) * 30
        obs.lane = pickLane(respawnSeed.current + i * 7)
        onScore()
      }

      if (Math.abs(obs.z - 1.2) < 0.7 && Math.abs(obs.lane - shipLane) < 0.2) {
        onHit()
        obs.z -= 8
      }

      const mesh = refs.current[i]
      if (mesh) {
        mesh.position.x = obs.lane
        mesh.position.z = obs.z
        mesh.rotation.y += delta * 0.6
      }
    })
  })

  return (
    <>
      {obstacles.map((obs, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          position={[obs.lane, 0, obs.z]}
        >
          <boxGeometry args={[0.9, 0.9, 0.9]} />
          <meshStandardMaterial color="#ff84b3" emissive="#4a1732" emissiveIntensity={0.8} />
        </mesh>
      ))}
    </>
  )
}

export default function PortalRunnerScene({ power }) {
  const [shipLane, setShipLane] = useState(0)
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [runSeed, setRunSeed] = useState(0)
  const crashLightRef = useRef(null)
  const flashRef = useRef(0)

  useEffect(() => {
    const onKeyDown = (e) => {
      if (gameOver && e.key === 'Enter') {
        setShipLane(0)
        setScore(0)
        setGameOver(false)
        setRunSeed((prev) => prev + 1)
        return
      }

      if (gameOver) return
      if (e.key === 'ArrowLeft') setShipLane((p) => Math.max(p - 2, -2))
      if (e.key === 'ArrowRight') setShipLane((p) => Math.min(p + 2, 2))
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [gameOver])

  useFrame((_, delta) => {
    flashRef.current = Math.max(0, flashRef.current - delta * 2.4)
    if (crashLightRef.current) {
      crashLightRef.current.color.set(flashRef.current > 0 ? '#ff5f5f' : '#9f8dff')
    }
  })

  const handleScore = () => {
    setScore((prev) => {
      const next = prev + 1
      setBest((b) => Math.max(b, next))
      return next
    })
  }

  const handleHit = () => {
    if (gameOver) return
    flashRef.current = 1
    setBest((b) => Math.max(b, score))
    setGameOver(true)
  }

  const handleRestart = () => {
    setShipLane(0)
    setScore(0)
    setGameOver(false)
    setRunSeed((prev) => prev + 1)
  }

  const speed = 11 + power * 0.35

  return (
    <>
      <ambientLight intensity={0.35} />
      <pointLight ref={crashLightRef} position={[0, 2, 5]} intensity={2.1} color="#9f8dff" />
      <spotLight position={[0, 8, 6]} intensity={2} angle={0.45} penumbra={0.7} color="#80b6ff" />

      <mesh position={[shipLane, 0, 1.2]}>
        <coneGeometry args={[0.5, 1.1, 16]} />
        <meshStandardMaterial color="#8ff5ff" emissive="#155c66" emissiveIntensity={0.8} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, -20]}>
        <planeGeometry args={[12, 200]} />
        <meshStandardMaterial color="#18142f" roughness={0.95} />
      </mesh>

      <ObstacleField
        key={runSeed}
        shipLane={shipLane}
        speed={speed}
        onScore={handleScore}
        onHit={handleHit}
        gameOver={gameOver}
      />

      <Text position={[0, 3.3, -2]} fontSize={0.46} color="#efe5ff" anchorX="center" anchorY="middle">
        {`SCORE ${score}  BEST ${best}`}
      </Text>
      {!gameOver ? (
        <Text position={[0, -3.2, -2]} fontSize={0.3} color="#c9c5ff" anchorX="center" anchorY="middle">
          ARROW KEYS TO MOVE
        </Text>
      ) : null}

      {gameOver ? (
        <>
          <Text position={[0, 0.7, -1.4]} fontSize={0.7} color="#ffd7e8" anchorX="center" anchorY="middle">
            GAME OVER
          </Text>
          <Text
            position={[0, -0.2, -1.4]}
            fontSize={0.32}
            color="#fff3b0"
            anchorX="center"
            anchorY="middle"
            onClick={handleRestart}
          >
            CLICK TO RESTART
          </Text>
          <Text position={[0, -0.8, -1.4]} fontSize={0.24} color="#d9d2ff" anchorX="center" anchorY="middle">
            OR PRESS ENTER
          </Text>
        </>
      ) : null}
      <Environment preset="night" />
    </>
  )
}
