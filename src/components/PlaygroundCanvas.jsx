import { Canvas } from '@react-three/fiber'
import SceneRouter from './SceneRouter'

export default function PlaygroundCanvas({ scene, power, onBoost }) {
  return (
    <Canvas key={scene.id} className="scene" camera={scene.camera} shadows onPointerDown={onBoost}>
      <color attach="background" args={[scene.background]} />
      <fog attach="fog" args={[scene.background, 8, scene.fogFar]} />
      <SceneRouter scene={scene} power={power} />
    </Canvas>
  )
}
