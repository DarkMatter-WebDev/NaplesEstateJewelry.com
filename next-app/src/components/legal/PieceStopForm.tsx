'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/** "Stop these emails" from a "one just came in" email. Stops at once, like the newsletter's link. */
export default function PieceStopForm({ locale, token }: { locale: string; token: string }) {
  const isEs = locale === 'es';
  const [status, setStatus] = useState<'saving' | 'done' | 'error'>('saving');
  const started = useRef(false);

  const stop = useCallback(async () => {
    setStatus('saving');
    try {
      const res = await fetch('/api/piece-requests/stop', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      setStatus(res.ok ? 'done' : 'error');
    } catch {
      setStatus('error');
    }
  }, [token]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
     
    void stop();
  }, [stop]);

  return (
    <div className="mt-8 grid gap-4 border p-5" style={{ borderColor: 'var(--color-outline-variant)', background: 'var(--color-surface-container-lowest)' }}>
      <p role="status" className="text-base font-semibold" style={{ color: status === 'error' ? 'var(--color-error)' : 'var(--color-on-surface)' }}>
        {status === 'saving' && (isEs ? 'Un momento…' : 'One moment…')}
        {status === 'done' && (isEs ? 'Listo. No recibirá más avisos sobre piezas.' : 'Done. We won’t email you about pieces any more.')}
        {status === 'error' && (isEs ? 'No se pudo actualizar. Intente de nuevo o llame al (239) 404-8505.' : 'That did not work. Try again, or call (239) 404-8505.')}
      </p>
      {status === 'error' && <button type="button" className="gold-button w-fit" onClick={() => void stop()}>{isEs ? 'Intentar de nuevo' : 'Try again'}</button>}
    </div>
  );
}
