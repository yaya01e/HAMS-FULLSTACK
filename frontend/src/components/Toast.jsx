import { useState, useCallback, useEffect, useRef } from 'react';

let _addToast = null;

export function toast(msg, type = 'info') {
  if (_addToast) _addToast(msg, type);
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const addToast = useCallback((msg, type) => {
    const id = ++counter.current;
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  }, []);

  useEffect(() => { _addToast = addToast; return () => { _addToast = null; }; }, [addToast]);

  const borderColor = {
    ok:   'rgba(0,255,136,.4)',
    warn: 'rgba(255,106,0,.4)',
    info: 'var(--glow)',
    err:  'rgba(255,45,85,.4)',
  };

  return (
    <div className="toast-wrap">
      {toasts.map(t => (
        <div key={t.id} className="toast" style={{ borderColor: borderColor[t.type] || borderColor.info }}>
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}
