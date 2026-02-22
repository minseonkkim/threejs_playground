import ReactorScene from './scenes/ReactorScene'
import WaveScene from './scenes/WaveScene'
import TunnelScene from './scenes/TunnelScene'
import MusicVisualizerScene from './scenes/MusicVisualizerScene'
import PortalRunnerScene from './scenes/PortalRunnerScene'
import Paint3DScene from './scenes/Paint3DScene'

export default function SceneRouter({ scene, power }) {
  if (scene.id === 'wave') {
    return <WaveScene power={power} hint={scene.hint} />
  }

  if (scene.id === 'tunnel') {
    return <TunnelScene power={power} hint={scene.hint} />
  }

  if (scene.id === 'music') {
    return <MusicVisualizerScene power={power} hint={scene.hint} />
  }

  if (scene.id === 'runner') {
    return <PortalRunnerScene power={power} hint={scene.hint} />
  }

  if (scene.id === 'paint') {
    return <Paint3DScene power={power} hint={scene.hint} />
  }

  return <ReactorScene power={power} hint={scene.hint} />
}
