import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

function CountUp({ value }) {
  const [display, setDisplay] = useState(0);
  const isNumeric = typeof value === 'number';

  useEffect(() => {
    if (!isNumeric) return;
    let raf;
    const start = performance.now();
    const duration = 700;
    const from = 0;
    const step = (t) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, isNumeric]);

  return <>{isNumeric ? display : value}</>;
}

export default function StatCard({ icon, color = '#83ff2b', value, label, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      whileHover={{ y: -3, borderColor: color }}
      className="card flex items-center gap-5 !p-6 border-ink-border"
    >
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shrink-0"
        style={{ background: `${color}1f`, color }}
      >
        <i className={`fa-solid ${icon}`} />
      </div>
      <div>
        <div className="font-display text-4xl leading-none"><CountUp value={value} /></div>
        <div className="text-sm text-text-muted mt-1">{label}</div>
      </div>
    </motion.div>
  );
}
