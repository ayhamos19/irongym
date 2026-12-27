import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

// La scène 3D (three.js) ne se télécharge que quand la section approche de l'écran
const Gym3DScene = lazy(() => import('./Gym3DScene.jsx'));

// MÊME ORDRE que CAMS dans Gym3DScene.jsx
const STOPS = [
  { label: 'Façade', icon: 'fa-store' },
  { label: 'Entrée', icon: 'fa-door-open' },
  { label: 'Machines', icon: 'fa-dumbbell' },
  { label: 'Poids libres', icon: 'fa-weight-hanging' },
  { label: 'Plateforme', icon: 'fa-fire' },
];

class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed)
      return (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-text-muted text-center px-6">
          <i className="fa-solid fa-cube text-4xl opacity-40" />
          <p className="text-sm">La visite 3D n'est pas disponible sur cet appareil.</p>
        </div>
      );
    return this.props.children;
  }
}

const Loader = () => (
  <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-text-muted">
    <div className="w-10 h-10 border-4 border-ink-border border-t-primary rounded-full animate-spin" />
    <span className="text-xs uppercase tracking-widest">Chargement de la salle…</span>
  </div>
);

export default function Gym3D() {
  const box = useRef(null);
  const interactRef = useRef(0);
  const [near, setNear] = useState(false); // déclenche le téléchargement
  const [inView, setInView] = useState(false); // met la 3D en pause hors écran
  const [wp, setWp] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hintGone, setHintGone] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || !('IntersectionObserver' in window)) {
      setNear(true);
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setNear(true);
        setInView(e.isIntersecting);
      },
      { rootMargin: '250px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // visite automatique (se met en pause quand l'utilisateur touche la scène)
  useEffect(() => {
    if (!auto || !inView) return;
    const id = setInterval(() => {
      if (Date.now() - interactRef.current > 5000) setWp((w) => (w + 1) % STOPS.length);
    }, 6500);
    return () => clearInterval(id);
  }, [auto, inView]);

  const go = (i) => {
    setWp(i);
    interactRef.current = Date.now();
  };

  return (
    <section id="visite" className="max-w-6xl mx-auto px-6 py-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.5 }}
        className="text-center mb-10"
      >
        <div className="page-title text-4xl md:text-5xl">
          VISITE <span>VIRTUELLE</span> 3D
        </div>
        <p className="text-text-muted mt-3">Entrez dans IronGym avant même de venir — glissez pour regarder autour de vous</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.5 }}
        ref={box}
        className="relative rounded-3xl overflow-hidden border border-ink-border bg-[#07080a] shadow-card h-[440px] md:h-[620px] select-none"
        onPointerDown={() => setHintGone(true)}
      >
        {near ? (
          <Boundary>
            <Suspense fallback={<Loader />}>
              <Gym3DScene wp={wp} active={inView} interactRef={interactRef} />
            </Suspense>
          </Boundary>
        ) : (
          <Loader />
        )}

        {/* badge */}
        <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/55 backdrop-blur border border-white/10 text-[0.7rem] font-bold uppercase tracking-widest">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" /> 3D · {STOPS[wp].label}
        </div>

        {/* visite auto */}
        <button
          onClick={() => setAuto((a) => !a)}
          className="absolute top-4 right-4 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/55 backdrop-blur border border-white/10 text-xs font-semibold hover:border-primary transition-colors"
        >
          <i className={`fa-solid ${auto ? 'fa-pause' : 'fa-play'}`} /> {auto ? 'Visite auto' : 'Reprendre la visite'}
        </button>

        {/* aide */}
        {!hintGone && (
          <div className="pointer-events-none absolute bottom-24 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 rounded-full bg-black/55 backdrop-blur text-xs text-text-muted animate-pulse">
            <i className="fa-solid fa-hand-pointer text-primary" /> Glissez pour regarder autour
          </div>
        )}

        {/* étapes */}
        <div className="absolute bottom-4 left-0 right-0 px-4">
          <div className="mx-auto w-fit max-w-full flex gap-2 overflow-x-auto p-1.5 rounded-2xl bg-black/55 backdrop-blur border border-white/10">
            {STOPS.map((s, i) => (
              <button
                key={s.label}
                onClick={() => go(i)}
                className={`shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  i === wp ? 'bg-primary text-black' : 'text-text-muted hover:text-text hover:bg-white/10'
                }`}
              >
                <i className={`fa-solid ${s.icon}`} /> <span className="hidden sm:inline">{s.label}</span>
                <span className="sm:hidden">{i + 1}</span>
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
