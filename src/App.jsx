import { useEffect, useRef, useState } from 'react'
import PlaygroundCanvas from './components/PlaygroundCanvas'
import OverlayPanel from './components/OverlayPanel'
import { PLAYGROUNDS } from './data/playgrounds'
import './App.css'

function App() {
  const [activeId, setActiveId] = useState(PLAYGROUNDS[0].id)
  const [power, setPower] = useState(0)
  const boostTimerRef = useRef(null)
  const activeScene = PLAYGROUNDS.find((scene) => scene.id === activeId) ?? PLAYGROUNDS[0]

  useEffect(() => {
    return () => {
      if (boostTimerRef.current) {
        window.clearTimeout(boostTimerRef.current)
      }
    }
  }, [])

  const handleBoost = () => {
    setPower((prev) => Math.min(prev + 1, 10))
    if (boostTimerRef.current) {
      window.clearTimeout(boostTimerRef.current)
    }
    boostTimerRef.current = window.setTimeout(() => setPower(0), 1000)
  }

  const handleSwitch = (id) => {
    setActiveId(id)
    setPower(0)
  }

  return (
    <div className="app-shell">
      <PlaygroundCanvas scene={activeScene} power={power} onBoost={handleBoost} />
      <OverlayPanel
        scenes={PLAYGROUNDS}
        activeScene={activeScene}
        power={power}
        onSwitch={handleSwitch}
        onBoost={handleBoost}
      />
    </div>
  )
}

export default App
