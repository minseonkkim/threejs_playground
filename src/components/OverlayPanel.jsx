export default function OverlayPanel({ scenes, activeScene, power, onSwitch, onBoost }) {
  return (
    <div className="overlay">
      <p className="kicker">React Three Fiber Playground</p>
      <h1>{activeScene.title}</h1>
      <p>{activeScene.description}</p>
      <p className="subtitle">{activeScene.subtitle}</p>

      <div className="playground-tabs" role="tablist" aria-label="Playground selector">
        {scenes.map((scene) => (
          <button
            key={scene.id}
            type="button"
            role="tab"
            aria-selected={scene.id === activeScene.id}
            className={scene.id === activeScene.id ? 'tab active' : 'tab'}
            onClick={() => onSwitch(scene.id)}
          >
            {scene.title}
          </button>
        ))}
      </div>

      <button type="button" className="boost-button" onClick={onBoost}>
        BOOST x{power + 1}
      </button>
    </div>
  )
}
