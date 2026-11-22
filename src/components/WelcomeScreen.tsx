import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Flower } from './Flower';

const SEEN_KEY = 'memorial-welcome-seen';

const alreadySeen = () => {
  try { return sessionStorage.getItem(SEEN_KEY) === '1'; } catch { return false; }
};

/*
 * Opening screen shown once per visit. Pressing "Entrer" is the interaction
 * browsers need before allowing sound, so the background music starts then.
 */
export function WelcomeScreen({ name, lifespan, portrait }: { name: string; lifespan: string; portrait: string }) {
  const [open, setOpen] = useState(() => !alreadySeen());
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [open]);

  if (!open) return null;

  const enter = () => {
    try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* storage unavailable */ }
    setLeaving(true);
    window.setTimeout(() => setOpen(false), 700);
  };

  return (
    <div className={`welcome-screen${leaving ? ' leaving' : ''}`} role="dialog" aria-modal="true" aria-labelledby="welcome-name">
      <div className="welcome-screen-inner">
        <div className="welcome-portrait"><img src={portrait} alt="" /></div>
        <div className="eyebrow"><Flower />En mémoire de</div>
        <h1 id="welcome-name">{name}</h1>
        <p className="dates">{lifespan}</p>
        <p className="epitaph">« Une vie guidée par le savoir, la passion et la générosité. »</p>
        <button className="gold large" onClick={enter} autoFocus>Entrer <ArrowRight size={17} /></button>
        <p className="welcome-screen-note">Une musique douce accompagne votre visite.</p>
      </div>
    </div>
  );
}
