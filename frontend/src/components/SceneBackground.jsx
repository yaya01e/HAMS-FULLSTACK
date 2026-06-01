import { useEffect } from 'react';

export default function SceneBackground({ color = 'var(--cyan)' }) {
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.68) {
        const p = document.createElement('div');
        p.className = 'particle';
        p.style.cssText = `left:${Math.random() * 100}vw;width:2px;height:2px;
          animation-duration:${Math.random() * 7 + 5}s;
          animation-delay:${Math.random() * 2}s;background:${color}`;
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 12000);
      }
    }, 1800);
    return () => clearInterval(interval);
  }, [color]);

  return (
    <>
      <div className="scene-bg" />
      <div className="grid-bg" />
    </>
  );
}
