import { useRef, useState } from 'react'
import { Environment, Line, Text } from '@react-three/drei'

export default function Paint3DScene({ power, hint }) {
  const [strokes, setStrokes] = useState([])
  const drawingRef = useRef(false)
  const activeRef = useRef([])

  const pushPoint = (point) => {
    const p = [point.x, point.y + 0.04, point.z]
    const active = activeRef.current
    const last = active[active.length - 1]
    if (!last) {
      activeRef.current = [p]
      return
    }

    const dx = p[0] - last[0]
    const dy = p[1] - last[1]
    const dz = p[2] - last[2]
    if (dx * dx + dy * dy + dz * dz > 0.02) {
      active.push(p)
      activeRef.current = [...active]
    }
  }

  const startDraw = (e) => {
    e.stopPropagation()
    drawingRef.current = true
    activeRef.current = [[e.point.x, e.point.y + 0.04, e.point.z]]
  }

  const moveDraw = (e) => {
    if (!drawingRef.current) return
    e.stopPropagation()
    pushPoint(e.point)
  }

  const endDraw = () => {
    if (!drawingRef.current) return
    drawingRef.current = false
    const line = activeRef.current
    if (line.length > 1) {
      setStrokes((prev) => {
        const next = [...prev, line]
        return next.slice(-18)
      })
    }
    activeRef.current = []
  }

  const clearAll = () => setStrokes([])

  return (
    <>
      <ambientLight intensity={0.45} />
      <pointLight position={[0, 5, 2]} intensity={1.8} color="#84bcff" />
      <pointLight position={[-4, 2, -2]} intensity={1.4} color="#ff8fd9" />

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -1.4, 0]}
        onPointerDown={startDraw}
        onPointerMove={moveDraw}
        onPointerUp={endDraw}
        onPointerLeave={endDraw}
      >
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color="#11243b" roughness={0.95} />
      </mesh>

      {strokes.map((stroke, idx) => (
        <Line
          key={idx}
          points={stroke}
          color={idx % 2 ? '#ffb6df' : '#8ce7ff'}
          lineWidth={2 + power * 0.12}
          transparent
          opacity={0.85}
        />
      ))}

      <Text position={[0, 3.5, 0]} fontSize={0.34} color="#dcf2ff" anchorX="center" anchorY="middle">
        {hint.toUpperCase()}
      </Text>
      <Text position={[0, -3.1, 0]} fontSize={0.25} color="#bed2e8" anchorX="center" anchorY="middle" onClick={clearAll}>
        CLICK HERE TO CLEAR
      </Text>
      <Environment preset="city" />
    </>
  )
}
