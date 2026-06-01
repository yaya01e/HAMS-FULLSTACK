export default function Tracker({ stages, currentStage }) {
  return (
    <div className="tracker">
      {stages.map((s, i) => (
        <div key={s} style={{ display: 'contents' }}>
          {i > 0 && <div className={`trk-line ${i <= currentStage ? 'done' : ''}`} />}
          <div className={`trk-step ${i < currentStage ? 'done' : i === currentStage ? 'current' : ''}`}>
            <div className="trk-circle">{i < currentStage ? '✓' : i + 1}</div>
            <span className="trk-lbl">{s}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
