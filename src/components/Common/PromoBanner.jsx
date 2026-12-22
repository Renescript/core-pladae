import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './PromoBanner.css';

// Franja de promo sobre el menú. Se esconde sola después de `until` (hora de Chile)
// y en las páginas de inscripción y pago. La ✕ la cierra por esa visita.
const PROMO = {
  id: 'navidad-2026-v2',
  until: '2026-12-31T23:59:59-03:00',
  emoji: '🎄',
  title: 'Promo de Navidad',
  text: '4 clases desde $30.000',
  note: 'Compra hasta el 31 de diciembre y usa tus clases hasta el 28 de febrero',
  cta: 'Inscríbete',
  to: '/inscripcion',
};

const HIDDEN_PATHS = ['/enrollment', '/copy-enrollment', '/inscripcion', '/calendar-test', '/payment/success', '/payment/failure'];

const PromoBanner = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const storageKey = `promo-cerrada:${PROMO.id}`;
  const [closed, setClosed] = useState(() => {
    try { return sessionStorage.getItem(storageKey) === '1'; } catch { return false; }
  });

  if (closed || Date.now() > new Date(PROMO.until).getTime()) return null;
  if (HIDDEN_PATHS.includes(location.pathname)) return null;

  const close = () => {
    try { sessionStorage.setItem(storageKey, '1'); } catch { /* sin storage: igual se cierra */ }
    setClosed(true);
  };

  return (
    <div className="promo-banner" role="region" aria-label={PROMO.title}>
      <button type="button" className="promo-banner-body" onClick={() => navigate(PROMO.to)}>
        <span className="promo-banner-emoji" aria-hidden>{PROMO.emoji}</span>
        <strong>{PROMO.title}:</strong>
        <span>{PROMO.text}</span>
        <span className="promo-banner-note">· {PROMO.note}</span>
        <span className="promo-banner-cta">{PROMO.cta} →</span>
      </button>
      <button type="button" className="promo-banner-close" onClick={close} aria-label="Cerrar aviso">×</button>
    </div>
  );
};

export default PromoBanner;
